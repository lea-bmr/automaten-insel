/*
 * Automatischer Durchspiel-Test im Headless-Browser (Chromium über Playwright).
 * Spielt Mission 1 und 2 komplett durch, prüft auf Konsolenfehler,
 * speichert und lädt Fortschrittscodes und lädt alte Codes aus tests/alte-codes.json.
 *
 * Aufruf: node tests/durchspielen.js            (vorher: node build.js)
 * Optional: SCREENSHOTS=ordner node tests/durchspielen.js  → speichert Bildschirmfotos
 */
"use strict";
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const FILE = "file://" + path.resolve(__dirname, "..", "index.html");
const SHOTS = process.env.SCREENSHOTS || "";
const OLD = JSON.parse(fs.readFileSync(path.join(__dirname, "alte-codes.json"), "utf8")).codes;

let page, errors = [], stepNo = 0;
const T0 = Date.now();
const log = (t) => console.log(`  ✓ ${t}  (${((Date.now() - T0) / 1000).toFixed(0)} s)`);
function assert(cond, msg) { if (!cond) throw new Error("FEHLER: " + msg); }
const wait = (ms) => page.waitForTimeout(ms);
const ev = (fn, arg) => page.evaluate(fn, arg);
async function shot(name) { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${String(++stepNo).padStart(2, "0")}-${name}.png`) }); } }

async function open() {
  await page.goto(FILE);
  await page.waitForFunction(() => typeof renderer !== "undefined");
  await wait(300);
}
// Dialog Zeile für Zeile weiterklicken, bis er zu ist
async function finishDialog() {
  for (let i = 0; i < 30; i++) {
    if (!(await page.isVisible("#dialog"))) return;
    await page.click("#dialog");
    await wait(60);
  }
  throw new Error("Dialog geht nicht zu");
}
async function teleport(x, z) {
  await ev(([x, z]) => { player.position.set(x, groundY(x, z), z); S.x = x; S.z = z; }, [x, z]);
  await wait(150);
}
async function use(expectLabel) {
  const txt = await page.textContent("#prompt");
  if (expectLabel) assert(txt.includes(expectLabel), `Hinweis "${expectLabel}" erwartet, gefunden: "${txt}"`);
  await page.keyboard.press("e");
  await wait(150);
}
// Taste gedrückt halten, bis die Bedingung erfüllt ist (der Headless-Browser rendert langsam)
async function walkUntil(key, cond, arg, ms = 15000) {
  await page.keyboard.down(key);
  try { await page.waitForFunction(cond, arg, { timeout: ms }); return true; }
  catch (e) { return false; }
  finally { await page.keyboard.up(key); await wait(100); }
}
async function drag(src, dst) {
  const a = await page.locator(src).first().boundingBox();
  const b = await page.locator(dst).first().boundingBox();
  assert(a && b, `Drag: ${src} → ${dst} nicht gefunden`);
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
  await page.mouse.up();
  await wait(50);
}
async function answerCard(key) {
  await page.waitForSelector(".wcard");
  const c = await ev((k) => CARDS[k].c, key);
  const wrong = (c + 1) % 3;
  await page.click(`#cq .qopt[data-i="${wrong}"]`);
  assert((await page.textContent("#cqMsg")).startsWith("Noch nicht"), "Falsche Antwort bei Wissenskarte wird nicht erkannt");
  await page.click(`#cq .qopt[data-i="${c}"]`);
  await wait(1100);
  assert(await ev((k) => S.cards.includes(k), key), `Wissenskarte ${key} nicht im Handbuch`);
  log(`Wissenskarte „${key}“ mit Prüffrage gesammelt`);
}
async function next() { await page.click("#bNext"); await wait(80); }
async function node(k) { await page.click(`#dg .node[data-node="${k}"]`, { position: { x: 20, y: 20 } }); await wait(40); }
async function label(t) { await page.click(`#lab .qopt:text-is("${t}")`); await wait(40); }
async function activeDot() { return (await page.textContent(".dot.on")) || ""; }
async function loadCode(code) {
  await open();
  await page.click("#bLoad");
  await page.fill("#inCode", code);
  await page.click("#bLoadGo");
  await wait(400);
}

async function mission1() {
  await teleport(-14, 24.6);
  await use("Tür untersuchen");
  assert(await page.isVisible(".mhead"), "Mission 1 öffnet nicht");
  // Schritt 1: Beobachten
  for (let i = 0; i < 3; i++) await page.click("#bPress");
  await page.click('#q0 .qopt[data-i="1"]');
  await shot("m1-beobachten");
  await next();
  // Schritt 2: Sortieren
  while (await page.locator("#pool .pic").count()) {
    const ok = await page.locator("#pool .pic").first().getAttribute("data-ok");
    await drag("#pool .pic", `.zone[data-zone="${ok}"]`);
  }
  await page.click("#bCheck");
  await next();
  await answerCard("zustand");
  // Schritt 3: Übergänge
  await node("zu"); await node("offen"); await label("Laut rufen");
  assert(await page.locator('#mb.warn').count(), "Falsche Eingabe am Pfeil wird nicht bemängelt");
  await page.click('#dg g.hit[data-arrow="zu"]');
  await node("zu"); await node("offen"); await label("Knopf drücken");
  await node("offen"); await node("zu"); await label("Knopf drücken");
  await next();
  await answerCard("uebergang");
  // Schritt 4: Startzustand
  await node("zu");
  await next();
  await answerCard("start");
  // Schritt 5: Testen
  for (let i = 0; i < 3; i++) { await page.click("#bPress"); await wait(420); }
  await next();
  await wait(2600);
  await finishDialog();
  assert(await ev(() => S.f.m1done === 1 && S.m1 === 5 && S.inv.includes("plan1")), "Mission 1 nicht als geschafft gespeichert");
  log("Mission 1 komplett durchgespielt");
}

async function mission2() {
  // Kisten sind vor dem Ausprobieren noch nicht nützlich
  await teleport(-9, -22.8);
  await use("Kiste öffnen");
  await finishDialog();
  assert(await ev(() => !S.f.k1), "Kiste ließ sich vor dem Ausprobieren öffnen");
  // Entdecken
  await teleport(0, -11.5);
  await use("Snackautomat ausprobieren");
  await page.click("#bCoin"); await page.click("#bKey"); await page.click("#bKey");
  assert((await page.textContent("#tryLog")).includes("Snack"), "Kaputter Automat gibt keinen zufälligen Snack aus");
  await page.click("#bTip");
  await shot("m2-ausprobieren");
  await next();
  assert(await ev(() => S.f.m2seen === 1), "m2seen nicht gesetzt");
  assert((await page.textContent("#taskTxt")).includes("Kisten"), "Aufgabentext zeigt nicht die Kistensuche");
  log("Mission 2: kaputten Automaten ausprobiert");
  // Reparatur ohne Fetzen nicht möglich
  await use("Snackautomat reparieren");
  await finishDialog();
  assert(!(await page.isVisible(".mhead")), "Reparatur startet ohne Fetzen");
  // Suchen
  const crates = await ev(() => CRATES.map((c) => [c.x, c.z]));
  for (let i = 0; i < 3; i++) {
    await teleport(crates[i][0], crates[i][1] + 2.2);
    await use("Kiste öffnen");
    await finishDialog();
    if (i === 1) savedCodes.zweiFetzen = await ev(() => makeCode());
  }
  assert(await ev(() => ["fetzen1", "fetzen2", "fetzen3"].every((k) => S.inv.includes(k))), "Nicht alle Fetzen im Inventar");
  log("Mission 2: drei Anleitungsfetzen gefunden");
  await teleport(0, -11.5);
  await use("Snackautomat reparieren");
  assert((await activeDot()).includes("Anleitung"), "Mission 2 startet nicht bei Schritt 1");
  // Schritt 1: Anleitung ordnen (erst falsch, dann richtig)
  await drag('.fetzen[data-id="f2"]', '.slot[data-pos="f1"]');
  await drag('.fetzen[data-id="f1"]', '.slot[data-pos="f2"]');
  await drag('.fetzen[data-id="f3"]', '.slot[data-pos="f3"]');
  await page.click("#bCheck");
  assert(await page.locator("#mb.warn").count(), "Falsche Reihenfolge wird nicht erkannt");
  await wait(900);
  for (const n of [1, 2, 3]) {
    if (await page.locator(`.slot[data-pos="f${n}"] .fetzen[data-id="f${n}"]`).count()) continue;
    await drag(`.fetzen[data-id="f${n}"]`, `.slot[data-pos="f${n}"]`);
  }
  await shot("m2-anleitung");
  await page.click("#bCheck");
  assert(await page.locator("#mb.good").count(), "Richtige Reihenfolge wird nicht erkannt");
  await next();
  // Schritt 2: Eingabe & Ausgabe
  while (await page.locator("#pool .pic").count()) {
    const ok = await page.locator("#pool .pic").first().getAttribute("data-ok");
    await drag("#pool .pic", `.zone[data-zone="${ok}"]`);
  }
  await shot("m2-eingabe-ausgabe");
  await page.click("#bCheck");
  assert(await page.locator("#mb.good").count(), "Eingabe/Ausgabe-Sortierung nicht erkannt");
  await next();
  await answerCard("eingabe");
  // Schritt 3: Diagramm
  assert((await activeDot()).includes("Diagramm"), "Schritt 3 nicht aktiv");
  await node("wartet"); await node("geld"); await label("Snack");
  assert(await page.locator("#mb.warn").count(), "Snack als Eingabe wird nicht bemängelt");
  await page.click('#dg g.hit[data-arrow="wartet"]');
  await node("wartet"); await node("geld"); await label("Münze einwerfen");
  await label("Snack");
  assert(await page.locator("#mb.warn").count(), "Falsche Ausgabe wird nicht bemängelt");
  await label("nichts");
  await node("geld"); await node("wartet"); await label("Taste drücken"); await label("Snack");
  await shot("m2-diagramm");
  // Entdecken: Taste im Zustand WARTET
  await page.click("#tKey");
  assert(await page.isVisible("#tQ"), "Entdecken-Frage erscheint nicht");
  await page.click('#tQ .qopt[data-i="0"]');
  await page.click('#tQ .qopt[data-i="1"]');
  await next();
  await answerCard("merken");
  // Fortschritt mitten in der Mission speichern
  savedCodes.m2Start = await ev(() => makeCode());
  // Schritt 4: Startzustand
  await node("geld");
  assert(await page.locator("#mb.warn").count(), "Falscher Startzustand wird nicht bemängelt");
  await node("wartet");
  await next();
  // Schritt 5: Testen
  const click = async (id) => { await page.click(id); await page.waitForFunction(() => !m2w.busy); await wait(50); };
  await click("#bKey");           // ohne Geld → bleibt in WARTET
  assert(await ev(() => m2w.active === "wartet" && m2w.wrong === 1), "Unpassende Eingabe ändert den Zustand");
  await click("#bCoin");
  assert(await ev(() => m2w.active === "geld"), "Münze führt nicht zu GELD DRIN");
  await click("#bCoin");          // zweite Münze → bleibt in GELD DRIN
  assert(await ev(() => m2w.active === "geld"), "Zweite Münze ändert den Zustand");
  await click("#bKey");
  await click("#bCoin"); await click("#bKey");
  await shot("m2-testen");
  assert(await ev(() => m2w.snacks === 2), "Snacks werden nicht gezählt");
  await next();
  await wait(2600);
  await finishDialog();
  assert(await ev(() => S.f.m2done === 1 && S.m2 === 5 && S.inv.includes("plan2") && !S.inv.some((k) => k.startsWith("fetzen"))), "Mission 2 nicht korrekt abgeschlossen");
  assert(await ev(() => ["zustand", "uebergang", "start", "eingabe", "merken"].every((k) => S.cards.includes(k))), "Wissenskarten fehlen");
  assert((await page.textContent("#taskTxt")).includes("Mission 3"), "Aufgabe für Mission 3 fehlt");
  log("Mission 2 komplett durchgespielt");
}

const savedCodes = {};

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
  page.on("dialog", (d) => d.accept());
  try {
    console.log("Neues Spiel");
    await open();
    await page.click("#bNew");
    await page.fill("#inName", "Testkind");
    await page.click('[data-f="1"]'); await page.click('[data-c="2"]');
    await page.click("#bGo");
    await wait(700);
    await finishDialog();
    // Laufen mit Pfeiltasten
    const z0 = await ev(() => S.z);
    assert(await walkUntil("ArrowUp", (z) => S.z < z - 2, z0), "Figur läuft nicht mit Pfeiltasten");
    const x0 = await ev(() => S.x);
    assert(await walkUntil("d", (x) => S.x > x + 1, x0), "Figur läuft nicht mit WASD");
    log("Laufen mit Pfeiltasten und WASD");
    await teleport(-5, 29.5);
    await use("Mit Tilda sprechen");
    await finishDialog();
    await teleport(23, 59.5);
    await use("Kiste öffnen");
    await finishDialog();
    for (const k of ["i", "h", "m"]) { await page.keyboard.press(k); await wait(80); assert(await page.isVisible("#ov"), `Taste ${k} öffnet nichts`); await page.keyboard.press("Escape"); await wait(50); }
    log("Inventar, Handbuch, Missionen (I/H/M)");

    console.log("Mission 1");
    await mission1();

    console.log("Freigabe und Weg ins Dorf");
    await page.click('[data-open="teach"]');
    await page.fill("#inPw", "falsch");
    await page.click("#bPw");
    assert((await page.textContent("#pwMsg")).includes("Falsches Passwort"), "Falsches Passwort wird akzeptiert");
    await page.click(".close");
    // Das echte Passwort steht nicht im Repository – Freigabe hier direkt setzen
    await teleport(0, 9);
    assert(!(await walkUntil("ArrowUp", () => S.z < 5, null, 4000)), "Schranke lässt ohne Freigabe durch");
    await ev(() => { S.un.push("m2"); updTask(); });
    await wait(100);
    assert(await walkUntil("ArrowUp", () => S.z < -6), "Brücke ins Dorf nach Freigabe nicht begehbar");
    assert(await ev(() => TILDA.x === TILDA_SPOTS.dorf.x), "Tilda ist nicht ins Dorf gegangen");
    log("Schranke zu ohne Freigabe, offen mit Freigabe; Tilda im Dorf");
    await teleport(4.5, -8);
    await use("Mit Tilda sprechen");
    await finishDialog();

    console.log("Mission 2");
    await mission2();
    await page.keyboard.press("m"); await wait(80);
    assert((await page.textContent("#ovBox")).includes("geschafft"), "Missionsübersicht zeigt nichts Geschafftes");
    await shot("missionen");
    await page.keyboard.press("Escape");
    await page.keyboard.press("h"); await wait(80); await shot("handbuch"); await page.keyboard.press("Escape");

    console.log("Fortschrittscode");
    await teleport(3.3, -12.7);
    await ev(() => { player.rotation.y = 1.23; });
    await wait(100);
    await page.click('[data-open="save"]');
    const code = await page.inputValue("#codeBox");
    const before = await ev(() => JSON.parse(JSON.stringify(S)));
    await loadCode(code);
    const after = await ev(() => JSON.parse(JSON.stringify(S)));
    for (const k of ["name", "fig", "col", "m1", "m2", "v"]) assert(before[k] === after[k], `Feld ${k} nach Laden anders`);
    for (const k of ["inv", "cards", "f", "un"]) assert(JSON.stringify(before[k]) === JSON.stringify(after[k]), `Feld ${k} nach Laden anders`);
    assert(Math.abs(before.x - after.x) < 0.11 && Math.abs(before.z - after.z) < 0.11 && Math.abs(before.ry - after.ry) < 0.01, "Position/Blickrichtung nach Laden anders");
    assert(await ev(() => player.position.distanceTo(new THREE.Vector3(S.x, player.position.y, S.z)) < 0.2), "Figur steht nach Laden nicht an der gespeicherten Stelle");
    log("Code gespeichert und geladen: Position, Blickrichtung, Inventar, Karten, Missionen, Freigaben");
    // Manipulierter Code
    await open();
    await page.click("#bLoad");
    await page.fill("#inCode", code.replace(/.(?=-....$)/, (c) => (c === "A" ? "B" : "A")));
    await page.click("#bLoadGo");
    assert((await page.textContent("#loadErr")).length > 5, "Veränderter Code wird nicht erkannt");
    log("Veränderter Code wird abgelehnt");
    // Code mitten in der Kistensuche
    await loadCode(savedCodes.zweiFetzen);
    assert(await ev(() => S.f.k1 && S.f.k2 && !S.f.k3 && CRATES[0].lid.rotation.x < -1 && CRATES[2].lid.rotation.x === 0), "Kistenzustand nach Laden falsch");
    assert((await page.textContent("#taskTxt")).includes("2/3"), "Aufgabentext nach Laden falsch");
    log("Code während der Kistensuche geladen");
    // Code mitten in Mission 2 (Schritt Startzustand)
    await loadCode(savedCodes.m2Start);
    await teleport(0, -11.5);
    await use("Snackautomat reparieren");
    assert((await activeDot()).includes("Startzustand"), "Mission 2 setzt nicht beim gespeicherten Schritt fort");
    log("Code mitten in Mission 2 geladen: weiter bei Schritt 4");

    console.log("Alte Fortschrittscodes (Prototyp)");
    for (const [name, c] of Object.entries(OLD)) {
      await loadCode(c);
      assert(await page.isVisible("#hud"), `Alter Code ${name} lädt nicht: ` + (await page.textContent("#loadErr")));
      const st = await ev(() => ({ name: S.name, m2: S.m2, tx: TILDA.x }));
      assert(st.name === "Testkind Alt" && st.m2 === 0, `Alter Code ${name}: Stand falsch`);
      const dorf = await ev(() => TILDA_SPOTS.dorf.x);
      assert((st.tx === dorf) === (name === "m1_fertig_m2_frei"), `Alter Code ${name}: Tilda steht am falschen Ort`);
      await page.keyboard.press("m"); await wait(60); await page.keyboard.press("Escape");
      log(`alter Code „${name}“ lädt`);
    }

    assert(errors.length === 0, "Konsolenfehler:\n" + errors.join("\n"));
    log("keine Konsolenfehler");
    console.log("\nALLE TESTS BESTANDEN");
    await browser.close();
  } catch (e) {
    console.error("\n" + e.message);
    if (errors.length) console.error("Konsolenfehler:\n" + errors.join("\n"));
    try { await page.screenshot({ path: path.join(SHOTS || ".", "fehler.png") }); console.error("Bildschirmfoto: fehler.png"); } catch (_) {}
    await browser.close();
    process.exit(1);
  }
})();
