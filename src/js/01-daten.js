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
 plan2:{ic:"📜",n:"Snackautomat-Plan",d:"Der reparierte Bauplan des Snackautomaten."}};
// Missionen, die schon spielbar sind (alle anderen zeigen „kommt bald“)
const PLAYABLE=["m1","m2"];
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
const CARD_ORDER=["zustand","uebergang","start","eingabe","merken","Zustandstabelle","Diagramm zeichnen","Fehler finden","Endzustand","Automat oder KI?"];
