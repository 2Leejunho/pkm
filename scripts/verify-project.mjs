import { readFile } from "node:fs/promises";

const requiredFiles = ["index.html", "style.css", "game.js"];
const requiredHtmlIds = [
  "game",
  "title-screen",
  "battle",
  "battle-log",
  "minimap",
  "quest-list",
  "caught-list",
];
const requiredGameSymbols = [
  "startNewGame",
  "startBattle",
  "drawWorld",
  "drawMinimap",
  "typeEffectiveness",
  "battleMessage",
  "SAVE_KEY",
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const [html, css, js] = await Promise.all(requiredFiles.map((file) => readFile(file, "utf8")));

for (const id of requiredHtmlIds) {
  assert(html.includes(`id="${id}"`), `Missing #${id} in index.html`);
}

for (const symbol of requiredGameSymbols) {
  assert(js.includes(symbol), `Missing ${symbol} in game.js`);
}

assert(html.includes("style.css"), "index.html must load style.css");
assert(html.includes("game.js"), "index.html must load game.js");
assert(css.includes("@media"), "style.css should include responsive styles");
assert(css.includes(".battle-log"), "style.css should style battle log");
assert(js.includes("requestAnimationFrame(loop)"), "game loop must use requestAnimationFrame");

console.log("Project verification passed.");
