// Lets `node --test` import the app's ES modules directly: resolves the "@/"
// alias and extensionless paths, treats project .js files as ESM, and loads
// JSON files as default exports (as Next.js does).
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function resolve(specifier, context, next) {
  let target = specifier;
  if (specifier.startsWith("@/")) target = pathToFileURL(path.join(ROOT, specifier.slice(2))).href;
  if (target.startsWith("./") || target.startsWith("../") || target.startsWith("file:")) {
    const base = target.startsWith("file:") ? fileURLToPath(target) : path.resolve(path.dirname(fileURLToPath(context.parentURL)), target);
    for (const candidate of [base, `${base}.js`, path.join(base, "index.js")]) {
      if (existsSync(candidate) && !candidate.endsWith(path.sep)) {
        try {
          if ((await import("node:fs")).statSync(candidate).isFile()) {
            return { url: pathToFileURL(candidate).href, shortCircuit: true };
          }
        } catch {}
      }
    }
  }
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (url.startsWith("file:") && !url.includes("/node_modules/")) {
    const file = fileURLToPath(url);
    if (file.endsWith(".json")) {
      const json = await readFile(file, "utf8");
      return { format: "module", source: `export default ${json};`, shortCircuit: true };
    }
    if (file.endsWith(".js") && file.startsWith(ROOT)) {
      return { format: "module", source: await readFile(file, "utf8"), shortCircuit: true };
    }
  }
  return next(url, context);
}
