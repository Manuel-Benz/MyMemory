# MyMemory

Memory-Spiel für 2 Spieler mit eigenen Aufgabensets – für den Unterricht.
Komplett clientseitig (wie MyTafelfussball): kein Backend, keine Inhalte auf GitHub.

**Live:** https://manuel-benz.github.io/MyMemory/

Die Oberfläche gibt es auf **Deutsch und Englisch**: Schieberegler-Symbol oben
rechts → „Einstellungen" → Sprache. Den Knopf gibt es auf der Übersicht **und
im Spiel**. Der Browser merkt sich die Wahl, der KI-Prompt wechselt mit.
Übersetzt wird nur die Oberfläche — Memories, Titel und die Beispiele bleiben,
wie sie sind.

**Sprache pro Memory**: im Editor lässt sich unter „Sprache im Spiel" Deutsch
oder Englisch fest wählen. Dann erscheinen Knöpfe und Meldungen beim Spielen in
dieser Sprache — und Direktlink wie QR-Code tragen sie mit, egal was gerade
eingestellt ist. Zurück auf der Übersicht gilt wieder die eigene Einstellung.
Ohne Wahl („Wie in den Einstellungen") bleibt alles wie bisher. Ein kleines
DE/EN-Kürzel in der Liste zeigt, welche Memories eine feste Sprache haben.
Die KI setzt die Sprache gleich in die Datei (erste Zeile `Sprache: en`, aus
dem Ausfüll-Block des Prompts), der Import liest sie, der Export schreibt sie
wieder hinein.

**Die Sprache reist im Link mit**: jede Adresse, welche die App schreibt, trägt
sie am Ende (`…#m=…&l=de`) — also auch Direktlink und QR-Code. Die Klasse sieht
das Memory in der Sprache, in der du geteilt hast, und kann im Spiel trotzdem
umschalten; die Wahl merkt sich dann ihr Browser.

**Aussehen** (My-Designsystem, wie die anderen My-Apps): Standard ist «Grand
Budapest Hotel» mit Aubergine. In den Einstellungen lassen sich Farbschema,
Akzentfarbe und Hell/Dunkel/System wählen — der Browser merkt sich die Wahl.
Oben läuft ein Rand, der nach unten ausdünnt: hell bunte Pixel, dunkel ein leuchtendes
Neuronen-Netz; beide nehmen die Farben des gewählten Schemas an.

**Beispiele ausblenden**: das Auge-Symbol bei „Beispiele" blendet die eingebauten
Memories aus; zurück holt man sie in den Einstellungen unter „Beispiele".

## Memory erstellen

Alles steckt im aufklappbaren Kästchen **„Memory erstellen"**:

1. Den **KI-Prompt kopieren** (Button) und in ein KI-Tool wie Claude oder
   ChatGPT einfügen. Dort **den Block zuoberst ausfüllen** (Thema oder Material,
   Klasse, Anzahl Paare, **Sprache des Memorys**); Material wie ein PDF einfach
   anhängen.
2. Die KI liefert eine `.txt`-Datei **und** denselben Text zum Kopieren. Den
   Text ins Feld einfügen oder die Datei ins Feld (oder aufs Fenster) ziehen. Die
   **Vorschau** zeigt Titel (aus `# Titel`), Ordner, die erkannten Paare und
   Zeilen, die nicht verstanden wurden; **„In die Sammlung"** legt das Memory an.
   Gibt es den Titel im Ordner schon, fragt sie „Ersetzen?".
3. Das Memory erscheint unter „Meine Memories" – gespeichert im Browser
   (`localStorage`) bzw. im verbundenen Ordner.

Das **+** neben „Meine Memories" und an jedem Ordner öffnet denselben Kasten mit
diesem Ordner vorgewählt; dort gibt es auch den Weg von Hand (Editor).

Format (identisch mit MyTafelfussball – dieselbe Datei funktioniert in beiden Apps):

```
F: Was ist die Hauptstadt der Schweiz?
A: Bern
---
F: $\sqrt{169}$
A: $13$
---
```

- `F:` Vorderseite, `A:` Rückseite, `---` als Trenner (`Q:` statt `F:` geht auch).
- Steht eine Zeile `# Titel` in der Datei, wird sie zum Titel; sonst zählt der
  Dateiname.
- Eine Zeile `Sprache: de` oder `Sprache: en` (auch `Language:`) legt die
  Sprache der Oberfläche im Spiel fest; ohne sie gilt die Einstellung.
- LaTeX in `$...$` wird mit KaTeX gerendert, mischbar mit Text.
- Kurz halten (Richtwert ~40 Zeichen): **Alle Kacheln tragen dieselbe
  Schriftgrösse** — der längste Eintrag bestimmt die Stufe für das ganze
  Spielfeld (24 → 22 → 20 → 18 → 16 → 14 px, auf dem Handy 18 → 10 px).
- Was auch auf der kleinsten Stufe nicht passt (typisch: eine lange Formel, die
  nicht umbrechen kann), zieht das Spielfeld **nicht** mit nach unten: dieser
  eine Eintrag wird auf seiner Kachel so weit verkleinert, bis er hineinpasst —
  nicht kleiner als 8 px, darunter wird er abgeschnitten. Passt *kein einziger*
  Eintrag auf der kleinsten Stufe, sind es keine Ausreisser, sondern lauter
  lange Einträge: dann gilt wieder für alle dieselbe unterste Stufe.
- Jede Rückseite darf nur zu genau einer Vorderseite passen.
- Das alte Markdown-Format (`# Titel`, `## Vorderseite` + Folgezeile) wird
  beim Import weiterhin verstanden.

Es werden immer **alle Paare** der Datei gespielt (Kacheln = 2 × Paare);
das Raster passt sich der Anzahl an.

## Bearbeiten und ordnen

- Der **Stift** neben einem eigenen Memory öffnet den **Editor**: Titel, Ordner
  und alle Paare ändern, Paare hinzufügen, verschieben (↑ ↓) oder löschen. LaTeX
  wird direkt unter dem Feld als Vorschau gerendert.
- **Ordner** wie in MyKahoot: das **Ordner-Symbol** legt einen an (auch
  Unterordner, beliebig tief), der **Stift** benennt um, der **Papierkorb**
  löscht ihn – nur wenn er leer ist.
- **Umhängen per Ziehen**: Memories und ganze Ordner lassen sich in einen
  anderen Ordner oder zurück in die Liste (= Hauptordner) ziehen. Eine `.txt`
  direkt auf einen Ordner gezogen wird gleich dort importiert.
- Welche Ordner offen sind, merkt sich der Browser.
- **Ordner auf dem Computer** (Chrome/Edge): «Ordner wählen» unter der Liste —
  dann liegen die Memories als `.txt` in diesem Ordner, Unterordner = Ordner.
  Im Finder abgelegte oder gelöschte Dateien erscheinen beim Zurückwechseln.

## Namen der Spielenden

Im Spiel auf **„Spieler 1"** bzw. **„Spieler 2"** tippen — der Name wird zum
Eingabefeld, Enter (oder ein Klick daneben) übernimmt ihn, Esc verwirft. Das
geht vor dem ersten Zug und mitten im Spiel. Der Name steht danach auch im
Schlussbildschirm („Lea gewinnt! 🎉").

Leeres Feld heisst wieder „Spieler 1/2" (und folgt dann der Sprache). Die Namen
bleiben im Browser dieses einen Spiels: „Nochmal spielen" behält sie, der Weg
über „Übersicht" setzt sie zurück. Geteilt werden sie nie — sie stecken weder im
Memory noch im Link. Im gemerkten Stand eines angefangenen Spiels (siehe unten)
stehen sie nur, wenn MyMemory für sich läuft: dann bleiben sie im Browser. In
MyPath wird der Stand ohne Namen gemerkt, sie verlassen das Gerät nie.

## Spiel fortsetzen

Wird ein Spiel unterbrochen (Seite neu geladen, Fenster geschlossen), merkt sich
MyMemory den Stand nach jedem fertigen Zug. Beim nächsten Öffnen desselben Memorys
fragt ein Fenster: **„Spiel fortsetzen"** (mit dem Hinweis, wie viele Paare schon
gefunden sind) oder **„Neues Spiel"**. Fortgesetzt liegen die Karten am selben
Platz, gefundene Paare bleiben offen, Punkte und der Spieler am Zug stimmen (ohne
MyPath auch die Namen).
Eine einzeln aufgedeckte Karte ist wieder verdeckt.

Gemerkt wird immer nur ein Spiel, höchstens 14 Tage. „Neues Spiel" und das
Spielende löschen es. In MyPath liegt der Stand bei der QR-Karte und ist damit
auch auf einem anderen Gerät da.

## Aufdeckzeit

Zwei Karten, die nicht zusammenpassen, bleiben 2.5 s offen. Rechts in der
Anzeigetafel (auf dem Handy darunter) lässt sich das mit **− / +** zwischen 1.5 und
12 s einstellen — für schwierige Aufgaben, bei denen man länger nachrechnen will.
Das Gerät merkt sich die Wahl; sie gilt ab dem nächsten Zug.

## Exportieren und sichern

- Der **Pfeil nach unten** neben einem Memory lädt es als `.txt` herunter —
  genau das Format, das der Import und MyTafelfussball verstehen. Der Titel
  steht als `# Titel` zuoberst in der Datei, damit er den Weg zurück unverändert
  übersteht (MyTafelfussball überliest die Zeile).
- Derselbe Pfeil neben „Meine Memories" packt **alle** eigenen Memories in ein ZIP; die
  Ordner der App werden zu Ordnern im ZIP, leere Ordner kommen mit.
- **Sicherung** (Einstellungen): alle Memories und Ordner als eine `.json` — zum
  Umziehen auf ein anderes Gerät, v. a. für Safari/iPad ohne Ordner. Einlesen
  ergänzt, was fehlt, und ersetzt nichts.

## Teilen mit der Klasse

- **Klick auf ein Memory** öffnet QR-Code und Direktlink — der Code füllt das
  Fenster, gemacht für den Beamer. Darunter „Link kopieren", „Spielen", „Schliessen".
- **Direktlink kopieren** (Kettensymbol neben dem Memory) – ohne Umweg über das
  Fenster. Das komplette Memory steckt komprimiert im Link selbst (im `#`-Fragment,
  verlässt den Browser nicht Richtung Server). SuS klicken und spielen sofort; das
  Memory bleibt danach in ihrem Browser unter „Meine Memories" (ein korrigierter
  Link ersetzt es).
- **▶** neben dem Memory startet das Spiel direkt.

Die Beispiele (Wurzeln, Hauptstädte Europas) sind fest in die App eingebaut.
Ordner sind reine Browser-Ordnung und stecken **nicht** im Link — geteilt wird
immer das einzelne Memory.

## Technik

Eine einzelne [index.html](index.html): React, Tailwind, KaTeX und
qrcode-generator per CDN, kein Build-Schritt; JSZip kommt erst dazu, wenn
jemand alle Memories exportiert.
GitHub Pages liefert direkt vom main-Branch aus. Lokal testen: Datei im Browser
öffnen geht nicht (fetch/Clipboard), stattdessen `python3 -m http.server` und
`http://localhost:8000` öffnen.
