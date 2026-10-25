/** Theme preference shared by the toggle (client) and the root layout (server). */
export const THEME_KEY = "theme";
export const THEMES = ["system", "light", "dark"];

/**
 * Runs before the page paints (inlined in app/layout.js) so a dark-mode
 * visitor never sees a flash of the light theme. Reads the same key that
 * lib/storage/local.js writes.
 */
export const THEME_SCRIPT = `(function(){try{var t=JSON.parse(localStorage.getItem("bandscope:${THEME_KEY}")||'"system"');var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;
