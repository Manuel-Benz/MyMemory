# MyMemory

Memory-Spiel für 2 Spieler im Unterricht. Komplett clientseitig, live auf
GitHub Pages (https://manuel-benz.github.io/MyMemory/). Nutzerdoku: `README.md`,
Stand und Backlog: `PLAN.md`.

**Eingebettet in MyPath** (seit 2026-12-07): MyPath öffnet MyMemory mit QR-Karte in einem Fenster in der Seite. Als fremde Seite hätte MyMemory darin nur einen abgetrennten Browser-Speicher, den Safari beim Neuladen verliert. Deshalb liegt der Speicher dann bei MyPath, pro Karte auf dem Server: `design/js/my-einbettung.js` (Kopie aus `~/MySuite`, `./sync.sh`, Kommentar am Dateianfang) lädt als erstes Skript und stellt in MyPath `window.mySpeicher` bereit (gleiche Aufrufe wie `localStorage`). Jeder Zugriff auf den Speicher läuft über `window.mySpeicher || localStorage` — nie direkt `localStorage`, sonst fehlt der Wert in MyPath. Ohne MyPath ändert sich nichts.

**Schrift** (seit 2026-12-08): CMU Bright aus `design/fonts/` über `--schrift`, auch in KaTeX-Formeln (Regeln in `design/css/my-tokens.css`, Kopie aus MySuite). Es gibt nur Roman und SemiBold: Gewichte bis 650 zeigen Roman, erst ab 651 SemiBold.

## Stack

Eine einzige `index.html`: React 18 + Babel standalone, Tailwind per CDN
(Konfiguration inline im `<head>`), KaTeX, qrcode-generator; JSZip wird erst beim
Export nachgeladen. CDN-Adressen immer mit fester Version (sonst Weiterleitung pro
Besuch); ausser Tailwind alles `defer`. Die App steht als `<script type="text/x-jsx"
id="app">`; der **Lader** am Ende des `<body>` führt den übersetzten Code aus dem
Cache Storage (`mymemory-code`, Schlüssel = Fingerabdruck von Quelltext, Babel-URL und
Optionen) aus und holt Babel nur bei geändertem Code (Preset nur `react`, `retainLines`,
ausgeführt mit `"use strict"`). Nicht in `localStorage`: dessen Quote teilen sich alle
Apps auf manuel-benz.github.io. Ist der Cache leer, lädt das `<head>`-Skript Babel per
Preload vor (`myLader`). Klassen, die erst beim Aufdecken auftauchen, stehen auf einem
versteckten `<div>` im `<body>`: das Tailwind-CDN baut sein CSS neu, sobald es einen
Klassennamen zum ersten Mal im DOM sieht (`safelist` hilft dagegen nicht).
**Kein Build-Schritt, kein Backend.** Daten im Browser
(`localStorage`) bzw. komprimiert im URL-Fragment (`#m=…`). Optional (Chrome/Edge am
Computer) liegen die Memories als `.txt` in einem verknüpften Ordner. Der Code dafür
— Namen (`plainName`: ohne Umlaute/Sonderzeichen, alte Dateien behalten ihren Namen
über `file`), Ort (Ordner + Titel ohne Gross/Klein), `readDir`/`mirrorDir`/`fromDisk`,
ZIP, Download, Link-Kodierung — kommt seit 2026-10-21 aus `design/js/my-ablage.js`,
Regeln in `design/ABLAGE.md` (beides aus `~/MySuite`, `sync.sh memory`, nie hier
ändern). Hier steht nur das Format dafür (`ablage = MyAblage.sammlung({ list:
'memories', items: 'pairs', … })`) und was React braucht: `mirrored`, `takeDisk`
(verwirft einen Lesestand, wenn sich der Store währenddessen geändert hat),
`enqueue` (`MyAblage.queue`). Was `mirrorDir` geschrieben hat, merkt sich das Modul je
Ordner (zählt in `fromDisk` wie `disk`, `ablage.forget` beim Trennen). Handle in IndexedDB
`mymemory`→`kv`→`dir`.
Ordner wählen wie MyVoci: Angebot unter der Liste, Knöpfe (wählen/freigeben/neu laden/trennen)
in den Einstellungen der Übersicht; der Picker startet in «Dokumente» (`startIn`).
**Erstellen wie MyVoci** (ABLAGE.md): `CreateBox` mit **einem Feld** für Text oder Datei (die Textarea nimmt den Drop) und Vorschau
(Titel aus `# Titel`, `null` = folgt dem Text; Ordner `into`; Paare mit `MathRenderer`;
bis zu drei Zeilen aus `strayOf`). Das `+` bei «Meine Memories» und an jedem Ordner
öffnet den Kasten (`create(dir)`), «von Hand» darin führt in den Editor. Alle neuen
Memories gehen über `addMemory` (fragt «ersetzen?», klappt den Ordner auf); die
Fenster-Ablage liest die Liste über `ownRef`; eine einzelne Datei (Fenster oder Ordner) geht über `dropFiles` in den Kasten (`takeFile`, Ref aus `CreateBox`). Ein Link `#m=` wird ein eigenes Memory
(`keepLink`, wie MyVoci): gleicher Ort im Hauptordner wird still ersetzt, ein
unverändertes Exemplar irgendwo nur geöffnet, dann `#local=`. Der Link trägt
`[Titel, Paare, Sprache]`, die Sprache hinten und nur wenn gesetzt. Sicherung in den
Einstellungen (`ablage.backupFile`/`restoreBackup`, `.json` auch aufs Fenster ziehbar).

## Befehle

```bash
python3 -m http.server 8765        # lokal ansehen: http://127.0.0.1:8765/
node tools/test-ordner.js          # Ordner-Weg headless (nach jedem sync.sh memory; braucht Playwright, PLAYWRIGHT=<Pfad>)
node tools/test-runde.js           # «Spiel fortsetzen» headless (nach Änderungen am Spiel; gleiche Voraussetzungen)
~/MySuite/sync.sh memory            # Design-Dateien neu nach design/ kopieren
```

Deploy = `git push` auf `main` (GitHub Pages).

## Konventionen

- Deutsch, Schweizer Schreibweise (`ss`), Kommentare erklären das «Warum».
- Oberfläche zweisprachig: jeder Text über `t()` aus `I18N` (beide Tabellen mit
  denselben Schlüsseln). Inhalte (Memories, Beispiele) werden nie übersetzt.
- Hash-Routen nur über `toHash`/`withLang`/`getRoute`; Sprache steht als `&l=` am Ende.
- `localStorage` nur über `readLocal`/`writeLocal` (dürfen scheitern).
- Dateiformat F:/A:/--- identisch mit MyTafelfussball.

## Design (My-Designsystem)

- Quelle ist **`~/MySuite`**; `design/` ist eine Kopie (`design/HERKUNFT.txt`) und
  wird **nie** hier geändert. Farbwert falsch → in MySuite ändern (css + DESIGN.md +
  referenz + Änderungsliste), prüfen, dann `./sync.sh` für alle Apps.
- Standard: Schema **Grand Budapest Hotel**, Akzent **Ton 3 Aubergine**
  (#4A2569 / #A17BBC), Listenform **kompakt**, Icon Elefant.
- `tailwind.config` kennt **nur** Token-Farben (`text-text-2`, `bg-akzent-weich`,
  `text-rot` …) — eine alte Klasse wie `text-red-600` erzeugt gar nichts.
- Komponenten (`.knopf-1/-2/-n`, `.symbol`, `.umschalter`, `.liste-zeile`,
  `.kachel`, `.karte-*`) stehen im `<style type="text/tailwindcss">` (sonst gewinnt
  Tailwinds Preflight über die Knopf-Flächen).
- Eigene Variablen heissen **nie** wie Tokens (`--akzent`, `--karte` …), sonst
  überschreiben sie das Schema still. Abgeleitete Flächen per
  `color-mix(…, var(--karte))`, damit sie Hell/Dunkel mitmachen.
- Schema/Ton (`mymemory_look`) und Hell/Dunkel/System (`mymemory_modus`) setzt ein
  Skript im `<head>` vor dem ersten Zeichnen als `data-schema`/`data-ton`/`data-modus`
  am `<html>`; die Einstellungen schreiben dieselben Schlüssel (`applyLook`/`applyModus`).
- Sichtprüfung headless: `prefers-color-scheme` per CDP ausdrücklich setzen, sonst
  erbt Chrome den Modus des Macs.

### Abweichungen

- **Keine Kopfleiste** (wie MyKahoot): Startseite mit Markenzug (Titel, rechts
  daneben der Elefant ohne Kachel als Maske in `currentColor`, `logo-elefant.svg` aus
  `tools/make-logo.py` — nach neuem Icon neu erzeugen), im Spiel die bisherige Kopfzeile (Übersicht · Titel · Einstellungen).
- **Einstellungen** (`<Settings />`, wie MyKahoot, Regel in MySuite DESIGN.md): ab
  1200 px (Spiel 1100 px, Spalte schmaler erst ab 1360 px) wandern Knopf + Kästchen an den rechten Fensterrand (12/14 px
  oben/rechts wie MyKahoot) und die
  Spalte wird schmaler (`COLUMN`/`SETTINGS_DOCK`), darunter klappt das Kästchen über den
  Inhalt. Nie schiebt es die Spalte nach unten.
- **Spielfeld** (`useBoardLayout`): Spaltenzahl und Breite rechnet ein Hook aus Fensterbreite
  und -höhe (alles ohne Scrollen, sonst ab Kachel < `MIN_TILE` scrollen). Das Feld darf
  breiter sein als `COLUMN.wide` (zentriert per `margin-left: calc(50% − w/2)`); `.board`
  ist flex-wrap, damit die angebrochene letzte Reihe mittig steht. Die Schriftmessung
  (`useSharedFontSize`) folgt der Kachelgrösse per ResizeObserver.
- **Rand oben** (wie Dschungel/Blut in MyKahoot): Hell = Pixel, Dunkel = Neuronen-Netz.
  `hintergrund/*.svg` aus `tools/make-hintergrund.py`, je Farbschicht eine Schablone (nur
  Alpha), eingefärbt mit Schema-Tokens (`--akzent`, `--rad-N`, `--spiel-3`) — macht jedes
  Schema mit. Das Skript schreibt Version `V` und Kachelmasse selbst in `index.html`
  (Marken «rand-daten»); Daten, Farbzuordnung, `modus()` und der einzige Ladeweg
  `bild()` stehen im Skript im `<head>` (`myRand`), das die Schablonen des aktuellen
  Modus gleich zu laden beginnt. Das Skript unter `<body>` malt sie eingefärbt **auf
  eine Canvas-Kachel**, die als Blob-URL Hintergrundbild wird (`repeat-x`, Breite W) —
  CSS verteilt sie, auch bei Scrollbalken. Neu gemalt wird nur, wenn sich Satz, Farben
  oder Pixeldichte ändern (MutationObserver am `<html>`, `matchMedia` für Hell/Dunkel und
  `resolution`). Fehlt eine
  Schablone oder Farbe, fehlt nur ihre Schicht. Die `.rand`-Regeln stehen in einem
  eigenen `<style>` ausserhalb von Tailwind; bei Druck und hohem Kontrast ist der Rand
  aus. Keine CSS-Masken mehr: die verrechneten bei jedem Neuzeichnen alle SVGs. Keine
  SVG-Filter in den Schablonen (Hof = radialer Verlauf): jeder Filter wird pro Element
  gerastert und bremst. Frei stehender Text auf dem Rand (auch Titel, Lade-/Fehlertext): `.frei`;
  Knöpfe darauf: `.auf-rand` (deckend, Hover als Schleier).
- **Klick aufs Memory teilt** (`showQr`): die Zeile öffnet `QrModal` (QR-Code über
  `.qr-breite` so gross, wie Fensterbreite und -höhe erlauben; Knöpfe Link kopieren /
  Spielen / Schliessen; jedes `Modal` mit `onClose` schliesst auch per Esc), ▶ (`PlayIcon`) in der Zeile startet direkt. Ein Link `#m=`
  führt weiterhin direkt ins Spiel.
- **Spiel fortsetzen** (seit 2026-12-08, `mymemory_runde`, `packRound`/`openRound`): Nach jedem
  fertigen Zug (Paar gefunden oder zwei Karten wieder verdeckt) merkt sich das Spiel seinen
  Stand, nie beim Öffnen, bei einer einzelnen Karte oder beim Fortsetzen: in MyPath geht jedes
  Schreiben an den Server. Genau ein Spiel, das neuere ersetzt das ältere. Wert:
  `{ v: 1, at, memory: { id, title, print }, players: 2, names, board, found, scores, turn, moves? }` —
  `id` wie die Route (`local=<id>`, `demo=<id>`), `print` = Fingerabdruck der Paare, `board` =
  Karten in Feldreihenfolge als Zahl (2 × Paar, +1 = Antwort), `found` pro Paar 0/1/2, `moves` =
  bisherige Züge (abwärtskompatibel optional). `names`
  nur eigenständig (bleiben im Browser); in MyPath immer leer und beim Fortsetzen nie aus dem
  Stand gelesen: MyPath speichert keine Namen, sie verlassen das Gerät nie. Passt
  ein Stand zum geöffneten Memory (gleiche Paare und gleiche id oder gleicher Titel, höchstens
  14 Tage alt, Version 1, in sich stimmig), fragt ein Fenster «Spiel fortsetzen» (Hauptknopf) /
  «Neues Spiel»; sonst führt der Weg wie bisher direkt aufs Feld. «Neues Spiel» (im Fenster
  oder im Spiel) und das Spielende löschen den Stand, «Übersicht» behält ihn. Gelöscht wird nur ein
  eigener Stand (`sameMemory`, dieselbe Regel wie beim Angebot): ein zweiter Tab kann den Platz belegt haben.
  Eingebettet (`EMBEDDED`, einmal beim Laden aus `window.mySpeicher`) trägt der Stand keine Namen. Ändert sich das
  Format: `v` erhöhen. Der Schlüssel bleibt (MyPath nimmt nur `mymemory_…`, `[a-z0-9_]`, bis
  40 Zeichen).
- **Gespielte Runden & Bestwert** (seit 2026-12-13, `mymemory_stand`, `readStand`/`recordRound`):
  Erst beim Abschluss einer Runde (letztes Paar gefunden) vermerkt das Spiel pro Paar-Fingerabdruck
  (`pairsPrint`) die Anzahl fertiger Runden (`rounds`) und die wenigsten Züge (`best`) unter
  `{ v: 1, sets: { <print>: { rounds, best, at } } }` (höchstens 500 Einträge, keine Namen, kein
  Karteninhalt). Der End-Dialog zeigt Züge und Bestwert; MyPath liest `mymemory_stand` (und
  `mymemory_runde` für angefangene Runden) für den Modul-Lernstand und das Cockpit.
- **Pause aus MyPath**: MyPath behält das Fenster im Hintergrund und meldet
  `{ mypath: 1, art: 'pause' | 'weiter' }`. Das Spiel hat keine Uhr und keinen Ton, nur die
  Aufdeckzeit: sie wartet während der Pause und läuft danach neu (nur eingebettet, nur
  Nachrichten von `window.parent`; ein Klick auf eine Karte hebt die Pause ebenfalls auf).
- **Aufdeckzeit** (`SHOW_STEPS`, `mymemory_zeit`): − / + in der Anzeigetafel, ab
  768 px rechts in der Spalte von Spieler 2, darunter zweite Zeile (`contents`).
- **Beispiele ausblendbar** (`mymemory_beispiele`, `useExamplesShown`): Auge-Knopf an der
  Liste, zurück über die Einstellungen.
- **Spielfarben:** Spieler 1 = `--spiel-1`, Spieler 2 =
  `--spiel-4`. Offene Karten zeigen zwei Kanäle: Fläche = Typ (Frage `--karte`, Antwort
  grau getönt `--karte-antwort`, bewusst ohne Farbton), Spielerfarbe = Ring beim Aufdecken bzw.
  Balken unten am gefundenen Paar. Kartenrücken = Akzent. `--spiel-2` bleibt
  aussen vor (in Budapest identisch mit dem Akzent). In «Isle of Dogs» sind `--spiel-1`/`-4` fast gleich: dort nimmt Spieler 2 `--blau`. Spielfarbe nur als Fläche/Punkt/Ring,
  Punktzahlen in `--text` (Rosa erreicht als Schrift nur 2:1).
- **Eigener Umschalter Hell/Dunkel/System** (`data-modus`). Bekannte Grenze aus
  my-schemen.css: der Schema-Akzent folgt weiter dem OS-Modus.
- **QR-Code** immer schwarz auf weissem Grund (`.qr`, einziger fester Farbwert) —
  sonst scannt ihn kein Handy.
- App-Icon `apple-touch-icon.png` (180 px) ist aus `design/icons/memory.svg`
  erzeugt (`magick -background '#4A2569' … -flatten`); nach Icon-Änderung neu erzeugen.
