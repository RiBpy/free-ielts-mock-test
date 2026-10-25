/** Text helpers shared by evaluators and the browser word counter. */

export function countWords(text) {
  if (typeof text !== "string") return 0;
  return text
    .trim()
    .split(/\s+/)
    .filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
}

export function normalizeForMatch(text) {
  return String(text ?? "")
    .normalize("NFKC")
    .replace(/[‘’‛`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** True if `quote` appears in `source`, ignoring case, whitespace and quote style. */
export function quoteAppearsIn(source, quote) {
  const q = normalizeForMatch(quote).replace(/^[.,;:'"!?…]+|[.,;:'"!?…]+$/g, "").replace(/(\.\.\.|…)/g, " ").trim();
  if (q.length < 2) return false;
  const s = normalizeForMatch(source);
  // Allow an ellipsis in the quote to stand for omitted text.
  const pieces = q.split(/\s{2,}| \.\.\. /).map((p) => p.trim()).filter(Boolean);
  if (pieces.length > 1) {
    let from = 0;
    for (const p of pieces) {
      const at = s.indexOf(p, from);
      if (at < 0) return false;
      from = at + p.length;
    }
    return true;
  }
  return s.includes(q);
}
