/*
 * Automatischer Durchspiel-Test im Headless-Browser (Chromium über Playwright).
 * Spielt alle 7 Hauptmissionen komplett durch (inkl. Fehlerrückmeldungen),
 * hebt Gegenstände per Mausklick auf, prüft Zonen/Tore, Aufzug, Konsolenfehler,
 * speichert und lädt Fortschrittscodes und lädt alte Codes aus tests/alte-codes.json.
 *
 * Aufruf: node tests/durchspielen.js            (vorher: node build.js)
 * Optional: SCREENSHOTS=ordner node tests/durchspielen.js  → speichert Bildschirmfotos
 *           NUR_NEBEN=1 node tests/durchspielen.js         → testet nur die 9 Nebenmissionen (schnell)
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
const savedCodes = {};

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
// Figur versetzen (Kamera springt direkt mit, damit Klicks in die Welt sofort treffen)
async function teleport(x, z) {
  await ev(([x, z]) => {
    const y = S.top ? TOPY : groundY(x, z);
    player.position.set(x, y, z); S.x = x; S.z = z;
    camera.position.set(x, y + 8.5, z + 12.5); camera.lookAt(x, y + 2.4, z - 2.5); camera.updateMatrixWorld();
  }, [x, z]);
  await wait(300);
}
async function use(expectLabel) {
  await page.waitForFunction((l) => { const p = document.getElementById("prompt"); return !p.classList.contains("hidden") && (!l || p.textContent.includes(l)); }, expectLabel, { timeout: 4000 })
    .catch(async () => { throw new Error(`Hinweis "${expectLabel}" erwartet, gefunden: "${await page.textContent("#prompt")}"`); });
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
async function dragAllByData(item = "#pool .pic") {
  while (await page.locator(item).count()) {
    const ok = await page.locator(item).first().getAttribute("data-ok");
    await drag(item, `.zone[data-zone="${ok}"]`);
  }
}
async function answerCard(key) {
  await page.waitForSelector(".wcard");
  const c = await ev((k) => CARDS[k].c, key);
  await page.click(`#cq .qopt[data-i="${(c + 1) % 3}"]`);
  assert((await page.textContent("#cqMsg")).startsWith("Noch nicht"), "Falsche Antwort bei Wissenskarte wird nicht erkannt");
  await page.click(`#cq .qopt[data-i="${c}"]`);
  await wait(1100);
  assert(await ev((k) => S.cards.includes(k), key), `Wissenskarte ${key} nicht im Handbuch`);
  log(`Wissenskarte „${key}“ mit Prüffrage gesammelt`);
}
async function next() { await page.waitForSelector("#bNext:not([disabled])", { timeout: 4000 }); await page.click("#bNext"); await wait(80); }
// Kreis im Diagramm anklicken (oben im Kreis, nicht auf den Text)
async function clickCircle(sel) { const b = await page.locator(sel).first().boundingBox(); assert(b, sel + " nicht gefunden"); await page.mouse.click(b.x + b.width / 2, b.y + b.height * 0.2); await wait(40); }
async function node(k) { await clickCircle(`#dg .node[data-node="${k}"]`); }
async function label(t) { await page.click(`#lab .qopt:text-is("${t}")`); await wait(40); }
async function activeDot() { return (await page.textContent(".dot.on")) || ""; }
async function warned() { return (await page.locator("#mb.warn").count()) > 0; }
async function good() { return (await page.locator("#mb.good").count()) > 0; }
async function quiz(id, wrong, right) { await page.click(`#${id} .qopt[data-i="${wrong}"]`); assert(await warned(), `Falsche Antwort bei ${id} nicht bemängelt`); await page.click(`#${id} .qopt[data-i="${right}"]`); await wait(40); }
async function loadCode(code) {
  await open();
  await page.click("#bLoad");
  await page.fill("#inCode", code);
  await page.click("#bLoadGo");
  await wait(400);
}
// Gegenstand über einer offenen Kiste mit der Maus anklicken
async function clickPickup(key) {
  await page.waitForFunction((k) => PICKUPS.find((p) => p.key === k).sp.visible, key, { timeout: 4000 });
  const pos = await ev((k) => {
    const p = PICKUPS.find((q) => q.key === k); camera.updateMatrixWorld(); const v = p.sp.position.clone().project(camera);
    const r = renderer.domElement.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
  }, key);
  await page.mouse.click(pos.x, pos.y);
  await page.waitForFunction((k) => got(k), key, { timeout: 3000 }).catch(() => { throw new Error(`Gegenstand ${key} ließ sich nicht anklicken`); });
  await page.waitForSelector(".flyer", { state: "detached", timeout: 3000 });
}
// Kiste öffnen (E) und alle Gegenstände darin anklicken
async function lootChest(id) {
  const c = await ev((id) => ({ x: CHESTS[id].obj.x, z: CHESTS[id].obj.z, items: CHESTS[id].items }), id);
  await teleport(c.x, c.z + 2.3);
  await use("Kiste öffnen");
  await finishDialog();
  for (const k of c.items) await clickPickup(k);
  await finishDialog();
}
async function unlock(m) { await ev((m) => { S.un.push(m); updTask(); }, m); await wait(100); }
async function openAutomat(n, lbl) { const d = await ev((n) => ({ x: MDEF[n].ix, z: MDEF[n].iz }), n); await teleport(d.x, d.z); await use(lbl); }
async function tryAutomat(n, presses) {
  await openAutomat(n, "ausprobieren");
  for (const i of presses) await page.click(`[data-try="${i}"]`);
  await next();
  assert(await ev((n) => S.f["m" + n + "seen"] === 1, n), `Mission ${n}: Ausprobieren nicht gespeichert`);
}
async function finishM(n) {
  await next();
  await wait(2600);
  await finishDialog();
  assert(await ev((n) => S.f["m" + n + "done"] === 1, n), `Mission ${n} nicht als geschafft gespeichert`);
  log(`Mission ${n} komplett durchgespielt`);
}
// Punkt im Editor-Feld (SVG-Koordinaten) anklicken
async function svgClick(x, y) {
  const p = await ev(([x, y]) => { const s = document.querySelector(".edsvg svg"); s.scrollIntoView({ block: "center" }); const pt = s.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(s.getScreenCTM()); return { x: q.x, y: q.y }; }, [x, y]);
  await page.mouse.click(p.x, p.y); await wait(40);
}
async function edPlace(k, x, y) { await page.click(`[data-place="${k}"]`); await svgClick(x, y); }
async function edNode(k) { await clickCircle(`.edsvg .node[data-node="${k}"]`); }
async function edArrow(a, b, lbl) { await edNode(a); await edNode(b); await page.click(`#edLab .qopt:text-is("${lbl}")`); await wait(30); }
async function edMode(m) { await page.click(`[data-mode="${m}"]`); await wait(30); }

/* ---------------- Missionen ---------------- */
async function mission1() {
  await teleport(-14, 24.6);
  await use("Tür untersuchen");
  for (let i = 0; i < 3; i++) await page.click("#bPress");
  await page.click('#q0 .qopt[data-i="1"]');
  await shot("m1-beobachten");
  await next();
  await dragAllByData();
  await page.click("#bCheck");
  await next();
  await answerCard("zustand");
  await node("zu"); await node("offen"); await label("Laut rufen");
  assert(await warned(), "Falsche Eingabe am Pfeil wird nicht bemängelt");
  await page.click('#dg g.hit[data-arrow="zu"]');
  await node("zu"); await node("offen"); await label("Knopf drücken");
  await node("offen"); await node("zu"); await label("Knopf drücken");
  await next();
  await answerCard("uebergang");
  await node("zu");
  await next();
  await answerCard("start");
  for (let i = 0; i < 3; i++) { await page.click("#bPress"); await wait(420); }
  await finishM(1);
}

async function mission2() {
  await teleport(-9, -22.8);
  await use("Kiste öffnen");
  assert((await page.textContent("#dSay")).includes("verschlossen"), "Kiste ließ sich vor dem Ausprobieren öffnen");
  await finishDialog();
  await teleport(0, -11.5);
  await use("Snackautomat ausprobieren");
  await page.click("#bCoin"); await page.click("#bKey"); await page.click("#bKey");
  assert((await page.textContent("#tryLog")).includes("Snack"), "Kaputter Automat gibt keinen zufälligen Snack aus");
  await page.click("#bTip");
  await shot("m2-ausprobieren");
  await next();
  assert(await ev(() => S.f.m2seen === 1), "m2seen nicht gesetzt");
  await use("Snackautomat reparieren");
  await finishDialog();
  assert(!(await page.isVisible(".mhead")), "Reparatur startet ohne Teile");
  for (const id of ["d1", "d2", "d3"]) { await lootChest(id); if (id === "d2") savedCodes.zweiFetzen = await ev(() => makeCode()); }
  await shot("m2-kisten");
  log("Mission 2: drei Fetzen per Mausklick aufgehoben");
  await teleport(0, -11.5);
  await use("Snackautomat reparieren");
  assert((await activeDot()).includes("Anleitung"), "Mission 2 startet nicht bei Schritt 1");
  await drag('.fetzen[data-id="f2"]', '.slot[data-pos="f1"]');
  await drag('.fetzen[data-id="f1"]', '.slot[data-pos="f2"]');
  await drag('.fetzen[data-id="f3"]', '.slot[data-pos="f3"]');
  await page.click("#bCheck");
  assert(await warned(), "Falsche Reihenfolge wird nicht erkannt");
  await wait(900);
  for (const n of [1, 2, 3]) {
    if (await page.locator(`.slot[data-pos="f${n}"] .fetzen[data-id="f${n}"]`).count()) continue;
    await drag(`.fetzen[data-id="f${n}"]`, `.slot[data-pos="f${n}"]`);
  }
  await page.click("#bCheck");
  assert(await good(), "Richtige Reihenfolge wird nicht erkannt");
  await next();
  await dragAllByData();
  await page.click("#bCheck");
  await next();
  await answerCard("eingabe");
  await node("wartet"); await node("geld"); await label("Snack");
  assert(await warned(), "Snack als Eingabe wird nicht bemängelt");
  await page.click('#dg g.hit[data-arrow="wartet"]');
  await node("wartet"); await node("geld"); await label("Münze einwerfen");
  await label("Snack");
  assert(await warned(), "Falsche Ausgabe wird nicht bemängelt");
  await label("nichts");
  await node("geld"); await node("wartet"); await label("Taste drücken"); await label("Snack");
  await page.click("#tKey");
  await page.click('#tQ .qopt[data-i="1"]');
  await next();
  await answerCard("merken");
  savedCodes.m2Start = await ev(() => makeCode());
  await node("geld");
  assert(await warned(), "Falscher Startzustand wird nicht bemängelt");
  await node("wartet");
  await next();
  const click = async (id) => { await page.click(id); await page.waitForFunction(() => !m2w.busy); await wait(50); };
  await click("#bKey");
  assert(await ev(() => m2w.active === "wartet" && m2w.wrong === 1), "Unpassende Eingabe ändert den Zustand");
  await click("#bCoin"); await click("#bCoin"); await click("#bKey"); await click("#bCoin"); await click("#bKey");
  assert(await ev(() => m2w.snacks === 2), "Snacks werden nicht gezählt");
  await finishM(2);
  assert(await ev(() => !S.inv.some((k) => k.startsWith("fetzen")) && S.inv.includes("plan2")), "Rucksack nach Mission 2 falsch");
}

async function mission3() {
  // Tor zum Leuchtturm: erst nach Freigabe
  await teleport(27, -14);
  assert(!(await walkUntil("ArrowRight", () => S.x > 31, null, 3000)), "Tor zum Leuchtturm lässt ohne Freigabe durch");
  await unlock("m3");
  assert(await walkUntil("ArrowRight", () => S.x > 31.5), "Tor zum Leuchtturm nach Freigabe nicht offen");
  log("Tor zum Leuchtturm: zu ohne Freigabe, offen mit Freigabe");
  await tryAutomat(3, [0, 1, 0, 1]);
  await lootChest("l1"); await lootChest("l2");
  await openAutomat(3, "reparieren");
  await quiz("q1", 0, 1); await quiz("q2", 0, 2);
  await next();
  await answerCard("tabelle");
  await page.click("#bCheck");
  assert(await warned(), "Leere Tabelle wird nicht bemängelt");
  const want = await ev(() => L3_ROWS.map((r) => ["aus", "an", "blinkt"].indexOf(l3next(r[0], r[1]))));
  for (let i = 0; i < want.length; i++) for (let c = 0; c <= (i === 0 ? (want[i] + 1) % 3 : want[i]); c++) await page.click(`[data-cell="${i}"]`);
  await page.click("#bCheck");
  assert(await warned(), "Falsches Tabellenfeld wird nicht bemängelt");
  await page.click('[data-cell="0"]'); await page.click('[data-cell="0"]');
  await shot("m3-tabelle");
  await page.click("#bCheck");
  assert(await good(), "Richtige Tabelle wird nicht erkannt");
  await next();
  await node("an"); assert(await warned(), "Falscher Startzustand (M3) nicht bemängelt");
  await node("aus");
  await next();
  for (const b of ["#bT", "#bT", "#bN", "#bT"]) { await page.click(b); await wait(60); }
  await shot("m3-testen");
  await finishM(3);
}

async function mission4() {
  await unlock("m4");
  await tryAutomat(4, [0, 1, 2, 3]);
  await lootChest("w1"); await lootChest("w2");
  await openAutomat(4, "reparieren");
  await quiz("q1", 0, 1);
  await next();
  await edPlace("unten", 320, 240); await edPlace("oben", 110, 90); await edPlace("gesperrt", 530, 90); await edPlace("schiff", 560, 260);
  await page.click("#bCheck");
  assert((await page.textContent("#mb")).includes("Schiff"), "Schiff als Zustand wird nicht bemängelt");
  await edMode("del"); await edNode("schiff"); await edMode("arrow");
  await edArrow("unten", "oben", "Sturm");
  await page.click("#bCheck");
  assert(await warned() && (await page.locator(".edsvg path[marker-end='url(#a2r)']").count()) > 0, "Falscher Pfeil wird nicht rot markiert");
  await page.click('.edsvg g.hit[data-arrow="0"]');
  await edArrow("unten", "oben", "Schiff kommt"); await edArrow("oben", "unten", "Schiff ist durch");
  await edArrow("unten", "gesperrt", "Sturm"); await edArrow("gesperrt", "unten", "Sturm vorbei");
  await page.click("#bCheck");
  assert((await page.textContent("#mb")).includes("Startzustand"), "Fehlender Startzustand wird nicht bemängelt");
  await edMode("start"); await edNode("unten");
  await shot("m4-diagramm");
  await page.click("#bCheck");
  assert(await good(), "Richtiges Diagramm (M4) wird nicht erkannt");
  await next();
  await answerCard("diagramm");
  for (const i of [0, 2, 1, 2]) { await page.click(`[data-in="${i}"]`); await wait(60); }
  await finishM(4);
}

async function mission5() {
  await unlock("m5");
  await teleport(-40, -20.5);
  assert(await walkUntil("ArrowUp", () => S.z < -30.5), "Zugbrücke zum Hafen nicht begehbar");
  log("Über die Zugbrücke zum Hafen gelaufen");
  await tryAutomat(5, [0, 1, 2, 0]);
  await lootChest("h1"); await lootChest("h2");
  await openAutomat(5, "reparieren");
  await quiz("q1", 0, 1);
  await next();
  await page.click("#bCheck");
  assert((await page.textContent("#mb")).includes("3 Stellen"), "Fehlerzahl im Kran-Plan falsch");
  await page.click('#dg g.hit[data-arrow="0"]'); await page.click('#fix [data-f="rev"]');
  await page.click('#dg g.hit[data-arrow="1"]'); await page.click('#fix [data-f="Schwenken"]');
  await node("kunten"); await page.click('#fix [data-s="1"]');
  await shot("m5-fehler");
  await page.click("#bCheck");
  assert(await good(), "Reparierter Kran-Plan wird nicht erkannt");
  await next();
  await answerCard("fehler");
  for (const i of [0, 1, 2, 1, 0, 1, 2]) { await page.click(`[data-in="${i}"]`); await wait(60); }
  await finishM(5);
}

async function mission6() {
  await unlock("m6");
  await tryAutomat(6, [0, 1, 2, 3, 0]);
  await lootChest("b1"); await lootChest("b2");
  await openAutomat(6, "knacken");
  await quiz("q1", 0, 1);
  await next();
  for (const k of ["★", "●", "■"]) await page.click(`[data-key="${k}"]`);
  assert(await ev(() => mw.state === "s0"), "Falsche Taste führt nicht zurück zu START");
  await wait(600);
  for (const k of ["●", "▲", "▲", "■"]) await page.click(`[data-key="${k}"]`);
  await shot("m6-code");
  assert(await ev(() => mw.state === "offen6"), "Richtiger Code öffnet das Schloss nicht");
  await next();
  await node("s3"); assert(await warned(), "Falscher Endzustand nicht bemängelt");
  await node("offen6");
  await next();
  await answerCard("endzustand");
  await wait(2600);
  await finishDialog();
  assert(await ev(() => S.f.m6done === 1), "Mission 6 nicht geschafft");
  log("Mission 6 komplett durchgespielt");
}

async function mission7() {
  await openAutomat(6, "Aufzug ansehen");
  await finishDialog();
  assert(await ev(() => !S.top), "Aufzug fährt ohne Freigabe");
  await unlock("m7");
  await openAutomat(6, "Aufzug zum Gipfel");
  assert(await ev(() => S.top === 1), "Aufzug fährt nicht zum Gipfel");
  log("Mit dem Aufzug auf den Gipfel");
  await tryAutomat(7, [0, 1, 2, 0]);
  await lootChest("g1");
  await openAutomat(7, "bauen");
  await quiz("q1", 0, 1);
  await next();
  await edPlace("boden", 110, 220); await edPlace("heizt", 320, 90); await edPlace("fliegt", 530, 220);
  await edArrow("boden", "fliegt", "Seil lösen");
  await edMode("start"); await edNode("boden"); await edMode("end"); await edNode("fliegt");
  await page.click("#bCheck");
  assert((await page.textContent("#mb")).includes("Regel 3"), "Unsicherer Ballon-Automat wird nicht bemängelt");
  await page.click('.edsvg g.hit[data-arrow="0"]');
  await edArrow("boden", "heizt", "Brenner an"); await edArrow("heizt", "boden", "Brenner aus"); await edArrow("heizt", "fliegt", "Seil lösen");
  await shot("m7-entwurf");
  await page.click("#bCheck");
  assert(await good(), "Richtiger Ballon-Automat wird nicht erkannt");
  await next();
  await page.click('[data-in="2"]'); assert(await ev(() => mw.state === "boden"), "Seil lösen am Boden ändert den Zustand");
  await page.click('[data-in="0"]'); await page.click('[data-in="2"]');
  assert(await ev(() => mw.state === "fliegt"), "Ballon fliegt nicht");
  await next();
  await dragAllByData();
  await shot("m7-ki");
  await page.click("#bCheck");
  assert(await good(), "Automat/KI-Sortierung nicht erkannt");
  await next();
  await answerCard("ki");
  await wait(2600);
  await finishDialog();
  await page.waitForSelector("#bEnd");
  await shot("finale");
  await page.click("#bEnd");
  assert(await ev(() => S.f.m7done === 1 && CARD_ORDER.every((k) => S.cards.includes(k))), "Mission 7 oder Wissenskarten unvollständig");
  log("Mission 7 komplett durchgespielt – Finale erreicht, alle 10 Wissenskarten");
  savedCodes.gipfel = await ev(() => makeCode());
  await openAutomat(7, "Ballon ansehen"); await finishDialog();
  const lt = await ev(() => ({ x: LIFT_TOP.x + 1.6, z: LIFT_TOP.z + .6 }));
  await teleport(lt.x, lt.z); await use("nach unten");
  assert(await ev(() => S.top === 0), "Aufzug nach unten fährt nicht");
  log("Aufzug nach unten");
}

/* ---------------- Nebenmissionen ---------------- */
async function openTruhe(n) { const t = await ev((n) => SIDEM[n - 1], n); await teleport(t.x, t.z + 2.4); await use("Truhe"); }
async function sideTry(clicks) { for (const i of clicks) await page.click(`[data-try="${i}"]`); await next(); }
async function gap(i, t) { await page.click(`#dg g.hit[data-arrow="${i}"]`); await page.click(`#lab .qopt:text-is("${t}")`); await wait(30); }
async function inputs(list) { for (const i of list) { await page.click(`[data-in="${i}"]`); await wait(50); } }
async function finishSideM(n) {
  await next(); await wait(2600); await finishDialog();
  assert(await ev((n) => S.f["n" + n + "done"] === 1, n), `Nebenmission ${n} nicht als geschafft gespeichert`);
  log(`Nebenmission ${n} geschafft`);
}
async function cellsFor(rowsExpr, statesExpr, nextExpr) {
  const want = await ev(([r, st, nx]) => { const rows = eval(r), states = eval(st), next = eval(nx); return rows.map((x) => states.indexOf(next(x[0], x[1]))); }, [rowsExpr, statesExpr, nextExpr]);
  for (let i = 0; i < want.length; i++) for (let c = 0; c <= want[i]; c++) await page.click(`#tab [data-cell="${i}"]`);
}
async function sideMissions() {
  await openTruhe(1);
  assert((await page.textContent("#dSay")).includes("Nebenmission"), "Gesperrte Truhe erklärt sich nicht");
  await finishDialog();
  assert(!(await page.isVisible(".mhead")), "Gesperrte Truhe öffnet sich");
  log("Truhe ohne Freigabe bleibt zu");
  for (const pk of ["s1", "s2", "s3"]) await unlock(pk);
  // 1 Wasserspender
  await openTruhe(1); await sideTry([0, 1, 0, 1]);
  await dragAllByData(); await page.click("#bCheck"); await next();
  await gap(0, "Wasser"); await gap(1, "Knopf loslassen"); await page.click("#bCheck");
  assert(await warned(), "Falsche Lücke (Wasser als Eingabe) nicht bemängelt");
  await gap(0, "Knopf drücken"); await shot("n1-luecken"); await page.click("#bCheck"); assert(await good(), "Lücken N1 nicht erkannt"); await next();
  await inputs([1, 0, 1, 0]); await shot("n1-test"); await finishSideM(1);
  // 2 Taschenlampe
  await openTruhe(2); await sideTry([0, 0, 0, 0]);
  await edArrow("taus", "thell", "Knopf drücken"); await edArrow("thell", "tblink", "Knopf drücken"); await page.click("#bCheck");
  assert(await warned(), "Fehlender Pfeil N2 nicht bemängelt");
  await edArrow("tblink", "taus", "Knopf drücken"); await page.click("#bCheck"); assert(await good(), "Pfeile N2 nicht erkannt"); await next();
  await node("thell"); assert(await warned(), "Falscher Start N2 nicht bemängelt"); await node("taus"); await next();
  await inputs([0, 0, 0]); await finishSideM(2);
  // 3 Ventilator
  await openTruhe(3); await sideTry([0, 1, 0, 1]);
  await gap(0, "Plus"); await gap(1, "Plus"); await gap(2, "Minus"); await gap(3, "Minus"); await page.click("#bCheck"); assert(await good(), "Lücken N3 nicht erkannt"); await next();
  await quiz("q1", 0, 1); await quiz("q2", 1, 0); await next();
  await inputs([0, 0, 0]); await finishSideM(3);
  // 4 Waschmaschine
  await openTruhe(4); await sideTry([0, 1, 2, 0]);
  await quiz("q1", 0, 1); await next();
  await page.click("#bCheck"); assert(await warned(), "Leere Tabelle N4 nicht bemängelt");
  await cellsFor("N4_ROWS", '["mbereit","mwasch","mschleu","mfertig"]', "n4next"); await shot("n4-tabelle");
  await page.click("#bCheck"); assert(await good(), "Tabelle N4 nicht erkannt"); await next();
  await inputs([2, 0, 1, 1, 2]); await finishSideM(4);
  // 5 Fahrstuhl
  await openTruhe(5); await sideTry([0, 1, 0, 1]);
  await quiz("q1", 0, 1); await next();
  await edPlace("f0", 320, 272); await edPlace("f1", 320, 166); await edPlace("f2", 320, 58); await edPlace("ftuer", 560, 160);
  await page.click("#bCheck"); assert((await page.textContent("#mb")).includes("TÜR"), "Ablenker TÜR nicht bemängelt");
  await edMode("del"); await edNode("ftuer"); await edMode("arrow");
  await edArrow("f0", "f1", "hoch"); await edArrow("f1", "f2", "hoch"); await edArrow("f2", "f1", "runter"); await edArrow("f1", "f0", "runter");
  await edMode("start"); await edNode("f0"); await page.click("#bCheck"); assert(await good(), "Diagramm N5 nicht erkannt"); await next();
  await inputs([1, 0, 0]); await finishSideM(5);
  // 6 Spieluhr
  await openTruhe(6); await sideTry([0, 1, 2, 0]);
  await quiz("q1", 0, 1); await next();
  await drag('.fetzen[data-id="o1"]', '.slot[data-pos="o0"]'); await drag('.fetzen[data-id="o0"]', '.slot[data-pos="o1"]'); await drag('.fetzen[data-id="o2"]', '.slot[data-pos="o2"]');
  await page.click("#bCheck"); assert(await warned(), "Falsche Reihenfolge N6 nicht bemängelt"); await wait(900);
  for (const k of [0, 1]) await drag(`.fetzen[data-id="o${k}"]`, `.slot[data-pos="o${k}"]`);
  await page.click("#bCheck"); assert(await good(), "Reihenfolge N6 nicht erkannt"); await next();
  await inputs([0, 1, 1]); await finishSideM(6);
  // 7 Fahrradschloss
  await openTruhe(7); await sideTry([0, 1, 2, 3]);
  await edPlace("rzu", 80, 200); await edPlace("r1", 240, 200); await edPlace("r2", 400, 200); await edPlace("roffen", 560, 200);
  await edArrow("rzu", "r1", "4"); await edArrow("r1", "r2", "7"); await edArrow("r2", "roffen", "2"); await edArrow("r1", "rzu", "andere Zahl"); await edArrow("r2", "rzu", "andere Zahl");
  await edMode("start"); await edNode("rzu"); await page.click("#bCheck");
  assert((await page.textContent("#mb")).includes("Endzustand"), "Fehlender Endzustand N7 nicht bemängelt");
  await edMode("end"); await edNode("roffen"); await shot("n7-diagramm"); await page.click("#bCheck"); assert(await good(), "Diagramm N7 nicht erkannt"); await next();
  await inputs([0, 3]); assert(await ev(() => document.getElementById("devSt").textContent === "ZU"), "Falsche Zahl führt nicht zurück zu ZU");
  await inputs([0, 1, 2]); await finishSideM(7);
  // 8 Rätsel-Tresor
  await openTruhe(8); await sideTry([0, 1, 2, 3]);
  await page.click("#bCheck"); assert((await page.textContent("#mb")).includes("4 Stellen"), "Fehlerzahl N8 falsch");
  await page.click('#dg g.hit[data-arrow="2"]'); await page.click('#fix [data-f="Code falsch"]');
  await page.click('#dg g.hit[data-arrow="3"]'); await page.click('#fix [data-f="Tür zu"]');
  await node("tzu"); await page.click('#fix [data-s="start"]'); await node("tzu"); await page.click('#fix [data-s="end"]'); await node("toffen"); await page.click('#fix [data-s="end"]');
  await shot("n8-fehler"); await page.click("#bCheck"); assert(await good(), "Reparierter Tresor-Plan nicht erkannt"); await next();
  await inputs([0, 2, 0, 1]); await finishSideM(8);
  // 9 Dein eigener Automat
  await openTruhe(9); await page.click('[data-idea="0"]'); await next();
  await page.fill("#edNewS", "Rot"); await page.click("#edAddS"); await svgClick(150, 165);
  await page.fill("#edNewS", "Grün <b>"); await page.click("#edAddS"); await svgClick(490, 165);
  assert(await ev(() => NAME2.x2 === "GRÜN B"), "Eigene Namen werden nicht bereinigt");
  await page.fill("#edNewI", "Knopf"); await page.click("#edAddI");
  await edArrow("x1", "x2", "Knopf"); await page.click("#bCheck"); assert(await warned(), "Zu kleiner eigener Automat nicht bemängelt");
  await edArrow("x2", "x1", "Knopf"); await page.click("#bCheck"); assert((await page.textContent("#mb")).includes("Startzustand"), "Fehlender Start N9 nicht bemängelt");
  await edMode("start"); await edNode("x1"); await shot("n9-eigener"); await page.click("#bCheck"); assert(await good(), "Eigener Automat nicht akzeptiert"); await next();
  await inputs([0, 0, 0, 0]); await finishSideM(9);
  await page.keyboard.press("m"); await wait(80);
  assert((await page.textContent("#ovBox")).includes("9 / 9"), "Missionsübersicht zählt die Sterne nicht");
  await shot("missionen-neben"); await page.keyboard.press("Escape");
}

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
    assert((await page.getAttribute("#inName", "placeholder")).includes("Kiwi") && (await page.textContent("#startNew")).includes("Fantasiename"), "Hinweis auf Fantasienamen fehlt");
    await page.fill("#inName", "Kapitän Kiwi");
    await page.click('[data-f="1"]'); await page.click('[data-c="2"]');
    await page.click("#bGo");
    await wait(700);
    await finishDialog();
    if (process.env.NUR_NEBEN) {
      await ev(() => { S.f.intro = 1; S.f.chest = 1; S.inv.push("book", "wrench"); for (let n = 1; n <= 7; n++) S.f["m" + n + "done"] = 1; ["m2", "m3", "m4", "m5", "m6", "m7"].forEach((m) => S.un.push(m)); updTask(); });
      console.log("Nebenmissionen"); await sideMissions();
      assert(errors.length === 0, "Konsolenfehler:\n" + errors.join("\n"));
      console.log("\nNEBENMISSIONEN BESTANDEN"); await browser.close(); return;
    }
    const z0 = await ev(() => S.z);
    assert(await walkUntil("ArrowUp", (z) => S.z < z - 2, z0), "Figur läuft nicht mit Pfeiltasten");
    const x0 = await ev(() => S.x);
    assert(await walkUntil("d", (x) => S.x > x + 1, x0), "Figur läuft nicht mit WASD");
    log("Laufen mit Pfeiltasten und WASD");
    await teleport(-5, 29.5);
    await use("Mit Tilda sprechen");
    await finishDialog();
    // Werkzeugkiste per Mausklick öffnen, Gegenstände anklicken
    await teleport(23, 59.8);
    const cpos = await ev(() => { const v = chestObj.g.position.clone(); v.y += .6; camera.updateMatrixWorld(); v.project(camera); const r = renderer.domElement.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; });
    await page.mouse.click(cpos.x, cpos.y);
    await wait(200);
    assert(await ev(() => S.f.chest === 1), "Kiste lässt sich nicht anklicken");
    await finishDialog();
    await shot("werkzeugkiste");
    assert(await ev(() => !S.inv.includes("book")), "Gegenstand landet ohne Anklicken im Rucksack");
    await clickPickup("book"); await clickPickup("wrench");
    await finishDialog();
    log("Werkzeugkiste angeklickt, Handbuch und Schraubenschlüssel in den Rucksack geflogen");
    for (const k of ["i", "h", "m"]) { await page.keyboard.press(k); await wait(80); assert(await page.isVisible("#ov"), `Taste ${k} öffnet nichts`); await page.keyboard.press("Escape"); await wait(50); }
    log("Rucksack, Handbuch, Missionen (I/H/M)");

    console.log("Mission 1");
    await mission1();

    console.log("Freigabe und Weg ins Dorf");
    await page.click('[data-open="teach"]');
    await page.fill("#inPw", "falsch");
    await page.click("#bPw");
    assert((await page.textContent("#pwMsg")).includes("Falsches Passwort"), "Falsches Passwort wird akzeptiert");
    await page.click(".close");
    // Die echten Passwörter stehen nicht im Repository – Freigaben setzt der Test direkt
    await teleport(0, 9);
    assert(!(await walkUntil("ArrowUp", () => S.z < 5, null, 3000)), "Schranke lässt ohne Freigabe durch");
    await unlock("m2");
    assert(await walkUntil("ArrowUp", () => S.z < -6), "Brücke ins Dorf nach Freigabe nicht begehbar");
    assert(await ev(() => TILDA.x === MDEF[2].tilda.x), "Tilda ist nicht ins Dorf gegangen");
    log("Schranke zu ohne Freigabe, offen mit Freigabe; Tilda im Dorf");
    await teleport(4.5, -8);
    await use("Mit Tilda sprechen");
    await finishDialog();

    for (const [n, fn] of [[2, mission2], [3, mission3], [4, mission4], [5, mission5], [6, mission6], [7, mission7]]) { console.log("Mission " + n); await fn(); }

    console.log("Nebenmissionen");
    await sideMissions();
    await page.keyboard.press("m"); await wait(80);
    assert((await page.locator("#ovBox .t-ok").count()) === 16, "Missionsübersicht zeigt nicht alle 16 Missionen als geschafft");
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
    for (const k of ["name", "fig", "col", "m1", "m2", "m3", "m4", "m5", "m6", "m7", "v", "top"]) assert(before[k] === after[k], `Feld ${k} nach Laden anders`);
    for (const k of ["inv", "cards", "f", "un", "d4", "d7"]) assert(JSON.stringify(before[k]) === JSON.stringify(after[k]), `Feld ${k} nach Laden anders`);
    assert(Math.abs(before.x - after.x) < 0.11 && Math.abs(before.z - after.z) < 0.11 && Math.abs(before.ry - after.ry) < 0.01, "Position/Blickrichtung nach Laden anders");
    log("Code gespeichert und geladen: Position, Blickrichtung, Rucksack, Karten, Missionen, Freigaben, Diagramme");
    await open();
    await page.click("#bLoad");
    await page.fill("#inCode", code.replace(/.(?=-....$)/, (c) => (c === "A" ? "B" : "A")));
    await page.click("#bLoadGo");
    assert((await page.textContent("#loadErr")).length > 5, "Veränderter Code wird nicht erkannt");
    log("Veränderter Code wird abgelehnt");
    await loadCode(savedCodes.zweiFetzen);
    assert(await ev(() => S.f.k1 && S.f.k2 && !S.f.k3 && CHESTS.d1.obj.lid.rotation.x < -1 && CHESTS.d3.obj.lid.rotation.x === 0), "Kistenzustand nach Laden falsch");
    assert((await page.textContent("#taskTxt")).includes("2/3"), "Aufgabentext nach Laden falsch");
    log("Code während der Kistensuche geladen");
    await loadCode(savedCodes.m2Start);
    await teleport(0, -11.5);
    await use("Snackautomat reparieren");
    assert((await activeDot()).includes("Startzustand"), "Mission 2 setzt nicht beim gespeicherten Schritt fort");
    log("Code mitten in Mission 2 geladen: weiter bei Schritt 4");
    await loadCode(savedCodes.gipfel);
    assert(await ev(() => S.top === 1 && Math.abs(player.position.y - TOPY) < .3), "Code vom Gipfel lädt nicht auf dem Gipfel");
    log("Code vom Gipfel geladen");

    console.log("Alte Fortschrittscodes (Prototyp)");
    for (const [name, c] of Object.entries(OLD)) {
      await loadCode(c);
      assert(await page.isVisible("#hud"), `Alter Code ${name} lädt nicht: ` + (await page.textContent("#loadErr")));
      const st = await ev(() => ({ name: S.name, m2: S.m2, top: S.top, tx: TILDA.x, task: document.getElementById("taskTxt").textContent }));
      assert(st.name === "Testkind Alt" && st.m2 === 0 && st.top === 0, `Alter Code ${name}: Stand falsch`);
      const dorf = await ev(() => MDEF[2].tilda.x);
      assert((st.tx === dorf) === (name === "m1_fertig_m2_frei"), `Alter Code ${name}: Tilda steht am falschen Ort`);
      if (name.startsWith("m1_fertig")) assert(!st.task.includes("Kiste"), `Alter Code ${name}: Werkzeug fehlt`);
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
