// my-einbettung.js — Speicher einer App, wenn sie in MyPath eingebettet läuft.
//
// MyPath öffnet MyVoci, MyMemory und MyKahoot in einem Fenster in der Seite
// (dort public/js/apps.js). Als fremde Seite hätte die App darin nur einen
// abgetrennten Browser-Speicher, den Safari beim Neuladen verliert. Deshalb
// liegt ihr Speicher dann bei MyPath, pro QR-Karte auf dem Server:
//
//   • MyPath gibt den Stand im Namen des Rahmens mit (window.name): Er ist
//     sofort da, auch für das frühe Skript im <head> (Farbschema).
//   • Jede Änderung geht als Nachricht an MyPath, das sie speichert.
//   • Lädt die App im Rahmen neu, ist der Name leer (hier gleich geleert,
//     damit er bei keiner anderen Seite landet): Sie bittet MyPath um einen
//     frischen Rahmen und schreibt bis dahin nichts.
//
// Die App liest und schreibt über `window.mySpeicher || localStorage` — gleiche
// Aufrufe (getItem, setItem, removeItem). Ohne MyPath gibt es `mySpeicher`
// nicht und alles bleibt, wie es war. Schlüssel in `data-lokal` (durch
// Leerzeichen getrennt) bleiben auch eingebettet im Browser, z. B. Zugangsdaten.
//
// Muss als erstes Skript laden, ohne `defer`:
//   <script src="design/js/my-einbettung.js" data-lokal="myvoci_myscript"></script>
(function () {
  'use strict';
  if (window.parent === window) return;

  // Nur MyPath darf einbetten (lokal: `cf dev` von MyPath)
  var ELTERN = ['https://mypath.mysuite.workers.dev'];
  var LOKAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
  var herkunft = '';
  try {
    herkunft = (location.ancestorOrigins && location.ancestorOrigins[0])
      || (document.referrer ? new URL(document.referrer).origin : '');
  } catch (e) { /* bleibt leer */ }
  if (ELTERN.indexOf(herkunft) < 0 && !LOKAL.test(herkunft)) return;

  // stand: der Speicher der App in MyPath. Fehlt er (neu geladen), schreibt die App nichts (bereit = false).
  var stand = {};
  var bereit = false;
  try {
    var paket = JSON.parse(window.name);
    if (paket && paket.mypath === 1 && paket.daten && typeof paket.daten === 'object') {
      stand = paket.daten;
      bereit = true;
    }
  } catch (e) { /* kein Stand */ }
  window.name = '';

  var skript = document.currentScript;
  var lokal = ((skript && skript.getAttribute('data-lokal')) || '').split(/\s+/).filter(Boolean);
  var echt = null;
  try { echt = window.localStorage; } catch (e) { /* gesperrt */ }
  var istLokal = function (k) { return lokal.indexOf(k) >= 0; };
  var sende = function (nachricht) {
    nachricht.mypath = 1;
    window.parent.postMessage(nachricht, herkunft);
  };

  var hat = function (k) { return Object.prototype.hasOwnProperty.call(stand, k); };
  window.mySpeicher = {
    // Ein abgeschlossener Versuch für den Kursfokus. Keine Wörter, Antworten oder Namen.
    versuch: function (richtig) {
      if (bereit && typeof richtig === 'boolean') sende({ art: 'versuch', richtig: richtig });
    },
    getItem: function (k) {
      if (istLokal(k)) return echt ? echt.getItem(k) : null;
      return hat(k) ? stand[k] : null;
    },
    setItem: function (k, v) {
      v = String(v);
      if (istLokal(k)) { if (echt) echt.setItem(k, v); return; }
      if (!bereit || (hat(k) && stand[k] === v)) return;
      stand[k] = v;
      sende({ art: 'schreibe', schluessel: k, wert: v });
    },
    removeItem: function (k) {
      if (istLokal(k)) { if (echt) echt.removeItem(k); return; }
      if (!bereit || !hat(k)) return;
      delete stand[k];
      sende({ art: 'schreibe', schluessel: k, wert: null });
    },
  };
  sende({ art: bereit ? 'spielbereit' : 'neu' });
})();
