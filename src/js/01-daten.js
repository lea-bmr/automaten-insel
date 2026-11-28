"use strict";
THREE.ColorManagement.legacyMode=false;
/* =========================================================
   DATEN
   ========================================================= */
const FIGS=[{n:"Kapitän"},{n:"Forscherin"},{n:"Taucher"},{n:"Technikerin"}];
const COLS=[{a:0xff7a1a,b:0x14b8a6,css:"#ff7a1a"},{a:0x8b5cf6,b:0xfacc15,css:"#8b5cf6"},{a:0x22c55e,b:0xf472b6,css:"#22c55e"}];
const MAIN=[
 {id:"m1",t:"Die verrückte Tür",o:"Strandhütte"},
 {id:"m2",t:"Der Snackautomat",o:"Dorf"},
 {id:"m3",t:"Das Leuchtturm-Licht",o:"Leuchtturm"},
 {id:"m4",t:"Die Zugbrücke",o:"Wald"},
 {id:"m5",t:"Der Hafenkran",o:"Hafen"},
 {id:"m6",t:"Das Bunker-Codeschloss",o:"Berg"},
 {id:"m7",t:"Der Ballon-Start",o:"Gipfel"}];
const SIDE=[
 {pk:"s1",lvl:"leicht",list:["Der Wasserspender","Die Taschenlampe","Der Ventilator"]},
 {pk:"s2",lvl:"mittel",list:["Die Waschmaschine","Der Fahrstuhl","Die Spieluhr"]},
 {pk:"s3",lvl:"schwer",list:["Das Fahrradschloss","Der Rätsel-Tresor","Dein eigener Automat"]}];
const PW={"64cxe1":"m2","94755w":"m3","1cxq8y8":"m4","psiw7h":"m5","1te27wy":"m6","yl8o8y":"m7","19yg40m":"s1","18dw12d":"s2","19tnb5e":"s3"};
const ITEMS={
 book:{ic:"📒",n:"Mechaniker-Handbuch",d:"Hier sammelst du alle Wissenskarten."},
 wrench:{ic:"🔧",n:"Schraubenschlüssel",d:"Damit kannst du Automaten reparieren."},
 plan1:{ic:"📜",n:"Türplan",d:"Der reparierte Bauplan der Strandtür."},
 fetzen1:{ic:"🧾",n:"Anleitungsfetzen 1",d:"Ein Stück der Bedienungsanleitung vom Snackautomaten."},
 fetzen2:{ic:"🧾",n:"Anleitungsfetzen 2",d:"Ein Stück der Bedienungsanleitung vom Snackautomaten."},
 fetzen3:{ic:"🧾",n:"Anleitungsfetzen 3",d:"Ein Stück der Bedienungsanleitung vom Snackautomaten."},
 plan2:{ic:"📜",n:"Snackautomat-Plan",d:"Der reparierte Bauplan des Snackautomaten."},
 schaltplan:{ic:"📋",n:"Schaltplan",d:"Der Schaltplan des Leuchtturm-Lichts."},
 gluehbirne:{ic:"💡",n:"Glühbirne",d:"Eine neue Glühbirne für den Leuchtturm."},
 plan3:{ic:"📜",n:"Leuchtturm-Plan",d:"Die reparierte Zustandstabelle des Leuchtturms."},
 tabelle4:{ic:"📄",n:"Zugbrücken-Tabelle",d:"Die Zustandstabelle der Zugbrücke."},
 zahnrad:{ic:"⚙️",n:"Zahnrad",d:"Ein Ersatz-Zahnrad für die Zugbrücke."},
 plan4:{ic:"📜",n:"Zugbrücken-Plan",d:"Dein selbst gezeichnetes Diagramm der Zugbrücke."},
 anleitung5:{ic:"📘",n:"Kran-Anleitung",d:"So soll der Hafenkran arbeiten."},
 schraube:{ic:"🔩",n:"Schraube",d:"Eine große Schraube für den Kran."},
 plan5:{ic:"📜",n:"Kran-Plan",d:"Der verbesserte Bauplan des Hafenkrans."},
 plan6a:{ic:"🗺️",n:"Schlossplan, linke Hälfte",d:"Ein Teil des Diagramms vom Codeschloss."},
 plan6b:{ic:"🗺️",n:"Schlossplan, rechte Hälfte",d:"Ein Teil des Diagramms vom Codeschloss."},
 plan6:{ic:"📜",n:"Codeschloss-Plan",d:"Das Diagramm des Bunker-Codeschlosses."},
 bausteine:{ic:"🧩",n:"Bausteine",d:"Bausteine für deinen eigenen Ballon-Automaten."},
 plan7:{ic:"📜",n:"Ballon-Plan",d:"Dein selbst entworfener Ballon-Automat."}};
// Missionen, die schon spielbar sind (alle anderen zeigen „kommt bald“)
const PLAYABLE=["m1","m2","m3","m4","m5","m6","m7"];
const CARDS={
 zustand:{t:"Zustand",x:"Ein <b>Zustand</b> beschreibt, wie ein Automat <b>gerade</b> ist. Die Tür ist entweder <b>ZU</b> oder <b>OFFEN</b>. Sie kann nicht beides gleichzeitig sein.",b:"Im Diagramm zeichnet man jeden Zustand als <b>Kreis</b>.",
   q:"Welche Antwort ist ein Zustand der Tür?",o:["OFFEN","Knopf drücken","die Hütte"],c:0,h:"Ein Zustand sagt, wie die Tür gerade IST – nicht, was jemand tut."},
 uebergang:{t:"Übergang",x:"Ein <b>Übergang</b> ist der Wechsel von einem Zustand in einen anderen. Er wird durch eine <b>Eingabe</b> ausgelöst, zum Beispiel <i>Knopf drücken</i>.",b:"Im Diagramm zeichnet man einen Übergang als <b>Pfeil</b>. Am Pfeil steht die Eingabe.",
   q:"Was löst bei der Tür einen Übergang aus?",o:["der Kreis ZU","Knopf drücken","die Farbe der Tür"],c:1,h:"Was musstest du tun, damit sich die Tür bewegt?"},
 start:{t:"Startzustand",x:"Der <b>Startzustand</b> ist der Zustand, in dem ein Automat <b>beginnt</b> – bevor irgendjemand etwas macht.",b:"Im Diagramm zeigt ein kleiner Pfeil <b>ohne Anfang</b> auf den Startzustand.",
   q:"Woran erkennst du den Startzustand im Diagramm?",o:["am größten Kreis","an einem Pfeil, der aus dem Nichts kommt","an der roten Farbe"],c:1,h:"Schau dir das Diagramm noch einmal an: Welcher Pfeil ist besonders?"},
 eingabe:{t:"Eingabe & Ausgabe",x:"Eine <b>Eingabe</b> ist das, was man in den Automaten <b>hineingibt</b> oder an ihm macht: zum Beispiel <i>Münze einwerfen</i> oder <i>Taste drücken</i>. Eine <b>Ausgabe</b> ist das, was aus dem Automaten <b>herauskommt</b>: zum Beispiel ein <i>Snack</i> oder <i>Wechselgeld</i>.",b:"Im Diagramm steht die Eingabe am <b>Pfeil</b>. Gibt der Automat dabei etwas aus, steht die Ausgabe darunter.",
   q:"Was ist beim Snackautomaten eine Ausgabe?",o:["Münze einwerfen","der Snack","Taste drücken"],c:1,h:"Eine Ausgabe kommt aus dem Automaten heraus."},
 merken:{t:"Ein Automat merkt sich etwas",x:"Ein Automat <b>merkt sich</b> etwas durch seinen <b>Zustand</b>. Im Zustand <b>GELD DRIN</b> „weiß“ der Snackautomat, dass schon eine Münze eingeworfen wurde. Nur dann gibt er beim Drücken der Taste einen Snack aus.",b:"Bei einer <b>unpassenden Eingabe</b> bleibt der Automat in seinem Zustand. Drückst du im Zustand WARTET die Taste, passiert nichts.",
   q:"Im Automaten ist kein Geld. Du drückst die Taste. Was passiert?",o:["Es kommt ein Snack heraus.","Nichts. Der Automat bleibt im Zustand WARTET.","Der Automat geht in den Zustand GELD DRIN."],c:1,h:"Schau ins Diagramm: Gibt es bei WARTET einen Pfeil mit „Taste drücken“?"}};
 CARDS.tabelle={t:"Zustandstabelle",x:"Eine <b>Zustandstabelle</b> zeigt die Regeln eines Automaten als Tabelle. In jeder Zeile steht: <b>Zustand vorher</b>, <b>Eingabe</b> und <b>Zustand nachher</b>.",b:"Tabelle und Diagramm zeigen dieselben Regeln – nur anders aufgeschrieben.",
   q:"Was steht in einer Zeile der Zustandstabelle?",o:["Zustand vorher, Eingabe, Zustand nachher","Name, Farbe und Größe des Automaten","nur die Eingaben"],c:0,h:"Denk an einen Pfeil im Diagramm: Wo beginnt er, was steht dran, wo endet er?"};
CARDS.diagramm={t:"Diagramm zeichnen",x:"So wird aus einer Tabelle ein Diagramm: <b>1.</b> Für jeden Zustand einen Kreis zeichnen. <b>2.</b> Für jede Zeile einen Pfeil von „vorher“ nach „nachher“ ziehen. <b>3.</b> Die Eingabe an den Pfeil schreiben.",b:"Zum Schluss markierst du den Startzustand mit einem kleinen Pfeil.",
   q:"Eine Tabelle hat 4 Zeilen, in denen sich der Zustand ändert. Wie viele Pfeile hat das Diagramm?",o:["2","4","8"],c:1,h:"Aus jeder Zeile wird ein Pfeil."};
CARDS.fehler={t:"Fehler finden",x:"Um Fehler in einem Diagramm zu finden, vergleichst du es Schritt für Schritt mit der Anleitung: Stimmt der <b>Startzustand</b>? Zeigt jeder <b>Pfeil</b> in die richtige Richtung? Steht die richtige <b>Eingabe</b> dran?",b:"Tipp: Spiel den Automaten im Kopf durch – Eingabe für Eingabe.",
   q:"Laut Anleitung führt „Hoch“ von UNTEN nach OBEN. Im Diagramm zeigt der Pfeil von OBEN nach UNTEN. Was ist falsch?",o:["die Richtung des Pfeils","der Name des Zustands","die Farbe des Kreises"],c:0,h:"Wo beginnt der Pfeil und wo endet er?"};
CARDS.endzustand={t:"Endzustand",x:"Ein <b>Endzustand</b> ist ein Zustand, in dem der Automat sein <b>Ziel erreicht</b> hat. Beim Codeschloss ist das OFFEN.",b:"Im Diagramm zeichnet man den Endzustand mit einem <b>doppelten Kreis</b>.",
   q:"Woran erkennst du den Endzustand im Diagramm?",o:["am Startpfeil","am doppelten Kreis","am kleinsten Kreis"],c:1,h:"Schau dir den Kreis OFFEN genau an."};
CARDS.ki={t:"Automat oder KI?",x:"Ein <b>Automat</b> folgt nur seinen festen <b>Regeln</b> – genau wie in deinem Bauplan. Er denkt nicht nach und lernt nichts dazu. Eine <b>KI</b> (künstliche Intelligenz) wurde mit sehr vielen Beispielen trainiert. Sie kann auch auf Neues reagieren, macht dabei aber manchmal Fehler.",b:"Bei einem Automaten weißt du immer genau, was passiert: <b>gleicher Zustand + gleiche Eingabe = gleiches Ergebnis</b>.",
   q:"Dein Ballon ist AM BODEN und du drückst „Brenner an“. Was passiert?",o:["Jedes Mal etwas anderes.","Immer das Gleiche – genau wie im Bauplan.","Der Ballon überlegt, was er möchte."],c:1,h:"Ein Automat folgt nur seinen Regeln."};
const CARD_ORDER=["zustand","uebergang","start","eingabe","merken","tabelle","diagramm","fehler","endzustand","ki"];
