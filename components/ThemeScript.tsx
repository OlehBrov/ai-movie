"use client";

const script = `(function () {
  var theme = null;
  try { theme = localStorage.getItem("theme"); } catch (e) {}
  var dark = theme ? theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
})()`;

/** Sets the theme before the first paint. React warns about executable scripts
 *  rendered in the browser, so there the type is switched to plain text. */
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
