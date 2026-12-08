# My-Designsystem – Regeln

Gilt für MySchool, MyVoci, MyMemory, MyKahoot, MyTafelfussball, MySound, MyLab, MySlide, MySleep, MyLights, MyPath. Die Werte stehen in `css/my-tokens.css` und `css/my-schemen.css`. Die visuelle Referenz ist `referenz/My Designsystem.dc.html`.

## Gemeinsam (in jeder App gleich)
- **Schrift:** Web-Apps: CMU Bright, lokal aus `fonts/` (Token `--schrift`, `@font-face` in my-tokens.css), auch in KaTeX-Formeln. SwiftUI-Apps (MySchool, MySleep, MyLights): Systemschrift (SF Pro). Titel 700, Laufweite -0.02em. Fliesstext 16–17px, Zeilenhöhe 1.55. Kleine Überschriften 13px, 650, Grossbuchstaben, Laufweite .08em.
- **Fette in CMU Bright:** Es gibt nur Roman und SemiBold (je mit Oblique), **kein Bold** – die Schrift soll hell bleiben. SemiBold sparsam: Titel und Kennzahlen, also CSS-Gewicht 700 und mehr. Alles bis 650 (Knöpfe, Pillen, kleine Überschriften, Listenzeilen) erscheint in Roman; das regeln die Gewichtsbereiche im `@font-face`, die Apps schreiben ihre Gewichte wie bisher. Rang entsteht über Grösse, Farbe und Grossbuchstaben, nicht über Fette. Neue Stellen mit 700 und mehr nur, wo wirklich ein Titel steht.
- **Neutraltöne:** Hell: Grund #F6F4F1, Karte #FFFFFF, Linie #E6E2DC, Text #1D1D1F / #5A5A60 / #8A8A90. Dunkel: Grund #121213, Fläche #19191B, Karte #1F1F22, Linie #2E2E32, Text #F2F2F4 / #B4B4BA / #85858C.
- **Radien:** 6px für Kürzel und kleine Flächen, 10px für Knöpfe und Zeilen, 14px für Karten, Pillen 999px.
- **Leiste:** Dunkle Kopfleiste #202022 in jeder App, außer eine App weicht begründet ab (s. „Anpassungen pro App"). Aktiver Eintrag mit Akzent (dunkle Variante) bei 28 % Deckkraft hinterlegt, Schrift #FFFFFF. Inaktiv #D8D8DC.
- **Knöpfe:** Primär: Akzent als Fläche, --akzent-ink als Schrift, 600, Padding 10px 20px, Radius 10px. Sekundär: --akzent-weich als Fläche, Akzent als Text. Neutral: transparent, 1px Linie.
- **Pillen:** Akzent als Text auf --akzent-weich, 600, 12–13px, Padding 2–3px 8–10px. Signal-Pillen: Fehlt = --rot, Erledigt = --gruen, Warnung = --orange, Info = --blau.
- **Akzent als Text:** Wird abgedunkelt (hell) bzw. aufgehellt (dunkel), bis er 4.5:1 auf seiner Fläche erreicht. Token `--akzent-text` (my-tokens.css): Helligkeit in OKLCH gedeckelt (hell ≤ 0.5, dunkel ≥ 0.74), Farbton bleibt.
- **Modus erzwingen:** `data-modus="dunkel"` bzw. `"hell"` (an `<html>` oder einem Container) setzt die Neutraltöne unabhängig vom OS-Modus, z. B. für einen eigenen Umschalter der App.
- **Akzent ohne `--akzent-ink`:** Wo eine Umgebung keine dunkle Schrift auf dem Akzent kennt (MySchool/SwiftUI: weisse Schrift auf `.borderedProminent`), braucht der Akzent hell ≥ 4.5:1 auf Weiss und dunkel ≥ 3:1 für weisse Schrift. Zissou weicht dort auf Bernstein aus (#7C4A00 / #B49000, hell ΔE ≥ 15 vom Gold #956901).

## Listen: zwei Formen
Jede App wählt pro Liste die passende Form. Radius, Hover-Fläche, Schrift und Abstände sind bei beiden gleich.
- **Kartenzeilen** für wenige Einträge mit zwei Zeilen Inhalt, Pillen oder Aktionen. Zum Beispiel Schüler, Termine, Notizen. Jede Zeile: Fläche --zeile, Rand 1px --zeile-linie, Radius 10px, Padding 9px 12px, Abstand 6px.
- **Kompakte Liste** (aus MyKahoot) für viele gleichartige Einträge mit einer Zeile, oft in Ordnern. Zum Beispiel Quizze, Vokabellisten, Memory-Sets. Keine Fläche, nur beim Darüberfahren --hover. Padding 5–6px 10px, Radius 10px, Abstand 2px. Name in fester Spalte (`flex: 0 1 19rem`, kürzt mit Ellipse), Anzahl direkt dahinter in --text-3, damit die Zahlen untereinander stehen. Werkzeuge als quadratische Symbolknöpfe (30–35px, transparent, Hover --hover) in gleicher Spalte. Ordner: aufklappbar mit Chevron, Inhalt eingerückt (14px Abstand + 10–12px Polster) an einer 2px-Linie in --linie.

## Sammlung auf der Startseite
Gleich in MyVoci, MyMemory, MyKahoot und MyTafelfussball (Ablage-Regeln: ABLAGE.md).
- **Aufbau:** oben der Kasten «… erstellen» (ABLAGE.md, «Erstellen»), darunter die Karte «Meine …» als kompakte Liste. Der Kopf ist eine kleine Überschrift, rechts die Symbolknöpfe **＋** (Kasten auf, Hauptordner), **Ordner** (neuer Ordner) und **⤓** (alle als ZIP).
- **Ordnerzeile:** Chevron, Ordnersymbol, Name in der Namensspalte, Anzahl der Sets darin samt Unterordnern in --text-3 («3 Sets»), dann ＋ (Kasten mit diesem Ordner), Unterordner, ✎, 🗑, soweit die App sie hat.
- **Set-Zeile:** Name, Anzahl, die Hauptaktion der App (MyKahoot: die Zeile startet das Quiz, MyTafelfussball: zwei Kacheln Beamer und Lehrer:in), dann die Werkzeuge in derselben Reihenfolge: ⤓ herunterladen, 🔗 teilen (MyVoci und MyMemory dazu QR), ✎, 🗑.
- **Symbole:** Strichzeichnungen im 24er-Raster, `stroke="currentColor"`, Breite 1.6–2, runde Enden und Ecken, nie Emoji. Formen wie in MyVoci: ＋ `M12 5v14 M5 12h14` · Ordner `M3 7a1 1 0 0 1 1-1h5l2 2h8a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z` · ⤓ `M12 3v12 M7.5 10.5 12 15l4.5-4.5 M4 20h16` · ✎ `M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4 12.5-12.5z` · 🗑 `M4 7h16 M9 7V5h6v2 M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12` · Chevron `M9 6l6 6-6 6` · Einstellungen als Schieberegler `M4 8h10M18 8h2M4 16h4M12 16h8` mit Kreisen r=2 bei (16,8) und (10,16), kein Zahnrad.
- **Ordner auf dem Computer und Sicherung** stehen im Einstellungs-Kästchen, als Abschnitte «Ordner auf dem Computer» und «Sicherung». Braucht der Ordner eine Freigabe oder ist er nicht erreichbar, steht zusätzlich ein Streifen über der Liste. MyKahoot: Die Quizzes liegen ohnehin in einem Ordner (Einstellungen → App → Datenordner), ⤓ holt das ZIP vom Server, eine Sicherung braucht es nicht.

## Rückfragen und Texte
- **Dialoge:** Rückfragen, Eingaben und Hinweise in einem eigenen Dialog der App (Karte, Esc und Klick daneben brechen ab, ⏎ bestätigt), nie `confirm`, `prompt` oder `alert` des Browsers. Ein gefährlicher Knopf («Löschen», «Ersetzen») sagt, was er tut, statt «OK».
- **Anführungszeichen:** im Deutschen «…» (Schweizer Schreibweise), im Englischen “…”.

## Farbschemen
Sieben Schemen: Fox, Budapest und Moonrise aus MySchool (`Farbpalette.swift`), Zissou und Isle of Dogs aus MyKahoot, Glut und Lagune aus MyOcto (knallig, klar im Kontrast). Jedes Schema liefert Akzent, 9 Töne (je als Fläche und als Schrift), 4 Signalfarben, 8 Glücksradfarben, 4 Spielfarben und 2 Bühnenfarben, jeweils für Hell und Dunkel (Spiel, Rad und Bühne sind in beiden gleich).

Spiel und Bühne (für Apps mit Beamer-Bühne, z. B. MyKahoot):
- `--spiel-N-ink`: Schrift auf der Spielfarbe. Weiss, solange es mindestens 3:1 erreicht (Antwortkacheln tragen grosse, fette Schrift), sonst #1D1D1F.
- `--akzent-buehne` / `--akzent-buehne-ink`: Akzent auf der Bühne. Die Bühne ist in beiden Modi dunkel, deshalb gilt immer der **Dunkel-Akzent** des Schemas, unabhängig vom OS-Modus. Schrift darauf #1D1D1F (gewinnt bei allen sieben Schemen den Kontrast gegen Weiss).

**Fläche und Schrift:** `--flaeche-N` ist Ton N als Fläche (Punkte, Pillen-, Chip- und Kachelgründe, Balken): kräftig, in Hell und Dunkel gleich, sichtbar ≥ 1.4:1 auf Weiss und ≥ 2.8:1 auf #1E1E1E, paarweise ΔE ≥ 25. `--ton-N` ist der Schriftsatz (Regeln 3–4); bei Glut und Lagune aus der Fläche abgeleitet, bei den älteren Schemen noch ein eigener Satz der Web-Apps. Erst die Trennung lässt die Schemen auseinanderhalten: müssen alle Töne als Schrift auf Weiss taugen, landen sie in jedem Schema im selben dunklen Band. MyOcto leitet die Schrift direkt aus der Fläche ab (in CIELAB abdunkeln bzw. aufhellen bis 3.5:1 bzw. 4.6:1).

Regeln für bestehende und neue Schemen:
1. **Ein Bereich im Farbkreis:** Fox warm, Budapest Violett–Magenta, Moonrise Grün–Blau, Zissou Gelb–Rot, Isle of Dogs entsättigte Erdtöne, Glut Feuer (Karmin bis Schwefelgelb), Lagune Wasser & Pflanzen (Limette bis Kobalt).
2. **Ein Gegenpol:** Genau ein Ton liegt bewusst ausserhalb (Cyan, Messing, Rot, Meerblau, Lavendel). Glut und Lagune haben bewusst keinen: mit Gegenpol hätte jedes Schema wieder sein Blau und sein Pink und sie sähen sich ähnlich.
3. **Abstand innerhalb:** Jedes Paar der 9 Töne liegt mindestens ΔE 20 (CIELAB, CIE76) auseinander, in Hell und Dunkel separat gerechnet.
4. **Lesbar:** Jeder Ton erreicht mindestens 3:1 auf #FFFFFF bzw. 4.6:1 auf #1E1E1E.
5. **Signal bleibt Signal:** Rot, Grün, Orange und Blau bleiben erkennbar, nur zum Schema hin getönt.
6. **Signal ist kein Ton (neue Schemen):** Signal-Rot und -Orange liegen mindestens ΔE 20 von jedem der 9 Töne, sonst sieht ein Kalender oder Tag in diesem Ton aus wie eine Warnung. Bekannte Ausnahmen aus der Zeit davor: Fox teilt Orange (Kürbis), Moonrise Rot (Suzy-Rot).
7. **Rad:** Die 8 Glücksradfarben liegen paarweise mindestens ΔE 20 auseinander.

Prüfwerte der aktuellen Schemen (min. ΔE / min. Kontrast):
- Fantastic Mr. Fox: Hell ΔE 23.0, 3.52:1 · Dunkel ΔE 21.6, 4.79:1
- Grand Budapest Hotel: Hell ΔE 21.0, 3.36:1 · Dunkel ΔE 21.5, 4.79:1
- Moonrise Kingdom: Hell ΔE 21.3, 3.09:1 · Dunkel ΔE 21.5, 4.80:1
- The Life Aquatic: Hell ΔE 24.2, 4.29:1 · Dunkel ΔE 29.0, 4.88:1
- Isle of Dogs: Hell ΔE 21.6, 5.17:1 · Dunkel ΔE 21.3, 5.10:1
- Glut, Lagune: Flächen ΔE ≥ 23, Schrift ΔE ≥ 12 (aus der Fläche abgeleitet)

Alle Schemen stehen allen Apps offen, auch als Einstellung für die Nutzer. Jede App hat ein Standardschema und einen Standardton als Akzent.

## Pro App
| App | Standardschema | Akzent (hell / dunkel) | Listenform | Icon |
|---|---|---|---|---|
| MySchool | Fantastic Mr. Fox | Rost-Karmin (#900B2E / #EC5E86) | karten | Oktopus, Kachel #900B2E |
| MyVoci | Moonrise Kingdom | Navy (#1E4F7A / #418ED7) | kompakt | Papagei, Kachel #1E4F7A |
| MyMemory | Grand Budapest Hotel | Aubergine (#4A2569 / #A17BBC) | kompakt | Elefant, Kachel #4A2569 |
| MyKahoot | The Life Aquatic | Orange, Ton 2 (#C25E00 / #EE8A2A) | kompakt | Gepard, Kachel #C25E00 |
| MyTafelfussball | Moonrise Kingdom | Tanne (#17603F / #2D9C69) | karten | Zebra, Kachel #17603F |
| MySound | The Life Aquatic | Tiefsee (#1B3F5C / #6A8FE8) | karten | Wal, Kachel #1B3F5C |
| MyLab | Grand Budapest Hotel | Magenta (#B02F8C / #D35FB2) | karten | Axolotl, Kachel #B02F8C |
| MySlide | Fantastic Mr. Fox | Moos-Oliv (#556E1E / #74952C) | kompakt | Pfau, Kachel #556E1E |
| MySleep | Grand Budapest Hotel | Lobby-Violett (#7A3FC0 / #A373DB) | keine | Eule, Kachel #7A3FC0 |
| MyLights | The Life Aquatic | Akzent (#EEB400 / #F8C80E) | karten | Glühwürmchen, Kachel #B67E01 |
| MyPath | Fantastic Mr. Fox | Azid-Himmelblau, Ton 1 (#1B93BE / #16AEE4) | karten | Sitzender Hund, Kachel #1B93BE (in der App zusätzlich Spürhund) |

## Anpassungen pro App
Das System ist ein Rahmen, kein Korsett: Eine App darf von Hand abweichen, wenn es zum Werkzeug passt. Die Abweichung steht dann in der CLAUDE.md der App. Beispiele aus MyKahoot:
- **Leiste optional:** MyKahoot hat die Kopfleiste bewusst nicht (sie störte), die Startseite trägt stattdessen einen Markenzug: Titel, **rechts daneben** das Tier **ohne Kachel** als Maske in `currentColor` (hell auf dunkel, dunkel auf hell), gleich hoch wie der Titel. Die Maske ist eine eigene Datei der App (nur das Tier, Augen/Flecken als Löcher, eng zugeschnitten), erzeugt aus `icons/<app>.svg` per `tools/make-logo.py` (MyKahoot, MyMemory). Die Kachel bleibt dem App-Icon und Favicon vorbehalten.
- **Einstellungen ohne Leiste:** Hat es neben der mittleren Spalte Platz, sitzen Knopf und Kästchen **fest am rechten Fensterrand** und klappen dort auf, **neben** der Spalte, nicht darüber. Damit das früh greift, wird die Spalte schmaler (höchstens Fenster − 2 × (Kästchen + Rand), damit sie mittig bleibt; Untergrenze je nach Inhalt, z. B. 420–640 px). Reicht der Platz nicht, bleibt der Knopf in der Kopfzeile und das Kästchen klappt **über** den Inhalt (Karte mit `--schatten`, rechtsbündig, ca. 264–320 px breit, auf dem Handy höchstens Bildschirmbreite − 2 × 16 px). Nie schiebt es die Spalte nach unten. Zu per Knopf, Klick daneben oder Esc. Gleich auf der Startseite und im Spiel/Werkzeug.
- **Rand oben, der nach unten ausdünnt** (MyKahoot: Dschungel/Blut, MyMemory: Pixel hell / Neuronen dunkel): Will der Rand Schema-Farben tragen, ist jede Farbschicht eine SVG-**Maske**, gefüllt mit einem Token (`--akzent`, `--rad-N`); fest eingefärbte Bilder machen den Schemawechsel nicht mit.
- **Hintergrund passend zum Tool:** Ein eigenes Bild (Dschungel, tags/nachts) darf den Grund ersetzen. Es muss dieselbe Umschaltung wie die Tokens mitmachen: `data-modus="dunkel"` von Hand **und** `prefers-color-scheme: dark` ohne `data-modus="hell"`. Bild-URLs und Schichten einmal als Custom Properties definieren, nicht in beiden Regeln kopieren. Karten und Listen bleiben auf `--karte`, frei stehender Text bekommt einen Hof in `--grund`.
- **Sonderstimmung:** Ein Modus (MyKahoot: Deep-Dark) darf Dunkel erzwingen und den Akzent ändern; Tokens und Kontrast (≥ 4.5:1 als Schrift) gelten weiter.

## Icons
- Weisses Tier auf farbiger Kachel (abgerundetes Quadrat, 1024×1024). Fertige Dateien: `icons/<app>.svg`. Die Originale ohne Einfärbung liegen in `icons/original/`.
- Kachelfarbe = heller Akzent der App, abgedunkelt Richtung #1A1410, bis Weiss darauf mindestens 3.5:1 Kontrast hat. Sie bleibt in Hell und Dunkel gleich.
- Am SVG-Pfad selbst nichts ändern, nur die beiden Füllfarben.
- Variante für Illustrationen (Website, Leerzustände): farbiges Tier auf Creme #F4ECDD, `icons/creme/<app>.svg`.
- Grössen: App-Icon 1024, in der Leiste 24px mit Radius 6px, in Listen 52px mit Radius 12px.
