#!/usr/bin/env node
/*
 * Build-Skript: setzt aus den Quelldateien in src/ EINE Datei index.html zusammen.
 * Alles wird inline eingebettet (CSS, Three.js, Spielcode), damit das Spiel offline läuft.
 * Aufruf: node build.js   (oder: npm run build)
 * Keine Abhängigkeiten nötig.
 */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const SRC = path.join(ROOT, "src");
const read = (p) => fs.readFileSync(path.join(SRC, p), "utf8");

// Spielcode: alle Dateien in src/js in alphabetischer Reihenfolge (Präfix 01-, 02-, ... bestimmt die Reihenfolge)
const jsFiles = fs.readdirSync(path.join(SRC, "js")).filter((f) => f.endsWith(".js")).sort();
const game = jsFiles
  .map((f) => `/* ===== ${f} ===== */\n` + read(path.join("js", f)).replace(/\s+$/, "") + "\n")
  .join("");

const three = read("vendor/three.r149.min.js").replace(/\s+$/, "");
const styles = read("styles.css").replace(/\s+$/, "");

for (const [name, txt] of [["Spielcode", game], ["Three.js", three]]) {
  if (/<\/script/i.test(txt)) throw new Error(name + " enthält '</script' – das würde die HTML-Datei zerstören.");
}

// Syntax des Spielcodes prüfen, bevor die Datei geschrieben wird
try {
  new Function(game);
} catch (e) {
  console.error("Syntaxfehler im Spielcode: " + e.message);
  process.exit(1);
}

// Ersetzen mit Funktionen, damit $-Zeichen im Code nicht als Ersetzungsmuster gelten
let html = read("index.template.html");
html = html.replace("/*@@STYLES@@*/", () => styles);
html = html.replace("/*@@THREE@@*/", () => three);
html = html.replace("/*@@GAME@@*/", () => game.replace(/\s+$/, ""));

fs.writeFileSync(path.join(ROOT, "index.html"), html);
console.log(`index.html gebaut (${(html.length / 1024).toFixed(0)} KB, ${jsFiles.length} Spieldateien).`);
