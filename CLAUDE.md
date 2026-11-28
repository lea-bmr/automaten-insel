# Gestrandet auf der Automaten-Insel

Lernspiel für Informatik Klasse 6 (Realschule NRW): Automaten aus der Lebenswelt verstehen und als Zustandsdiagramm darstellen. 3D-Insel mit Three.js r149, eine einzige HTML-Datei, läuft offline.

## Bauen und testen

```bash
node build.js                 # baut index.html aus src/ (keine Abhängigkeiten nötig)
node tests/durchspielen.js    # spielt alle 7 Haupt- und 9 Nebenmissionen im Headless-Browser durch (ca. 12 Min.)
NUR_NEBEN=1 node tests/durchspielen.js   # nur die Nebenmissionen (ca. 3 Min.)
```

- **Nach jeder Änderung `node build.js` ausführen und `index.html` mit einchecken.** GitHub Pages liefert `index.html` direkt aus dem Hauptordner von `main` aus.
- Der Test braucht Playwright mit Chromium (`require('playwright')`). In der Claude-Code-Cloud ist beides vorinstalliert; nicht neu installieren.
- Der Test prüft: Laufen, Aufheben per Mausklick, Tore/Zonen, Aufzug, alle Missionsschritte inkl. Fehlerrückmeldungen, Wissenskarten mit Prüffrage, Schranke/Freigabe, keine Konsolenfehler, Fortschrittscode speichern/laden (auch mitten in einer Mission), veränderte Codes werden abgelehnt, **alte Codes aus `tests/alte-codes.json` laden weiterhin**.
- Headless rendert ohne Grafikkarte nur ca. 5 Bilder/s. Der volle Test dauert deshalb ca. 12 Minuten (im Hintergrund starten). Laufen wird mit `walkUntil` zeitunabhängig geprüft; `teleport` setzt Figur und Kamera direkt.
- Bildschirmfotos zum Anschauen: `SCREENSHOTS=ordner node tests/durchspielen.js`
- Jede Hauptmission hat eine eigene Funktion im Test (`mission1()` … `mission7()`), die Nebenmissionen stehen in `sideMissions()`.

## Aufbau

```
src/index.template.html   HTML-Gerüst (Startmenü, HUD, Dialog, Overlay)
src/styles.css            gesamte Optik
src/vendor/three.r149.min.js
src/js/                   Spielcode, wird in alphabetischer Reihenfolge zu EINEM <script> zusammengefügt
  01-daten.js             Figuren, Missionen, PW-Hashes, Gegenstände (ITEMS), Wissenskarten (CARDS)
  02-fortschritt.js       Spielstand (newState), Fortschrittscode, Passwort-Hash
  03-welt.js              Insel und alle Zonen: Strand, Dorf, Leuchtturm, Wald mit Kanal/Zugbrücke, Hafen mit Kran,
                          Berg mit Bunker, Gipfel mit Ballon; Zäune mit Toren (GATES); Kisten (makeChest, MCHESTS)
  04-figuren.js           Spielfigur (mit Rucksack), Tilda, placeTilda
  05-aufheben.js          Kisten-Register (CHESTS), schwebende Gegenstände, Klick in die Welt, Flug in den Rucksack
  05-steuerung.js         Tastatur, Zonen (zoneOf/zoneOpen/missionOpen), Kollision, Gipfel
  06-story.js             Missionsdaten (MDEF), Interaktionen (INTER), Tilda-Dialoge, Aufzug, Aufgabentext + Ausrufezeichen
  07-grafik.js            SVGs: Tilda, Tür, Diagramm für 2 Zustände (diagramSVG, M1/M2), allgemeines Diagramm (diagram2), step2
  08-oberflaeche.js       Overlays: Rucksack, Handbuch, Missionen, Fortschritt, Lehrkraft, Wissenskarte
  09-mission-bausteine.js Missionsrahmen (missionShell), Tipp-Knopf, Drag & Drop, Fragen (qHtml/bindQ),
                          Ausprobieren (openTry), Abschluss (finishMission), Diagramm-Editor (makeEditor)
  10-mission1.js … 16-mission7.js   eine Datei pro Hauptmission
  17-neben.js             Nebenmissionen: Truhen (TRUHEN), Freigabe (sideOpen), Ablauf (startSide/finishSide), Bausteine
                          sideTry, gapTask (Lücken füllen), tableTask, orderTask, testTask, checkDesign, Missionsübersicht
  18a-neben-leicht.js, 18b-neben-mittel.js, 18c-neben-schwer.js   je ein Paket mit 3 Nebenmissionen (SCFG[n], SRENDER[n])
  20-start.js             Startmenü, Spiel starten/laden
  99-loop.js              Spielschleife: Laufen, Kamera, Animationen der Automaten, Tore
build.js                  Build-Skript
tests/                    Durchspiel-Test und alte Fortschrittscodes
```

Alle Dateien teilen sich einen globalen Gültigkeitsbereich (klassisches Skript, `"use strict"`).

So ist eine Mission ab 3 aufgebaut: `MCFG[n]` (Titel, Schritte, je 3 Tipps), `TRY[n]` (kaputter Automat zum Ausprobieren), `RENDER[n]` (zeichnet den aktuellen Schritt `S.mN`), `openMissionN()`. Ort, Texte und Tilda-Standort stehen in `MDEF[n]` (06-story.js), die Kisten mit Teilen in `CHESTS` (05-aufheben.js). Mit `finishMission(n, plan, zeilen)` endet eine Mission.

Ablauf in der Welt (für jede Mission gleich): Zone wird frei (vorige Mission geschafft + Freigabe) → Tilda geht dorthin → Automat ausprobieren (`mNseen`) → Kisten öffnen (E oder anklicken) → Gegenstände anklicken (fliegen in den Rucksack) → reparieren. Aufgabentext und gelbes Ausrufezeichen folgen automatisch aus `currentTarget()`.

## Zielgruppe und Rahmen

- Informatik Klasse 6, Realschule NRW, 1 Stunde (45 Min.) pro Woche.
- KLP Informatik 5/6: Funktionsweise von Automaten aus der Lebenswelt erklären; Abläufe in Automaten grafisch darstellen. **Keine formale Automatentheorie.**
- Einfache, kurze Sätze, freundlicher Ton, Du-Form.
- Geräte: Schul-PCs mit Maus und Tastatur, Chrome oder Edge, recht leistungsfähig.
- Verteilung als Datei und über GitHub Pages.
- Optik: bunter Comic-Look ähnlich Fortnite, aber **keine Fortnite-Figuren, -Logos oder -Namen**.

## Spielwelt und Steuerung (so beibehalten)

- Insel mit Zonen: Strand → Dorf → Wald → Hafen → Berg mit Bunker → Gipfel mit Heißluftballon (Finale). Jeder reparierte Automat öffnet den Weg zur nächsten Zone.
- Laufen mit Pfeiltasten (WASD auch), E = benutzen, Missionen werden mit der Maus gelöst.
- Avatar: 4 Figuren × 3 Farben, ein **Fantasiename** wird eingegeben (Hinweis im Startmenü: keine echten Namen). Nicht mehr Auswahl.
- Begleitfigur Tilda (Mechanikerin mit gelbem Helm) führt durch die Geschichte und gibt Tipps. Sie steht am Strand und geht ins Dorf, sobald der Weg dorthin frei ist (`placeTilda`).
- Gelbes Ausrufezeichen über dem nächsten Ziel, Aufgabentext oben links.
- Rucksack/Inventar (I), Mechaniker-Handbuch mit Wissenskarten (H), Missionsübersicht (M).
- Gegenstände hebt man selbst auf: Kiste öffnen (E oder anklicken), dann den schwebenden Gegenstand mit der Maus anklicken – er fliegt in den Rucksack.
- Kamera schräg hinter der Figur (nicht zu sehr von oben). Figuren im detaillierten Comic-Look, Spielfigur mit Rucksack.
- Zonen sind durch Zäune mit rot-weißen Toren getrennt; der Hafen ist nur über die Zugbrücke erreichbar, der Gipfel nur mit dem Aufzug im Bunker.

## Aufbau jeder Mission

1. **Entdecken:** kaputten Automaten in der Welt ausprobieren.
2. **Suchen:** Teile wie Anleitungsfetzen oder Baupläne liegen in Kisten auf der Insel und kommen ins Inventar; erst dann ist die Reparatur möglich.
3. **Verstehen:** neue Wissenskarte mit Prüffrage (Multiple Choice); erst nach richtiger Antwort kommt sie ins Handbuch.
4. **Reparieren** per Maus mit wechselnden Aufgabentypen: Drag & Drop sortieren, Anleitung in Reihenfolge bringen, Tabelle ausfüllen, Diagramm zeichnen (Kreise setzen, Pfeile ziehen, beschriften), Lücken im Diagramm füllen, Fehler finden.
5. **Testen:** Automat läuft in der Welt.

- Begleitung nimmt ab: Mission 1–2 eng geführt, 3–4 mittel, 5–7 selbstständig.
- Tipp-Knopf mit 3 Stufen pro Schritt; die App löst nie selbst, sondern gibt Rückmeldung, ohne die Lösung zu verraten.
- Am Ende jeder Mission: Hinweis, die passende Seite im Papier-Handbuch auszufüllen.
- Gleiche Optik und gleiche Bedienelemente in allen Missionen (`missionShell`, `setupDrag`, `diagramSVG`, `showCard`).

## Hauptmissionen (alle umgesetzt)

1. Die verrückte Tür (Strandhütte) – Zustand, Übergang, Startzustand.
2. Der Snackautomat (Dorf) – Eingabe & Ausgabe, ein Automat merkt sich etwas.
3. Das Leuchtturm-Licht – Zustandstabelle ausfüllen. Zustände AUS/AN/BLINKT, Eingaben „Taste drücken“ und „Notfall-Knopf“ (BLINKT + Notfall = bleibt). Schritte: Schaltplan lesen (2 Fragen) → Karte → Tabelle ausfüllen → Startzustand → Testen mit Leuchtturm und Tabelle.
4. Die Zugbrücke (Wald) – aus einer Tabelle selbst ein Diagramm zeichnen (Editor). Zustände UNTEN/OBEN/GESPERRT (+ Ablenker SCHIFF), 4 Zeilen. Schritte: Tabelle lesen → Diagramm zeichnen → Karte → Testen.
5. Der Hafenkran – Fehler im Diagramm finden und reparieren. 3 Fehler: Pfeilrichtung, Beschriftung, Startzustand. Schritte: Anleitung lesen → Fehler finden → Karte → Testen.
6. Das Bunker-Codeschloss (Berg) – Diagramm lesen, Eingabefolge finden (● ▲ ▲ ■), Endzustand OFFEN (Doppelkreis) markieren.
7. Der Ballon-Start (Gipfel) – aus Bausteinen (AM BODEN, HEIZT, FLIEGT; Brenner an/aus, Seil lösen) eigenen Automaten entwerfen; geprüft werden Regeln, nicht eine feste Lösung (`check7`). Abschluss: Automat oder KI? sortieren + Karte, dann Finale.

## Wissenskarten (Reihenfolge)

Zustand, Übergang, Startzustand, Eingabe & Ausgabe, Ein Automat merkt sich etwas, Zustandstabelle, Diagramm zeichnen, Fehler finden, Endzustand, Automat oder KI?

Zusätzlich gilt: **Bei einer unpassenden Eingabe bleibt der Automat in seinem Zustand.** (In Mission 2 auf der Karte „Ein Automat merkt sich etwas“.)

Schlüssel in `CARDS`/`CARD_ORDER`: `zustand`, `uebergang`, `start`, `eingabe`, `merken`, `tabelle`, `diagramm`, `fehler`, `endzustand`, `ki`. Schlüssel nie umbenennen (sie stehen in Fortschrittscodes).

## Nebenmissionen (9 Stück, je 3 als Paket freischaltbar – alle umgesetzt)

- Paket 1 leicht (nach Mission 2), eng begleitet: Der Wasserspender (Dorf; Eingabe/Ausgabe sortieren, Lücken füllen), Die Taschenlampe (Strand; Pfeile zu vorgegebenen Kreisen zeichnen, Startzustand), Der Ventilator (Dorf; Lücken füllen, „bleibt im Zustand“)
- Paket 2 mittel (nach Mission 4): Die Waschmaschine (Leuchtturm; Zustandstabelle mit zwei „bleibt“-Zeilen), Der Fahrstuhl (Wald; Diagramm aus Tabelle zeichnen, Ablenker TÜR), Die Spieluhr (Leuchtturm; Eingaben in Reihenfolge bringen)
- Paket 3 schwer (nach Mission 6), selbstständig: Das Fahrradschloss (Hafen; Diagramm mit Start- und Endzustand selbst zeichnen, Code 4-7-2), Der Rätsel-Tresor (Berg; 4 Fehler finden), Dein eigener Automat (Hafen; eigene Zustände/Eingaben eintippen, zeichnen, testen)
- Goldene Truhen mit Symbol darüber: 🔒 gesperrt · ⭐ offen · ✅ geschafft. Offen, wenn das Paket freigegeben **und** die Hauptmission davor geschafft ist.
- Kürzer als Hauptmissionen: Ausprobieren in der Truhe, keine Teilesuche, keine neuen Wissenskarten, Schritt wird nicht gespeichert (nur `nNdone`). Optional und beliebig oft wiederholbar. Am Ende Stern ⭐ und Hinweis auf die Seite „Nebenmissionen“ im Papier-Handbuch.

## Freigabe durch die Lehrkraft

- Jede Hauptmission ab 2 und jedes Nebenmissions-Paket wird nur über ein Lehrkraft-Passwort freigegeben (Knopf „Lehrkraft“). Im Spiel gibt es keine Codewörter.
- Die Passwörter sind als Hashes im Code hinterlegt (Objekt `PW` in 01-daten.js, Funktion `hsh` in 02-fortschritt.js). **Diese Hashes und die Hash-Funktion NICHT ändern.**
- **Klartext-Passwörter niemals ins Repository schreiben – das Repository ist öffentlich.** Auch nicht in Tests, Kommentare oder Commit-Nachrichten. Tests setzen Freigaben direkt (`S.un.push("m2")`).

## Fortschrittscode

- Jederzeit kopierbar über „Fortschritt“. Speichert genaue Position, Blickrichtung, Inventar, Wissenskarten, erledigte Missionen, aktuellen Schritt innerhalb einer Mission und Freigaben.
- Mit dem Spielernamen verknüpft, mit Prüfsumme (`chk`) gegen Veränderung geschützt. Format: `INSEL-<base64url(JSON)>-<Prüfsumme>`.
- **Codes aus älteren Versionen müssen nach jedem Update weiter funktionieren. Neue Felder nur ergänzen, nie umbenennen oder entfernen.** Geladen wird mit `Object.assign(newState(...), alterStand)`, fehlende Felder bekommen so ihren Standardwert.
- Felder: `v` (1 = Prototyp, 2 = Mission 2, 3 = alle Missionen), `name`, `fig`, `col`, `x`, `z`, `ry`, `top` (1 = auf dem Gipfel), `inv` (Rucksack), `cards`, `f` (Merker: `intro`, `chest`, `k1`–`k3`, `kiste_<id>`, `g_<gegenstand>` = aufgehoben, `mNseen`, `mNdone`, `nNdone` = Nebenmission N geschafft), `un` (Freigaben), `m1`–`m7` (Schritt der Mission), `d4`, `d7` (selbst gezeichnete Diagramme).
- Alte Codes: Werkzeug/Fetzen, die schon im Rucksack sind, gelten als aufgehoben (`got()`).
- `tests/alte-codes.json` enthält echte Codes aus dem Prototyp. Nie löschen; bei neuen Versionen gern Codes dazulegen.

## Mission 2 „Der Snackautomat“ (Details)

- Entdecken: Der Automat nimmt Münzen, gibt aber nichts aus oder gibt zufällig Snacks aus.
- Suchen: Drei Fetzen der Bedienungsanleitung liegen in grünen Kisten im Dorf.
- Schritte: Fetzen ordnen → Eingabe/Ausgabe sortieren (Karte) → Diagramm WARTET/GELD DRIN vervollständigen + entdecken, dass „Taste drücken“ in WARTET nichts bewirkt (Karte) → Startzustand → Testen mit animiertem Automaten.

## Arbeitsweise

- Keine Inhalte erfinden, die den Vorgaben widersprechen. Wenn etwas unklar ist, nachfragen.
- Pro Sitzung eine Mission. Erst Plan, dann umsetzen.
- Nach jeder Sitzung kurz zusammenfassen, was neu ist und was die Lehrkraft testen soll.
