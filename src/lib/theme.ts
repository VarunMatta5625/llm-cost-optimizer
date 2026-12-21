export type Theme = "light" | "dark";

export const THEME_KEY = "tokenwise.theme";
export const THEME_COLOR: Record<Theme, string> = { light: "#f3f2ee", dark: "#121214" };

/**
 * Runs in the page head before first paint, so a saved dark choice never flashes light.
 * Light is the default whatever the system setting; only an explicit choice switches it.
 */
export const THEME_INIT_SCRIPT = `try{if(localStorage.getItem("${THEME_KEY}")==="dark"){document.documentElement.dataset.theme="dark";document.querySelector('meta[name="theme-color"]')?.setAttribute("content","${THEME_COLOR.dark}")}}catch(e){}`;

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function applyTheme(theme: Theme): void {
  if (theme === "dark") document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage blocked: the choice lasts until the page closes */
  }
}
