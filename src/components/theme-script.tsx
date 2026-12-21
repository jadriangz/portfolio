/**
 * Runs before the first paint, so the page never shows the wrong theme (ADR-5). It follows
 * the system, also while the page is open, until the visitor picks a theme.
 */
const script = `(function(){
var m=matchMedia("(prefers-color-scheme: dark)");
function apply(){
var t;try{t=localStorage.getItem("theme")}catch(e){}
document.documentElement.dataset.theme=t==="light"||t==="dark"?t:m.matches?"dark":"light"}
apply();m.addEventListener("change",apply)})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
