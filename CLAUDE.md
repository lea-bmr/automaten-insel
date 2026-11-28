# Gestrandet auf der Automaten-Insel

Lernspiel für Informatik Klasse 6 (Realschule NRW): Automaten aus der Lebenswelt verstehen und als Zustandsdiagramm darstellen. 3D-Insel mit Three.js r149, eine einzige HTML-Datei, läuft offline.

## Bauen und testen

```bash
node build.js                 # baut index.html aus src/ (keine Abhängigkeiten nötig)
node tests/durchspielen.js    # spielt Mission 1 + 2 im Headless-Browser komplett durch
```

- **Nach jeder Änderung `node build.js` ausführen und `index.html` mit einchecken.** GitHub Pages liefert `index.html` direkt aus dem Hauptordner von `main` aus.
- Der Test braucht Playwright mit Chromium (`require('playwright')`). In der Claude-Code-Cloud ist beides vorinstalliert; nicht neu installieren.
- Der Test prüft: Laufen, Interaktionen, alle Missionsschritte inkl. Fehlerrückmeldungen, Wissenskarten mit Prüffrage, Schranke/Freigabe, keine Konsolenfehler, Fortschrittscode speichern/laden (auch mitten in einer Mission), veränderte Codes werden abgelehnt, **alte Codes aus `tests/alte-codes.json` laden weiterhin**.
- Headless rendert ohne Grafikkarte nur ca. 5 Bilder/s. Der Test dauert deshalb einige Minuten. Laufen wird mit `walkUntil` zeitunabhängig geprüft.
- Bildschirmfotos zum Anschauen: `SCREENSHOTS=ordner node tests/durchspielen.js`
- Neue Missionen bekommen eine eigene Funktion im Test (wie `mission1()`, `mission2()`).

## Aufbau

```
src/index.template.html   HTML-Gerüst (Startmenü, HUD, Dialog, Overlay)
src/styles.css            gesamte Optik
src/vendor/three.r149.min.js
src/js/                   Spielcode, wird in alphabetischer Reihenfolge zu EINEM <script> zusammengefügt
  01-daten.js             Figuren, Missionen, PW-Hashes, Gegenstände, Wissenskarten
  02-fortschritt.js       Spielstand, Fortschrittscode, Passwort-Hash
  03-welt.js              Insel, Gebäude, Kisten, Snackautomat …
  04-figuren.js           Spielfigur, Tilda, Marker
  05-steuerung.js         Tastatur, Kollision, Schranke
  06-story.js             Interaktionen (INTER), Tilda-Dialoge, Aufgabentext + gelbes Ausrufezeichen (currentTarget)
  07-grafik.js            SVGs: Tilda, Tür, Zustandsdiagramm (diagramSVG)
  08-oberflaeche.js       Overlays: Inventar, Handbuch, Missionen, Fortschritt, Lehrkraft, Wissenskarte
  09-mission-bausteine.js gemeinsamer Missionsrahmen (missionShell), Tipp-Knopf, Drag & Drop (setupDrag)
  10-mission1.js          Mission 1 – Die verrückte Tür
  11-mission2.js          Mission 2 – Der Snackautomat
  20-start.js             Startmenü, Spiel starten/laden
  99-loop.js              Spielschleife
build.js                  Build-Skript
tests/                    Durchspiel-Test und alte Fortschrittscodes
```

Alle Dateien teilen sich einen globalen Gültigkeitsbereich (klassisches Skript, `"use strict"`). Neue Missionen: neue Datei `1N-missionN.js`, Ablauf wie Mission 2 (Konfiguration `MNCFG`, `renderMN()`, Schritt in `S.mN`), Missions-ID in `PLAYABLE` (01-daten.js) eintragen, Interaktion in `INTER` und Aufgabe in `currentTarget()` (06-story.js) ergänzen.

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
- Avatar: 4 Figuren × 3 Farben, Name wird eingegeben. Nicht mehr Auswahl.
- Begleitfigur Tilda (Mechanikerin mit gelbem Helm) führt durch die Geschichte und gibt Tipps. Sie steht am Strand und geht ins Dorf, sobald der Weg dorthin frei ist (`placeTilda`).
- Gelbes Ausrufezeichen über dem nächsten Ziel, Aufgabentext oben links.
- Inventar (I), Mechaniker-Handbuch mit Wissenskarten (H), Missionsübersicht (M).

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

## Hauptmissionen

1. Die verrückte Tür (Strandhütte) – Zustand, Übergang, Startzustand. **FERTIG.**
2. Der Snackautomat (Dorf) – Eingabe & Ausgabe, ein Automat merkt sich etwas. **FERTIG.**
3. Das Leuchtturm-Licht – Zustandstabelle ausfüllen.
4. Die Zugbrücke (Wald) – aus einer Tabelle selbst ein Diagramm zeichnen.
5. Der Hafenkran – Fehler im Diagramm finden und reparieren.
6. Das Bunker-Codeschloss (Berg) – Diagramm lesen, richtige Eingabefolge finden, Endzustand.
7. Der Ballon-Start (Gipfel) – aus wenigen Bausteinen eigenen Automaten entwerfen; Abschluss: Automat oder KI? (Automat folgt nur Regeln).

## Wissenskarten (Reihenfolge)

Zustand, Übergang, Startzustand, Eingabe & Ausgabe, Ein Automat merkt sich etwas, Zustandstabelle, Diagramm zeichnen, Fehler finden, Endzustand, Automat oder KI?

Zusätzlich gilt: **Bei einer unpassenden Eingabe bleibt der Automat in seinem Zustand.** (In Mission 2 auf der Karte „Ein Automat merkt sich etwas“.)

Schlüssel in `CARDS`/`CARD_ORDER`: `zustand`, `uebergang`, `start`, `eingabe`, `merken`. Noch nicht gebaute Karten stehen als Platzhalter-Text in `CARD_ORDER`; beim Einbau durch einen neuen Schlüssel ersetzen. Schlüssel nie umbenennen (sie stehen in Fortschrittscodes).

## Nebenmissionen (9 Stück, je 3 als Paket freischaltbar)

- Paket 1 leicht (nach Mission 2): Der Wasserspender, Die Taschenlampe, Der Ventilator
- Paket 2 mittel (nach Mission 4): Die Waschmaschine, Der Fahrstuhl, Die Spieluhr
- Paket 3 schwer (nach Mission 6): Das Fahrradschloss, Der Rätsel-Tresor, Dein eigener Automat
- Sie liegen als Truhen auf der Insel verteilt und sind optional. (Noch nicht gebaut.)

## Freigabe durch die Lehrkraft

- Jede Hauptmission ab 2 und jedes Nebenmissions-Paket wird nur über ein Lehrkraft-Passwort freigegeben (Knopf „Lehrkraft“). Im Spiel gibt es keine Codewörter.
- Die Passwörter sind als Hashes im Code hinterlegt (Objekt `PW` in 01-daten.js, Funktion `hsh` in 02-fortschritt.js). **Diese Hashes und die Hash-Funktion NICHT ändern.**
- **Klartext-Passwörter niemals ins Repository schreiben – das Repository ist öffentlich.** Auch nicht in Tests, Kommentare oder Commit-Nachrichten. Tests setzen Freigaben direkt (`S.un.push("m2")`).

## Fortschrittscode

- Jederzeit kopierbar über „Fortschritt“. Speichert genaue Position, Blickrichtung, Inventar, Wissenskarten, erledigte Missionen, aktuellen Schritt innerhalb einer Mission und Freigaben.
- Mit dem Spielernamen verknüpft, mit Prüfsumme (`chk`) gegen Veränderung geschützt. Format: `INSEL-<base64url(JSON)>-<Prüfsumme>`.
- **Codes aus älteren Versionen müssen nach jedem Update weiter funktionieren. Neue Felder nur ergänzen, nie umbenennen oder entfernen.** Geladen wird mit `Object.assign(newState(...), alterStand)`, fehlende Felder bekommen so ihren Standardwert.
- Felder: `v` (1 = Prototyp, 2 = ab Mission 2), `name`, `fig`, `col`, `x`, `z`, `ry`, `inv`, `cards`, `f` (Merker: `intro`, `chest`, `m1done`, `m2seen`, `k1`–`k3`, `m2done`), `un` (Freigaben), `m1`, `m2` (Schritt der Mission; 5 = fertig).
- `tests/alte-codes.json` enthält echte Codes aus dem Prototyp. Nie löschen; bei neuen Versionen gern Codes dazulegen.

## Mission 2 „Der Snackautomat“ (umgesetzt)

- Freigabe: Brücke ins Dorf öffnet sich erst, wenn Mission 1 geschafft und Mission 2 freigegeben ist.
- Entdecken: Der Automat nimmt Münzen, gibt aber nichts aus oder gibt zufällig Snacks aus.
- Suchen: Drei Fetzen der Bedienungsanleitung liegen in grünen Kisten im Dorf. Erst mit allen drei startet die Reparatur.
- Schritt 1: Anleitungsfetzen per Drag & Drop in die richtige Reihenfolge bringen.
- Schritt 2: Münze einwerfen, Taste drücken, Snack, Wechselgeld per Drag & Drop in EINGABE und AUSGABE sortieren. Wissenskarte „Eingabe & Ausgabe“.
- Schritt 3: Diagramm mit den Zuständen WARTET und GELD DRIN vervollständigen: Pfeil WARTET → GELD DRIN (Eingabe: Münze einwerfen), Pfeil GELD DRIN → WARTET (Eingabe: Taste drücken, Ausgabe: Snack). Entdecken lassen, dass „Taste drücken“ im Zustand WARTET nichts bewirkt. Wissenskarte „Ein Automat merkt sich etwas“.
- Schritt 4: Startzustand setzen.
- Schritt 5: Testen mit Diagramm und animiertem Automaten nebeneinander.
- Danach: Tilda-Dialog, Hinweis Papier-Handbuch, Aufgabe für Mission 3 („Frag deine Lehrkraft nach der Freigabe“).

## Arbeitsweise

- Keine Inhalte erfinden, die den Vorgaben widersprechen. Wenn etwas unklar ist, nachfragen.
- Pro Sitzung eine Mission. Erst Plan, dann umsetzen.
- Nach jeder Sitzung kurz zusammenfassen, was neu ist und was die Lehrkraft testen soll.
