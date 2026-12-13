// Headless-Prüfung von «Spiel fortsetzen» (mymemory_runde): die reinen Funktionen
// packRound/openRound, dann der Weg durchs Spiel — spielen, neu laden, fortsetzen,
// fertig spielen — im Browser-Speicher und eingebettet wie in MyPath (Rahmen mit
// window.mySpeicher, samt `pause`/`weiter`). Nach Änderungen am Spiel laufen lassen:
//   node tools/test-runde.js
// Braucht Playwright samt Chromium (PLAYWRIGHT=<Pfad zum Paket>, falls nicht
// installiert) und Internet (React, Babel, Tailwind kommen vom CDN).
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const PORT = 8773;
const base = `http://127.0.0.1:${PORT}/`;
const KEY = 'mymemory_runde';
const results = [];
const check = (ok, msg) => { results.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${msg}`); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Warten auf den Zustand statt fester Pausen: `fn` läuft hier, bis es wahr liefert
const until = async (fn, ms = 15000) => {
  for (const end = Date.now() + ms; Date.now() < end; await wait(50)) { const v = await fn(); if (v) return v; }
  throw new Error('Zeitlimit');
};

const STORE = {
  memories: [
    { id: 't1', title: 'Rechnen', dir: '', pairs: [['eins', 'one'], ['zwei', 'two'], ['drei', 'three'], ['vier', 'four']].map(([question, answer]) => ({ question, answer })) },
    { id: 't2', title: 'Anderes', dir: '', pairs: [['rot', 'red'], ['blau', 'blue']].map(([question, answer]) => ({ question, answer })) },
  ],
  folders: [],
};
const T1 = STORE.memories[0];

(async () => {
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'],
    { cwd: path.join(__dirname, '..'), stdio: 'ignore' });
  process.on('exit', () => server.kill());
  for (let i = 0; i < 100; i++) { try { await fetch(base); break; } catch { await wait(50); } }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  // Jedes Schreiben und Löschen des Schlüssels zählen (pro geladener Seite neu)
  await page.addInitScript((key) => {
    window.__w = 0;
    for (const fn of ['setItem', 'removeItem']) {
      const orig = Storage.prototype[fn];
      Storage.prototype[fn] = function (k, ...rest) { if (k === key) window.__w++; return orig.call(this, k, ...rest); };
    }
  }, KEY);
  await page.goto(base);
  await page.evaluate((store) => {
    localStorage.setItem('mymemory', JSON.stringify(store));
    localStorage.setItem('mymemory_zeit', '1.5'); // kürzeste Aufdeckzeit
  }, STORE);

  // Ein Spielfeld bedienen, auf der Seite oder im Rahmen (`ctx`); `round` liest den gemerkten Stand
  const game = (ctx, round) => {
    const tiles = ctx.locator('.board .platz');
    const g = {
      tiles, round,
      ready: () => until(async () => (await tiles.count()) > 0),
      open: async () => tiles.evaluateAll((els) => els.map((el) => !el.querySelector('.karte-ruecken'))),
      // die ersten zwei Karten, ohne das Feld zu kennen: danach steht es im Speicher
      first: async () => {
        await tiles.nth(0).click();
        await wait(300);
        const half = await round();
        await tiles.nth(1).click();
        const r = await until(round);
        return { half, r };
      },
      click: async (code) => tiles.nth((await round()).board.indexOf(code)).click(),
      // ein offenes Paar aufdecken; beim letzten ist der Stand danach weg
      pair: async () => {
        const before = await round();
        const p = before.found.indexOf(0);
        await g.click(2 * p);
        await g.click(2 * p + 1);
        const last = before.found.filter((f) => !f).length === 1;
        return until(async () => { const r = await round(); return last ? !r : r && r.found[p] !== 0 && r; });
      },
      // zwei Karten, die nicht zusammenpassen: der andere ist dran
      miss: async () => {
        const before = await round();
        const [a, b] = before.found.map((f, i) => (f ? -1 : i)).filter((i) => i >= 0);
        await g.click(2 * a);
        await g.click(2 * b + 1);
        return until(async () => { const r = await round(); return r && r.turn !== before.turn && r; });
      },
      score: async () => (await ctx.locator('.kachel .whitespace-nowrap.tabular-nums').first().innerText()).replace(/\s/g, ''),
    };
    return g;
  };
  const stored = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY);
  const writes = () => page.evaluate(() => window.__w);
  const g = game(page, stored);
  const openAt = async (hash) => { await page.goto('about:blank'); await page.goto(base + hash); await g.ready(); };
  const offer = page.getByText(/^(Ein Spiel läuft noch|A game is still in progress)$/);
  const resume = page.getByRole('button', { name: /^(Spiel fortsetzen|Continue game)$/ });
  const fresh = page.getByRole('dialog').or(page.locator('.fixed.inset-0')).getByRole('button', { name: /^(Neues Spiel|New game)$/ });

  // ---- Reine Funktionen ----
  const pure = await page.evaluate(({ T1, KEY }) => {
    const now = 1e12, day = 864e5;
    const m = { id: 'local=t1', title: T1.title, pairs: T1.pairs };
    const all = T1.pairs.flatMap((p, i) => [{ pairId: i, type: 'question' }, { pairId: i, type: 'answer' }]);
    const cards = [5, 0, 7, 2, 1, 6, 3, 4].map((c) => all[c]);
    const r = packRound({ ...m, cards, foundBy: { 2: 1, 0: 2, 3: 2 }, turn: 2, names: { 1: 'Anna', 2: '' } }, now);
    const back = openRound(JSON.parse(JSON.stringify(r)), m, now + day);
    const no = (raw, mem = m, at = now) => openRound(raw, mem, at) === null;
    const big = Array.from({ length: 60 }, (_, i) => ({ question: 'Frage '.repeat(20) + i, answer: 'Antwort '.repeat(20) + i }));
    const bigCards = big.flatMap((p, i) => [{ pairId: i, type: 'question' }, { pairId: i, type: 'answer' }]);
    const bigRound = packRound({ id: 'local=' + 'x'.repeat(36), title: 'T'.repeat(60), pairs: big, cards: bigCards, foundBy: {}, turn: 1, names: { 1: 'N'.repeat(14), 2: 'N'.repeat(14) } }, now);
    const s1 = recordRound(null, T1.pairs, 7, now);
    const s2 = recordRound(s1.stand, T1.pairs, 5, now + 1000);
    const s3 = recordRound(s2.stand, T1.pairs, 9, now + 2000);
    return {
      key: ROUND_KEY === KEY && /^[a-z0-9_]+$/.test(ROUND_KEY) && ROUND_KEY.length <= 40 && ROUND_KEY.startsWith('mymemory_'),
      standKey: STAND_KEY === 'mymemory_stand' && /^[a-z0-9_]+$/.test(STAND_KEY) && STAND_KEY.length <= 40 && STAND_KEY.startsWith('mymemory_'),
      stand: s1.entry.rounds === 1 && s1.entry.best === 7 && s1.prevBest === 0
        && s2.entry.rounds === 2 && s2.entry.best === 5 && s2.prevBest === 7
        && s3.entry.rounds === 3 && s3.entry.best === 5 && s3.prevBest === 5
        && readStand(null).v === 1 && Object.keys(readStand({ v: 99, sets: { a: { rounds: 1 } } }).sets).length === 0,
      shape: r.v === 1 && r.at === now && r.players === 2 && r.memory.id === 'local=t1' && r.memory.title === 'Rechnen'
        && r.memory.print === pairsPrint(T1.pairs) && r.board.join() === '5,0,7,2,1,6,3,4' && r.found.join() === '2,0,1,2'
        && r.scores.join() === '1,2' && r.turn === 2 && r.names.join('|') === 'Anna|',
      noContent: !JSON.stringify(r).includes('eins') && !JSON.stringify(r).includes('one'),
      roundtrip: !!back && back.board.join() === r.board.join() && back.found.join() === '2,0,1,2' && back.scores.join() === '1,2'
        && back.turn === 2 && back.names.join('|') === 'Anna|',
      version: no({ ...r, v: 2 }) && no({ ...r, v: undefined }) && no(null) && no('x') && no([]),
      age: !no(r, m, now + 14 * day) && no(r, m, now + 14 * day + 1) && no({ ...r, at: 'gestern' }),
      changed: no(r, { ...m, pairs: [...T1.pairs.slice(0, 3), { question: 'vier', answer: 'quatre' }] })
        && no(r, { ...m, pairs: T1.pairs.slice(0, 3) }),
      identity: !no(r, { ...m, id: 'local=neu' }) && !no(r, { ...m, title: 'Umbenannt' }) && no(r, { ...m, id: 'local=neu', title: 'Umbenannt' }),
      broken: no({ ...r, board: [0, 0, 1, 2, 3, 4, 5, 6] }) && no({ ...r, board: r.board.slice(1) }) && no({ ...r, board: [...r.board.slice(1), 8] })
        && no({ ...r, found: [3, 0, 1, 2] }) && no({ ...r, scores: [2, 1] }) && no({ ...r, turn: 3 }) && no({ ...r, players: 3 }),
      done: no({ ...r, found: [2, 1, 1, 2], scores: [2, 2] }),
      names: openRound({ ...r, names: 'x' }, m, now).names.join('|') === '|' && openRound({ ...r, names: ['A'.repeat(40), 7] }, m, now).names.join('|') === 'A'.repeat(14) + '|',
      size: new TextEncoder().encode(JSON.stringify(bigRound)).length,
    };
  }, { T1, KEY });
  check(pure.key, `Schlüssel «${KEY}» in der Form, die MyPath annimmt`);
  check(pure.standKey, 'Schlüssel «mymemory_stand» in der Form, die MyPath annimmt');
  check(pure.stand, 'recordRound/readStand: Runden und Bestwert (wenigste Züge)');
  check(pure.shape, 'packRound: Version, Zeit, Memory, Feld, Funde, Punkte, Zug, Namen');
  check(pure.noContent && pure.size < 2000, `Wert ohne Inhalt der Karten, 60 lange Paare = ${pure.size} Bytes`);
  check(pure.roundtrip, 'openRound liest den gepackten Stand wieder');
  check(pure.version, 'fremde Version oder kein Objekt: kein Angebot');
  check(pure.age, 'bis 14 Tage gültig, danach nicht mehr');
  check(pure.changed, 'geändertes Memory (anderes Paar, weniger Paare): kein Angebot');
  check(pure.identity, 'gleiche Paare: id oder Titel genügt, beides anders nicht');
  check(pure.broken, 'in sich unstimmiger Wert (Feld, Funde, Punkte, Zug, Spielerzahl): kein Angebot');
  check(pure.done, 'fertig gespieltes Spiel: kein Angebot');
  check(pure.names, 'Namen fehlen oder zu lang: leer bzw. gekürzt');

  // ---- Spielen, neu laden, fortsetzen, fertig spielen ----
  await openAt('#local=t1');
  check(!(await offer.count()) && (await stored()) === null && (await writes()) === 0, 'Öffnen ohne gemerktes Spiel: direkt aufs Feld, nichts geschrieben');
  // Name vor dem ersten Zug: er kommt mit dem Zug in den Speicher
  await page.getByRole('button', { name: 'Spieler 1' }).click();
  await page.locator('input[maxlength="14"]').fill('Anna');
  await page.keyboard.press('Enter');
  const { half, r: r1 } = await g.first();
  check(half === null, 'eine einzelne aufgedeckte Karte schreibt nichts');
  check((await writes()) === 1 && r1.v === 1 && r1.memory.id === 'local=t1' && r1.names[0] === 'Anna', 'erster fertiger Zug: einmal geschrieben, samt Name');
  let turns = 1;
  while ((await stored()).found.filter(Boolean).length < 2) { await g.pair(); turns++; }
  await g.miss(); turns++;
  const before = await stored();
  check((await writes()) === turns, `${turns} fertige Züge = ${turns} Schreibvorgänge`);
  await g.click(2 * before.found.indexOf(0)); // halber Zug
  await wait(400);
  check(JSON.stringify(await stored()) === JSON.stringify(before) && (await g.open()).filter(Boolean).length === 5, 'halber Zug: Karte offen, Speicher unverändert');

  await page.reload();
  await g.ready();
  await offer.waitFor();
  const hint = await page.locator('.fixed.inset-0').innerText();
  check(hint.includes('2 von 4 Paaren gefunden'), 'nach dem Neuladen: Angebot mit «2 von 4 Paaren gefunden»');
  check((await resume.getAttribute('class')).includes('knopf-1') && (await fresh.count()) === 1, '«Spiel fortsetzen» als Hauptknopf, daneben «Neues Spiel»');
  check((await g.open()).every((o) => !o) && (await g.score()) === '0:0', 'ohne Klick wird nichts fortgesetzt');
  await resume.click();
  await offer.waitFor({ state: 'detached' });
  const shown = await g.tiles.evaluateAll((els) => els.map((el) => {
    const inner = el.firstElementChild;
    return { text: inner.innerText.trim(), by: inner.classList.contains('von-1') ? 1 : inner.classList.contains('von-2') ? 2 : 0 };
  }));
  const want = before.board.map((code) => {
    const by = before.found[code >> 1];
    return by ? { text: T1.pairs[code >> 1][code & 1 ? 'answer' : 'question'], by } : { text: '?', by: 0 };
  });
  check(JSON.stringify(shown) === JSON.stringify(want), 'gleiches Feld: gefundene Paare offen am alten Platz in der Farbe des Finders, der Rest verdeckt (auch die halb aufgedeckte Karte)');
  check((await g.score()) === before.scores.join(':'), `gleicher Punktestand (${before.scores.join(':')})`);
  check((await page.locator(`.spieler.dran-${before.turn}`).count()) === 1 && (await page.locator('.spieler[class*="dran-"]').count()) === 1, `gleicher Spieler am Zug (${before.turn})`);
  check((await page.getByRole('button', { name: 'Anna' }).count()) === 1, 'Name wieder da');
  check((await writes()) === 0 && JSON.stringify(await stored()) === JSON.stringify(before), 'Fortsetzen selbst schreibt nichts');
  // weiterspielen zählt auf dem alten Stand weiter
  const next = await g.pair();
  check(next.scores[before.turn - 1] === before.scores[before.turn - 1] + 1 && next.turn === before.turn && next.board.join() === before.board.join(), 'weiterspielen: Punkt für den Spieler am Zug, Feld bleibt');
  await g.pair();
  await page.getByText(/^Spiel beendet!$/).waitFor();
  check((await stored()) === null, 'Spielende: gemerktes Spiel entfernt');
  const standDone = await page.evaluate(() => JSON.parse(localStorage.getItem('mymemory_stand')));
  const standEntry = standDone && Object.values(standDone.sets || {})[0];
  check(standDone?.v === 1 && standEntry?.rounds === 1 && standEntry?.best === turns + 2, `Spielende: mymemory_stand speichert 1 Runde und ${turns + 2} Züge`);
  await page.reload();
  await g.ready();
  await wait(300);
  check(!(await offer.count()), 'danach kein Angebot mehr');

  // ---- Neues Spiel verwirft ----
  await g.first();
  await page.reload();
  await offer.waitFor();
  await fresh.click();
  await offer.waitFor({ state: 'detached' });
  check((await stored()) === null && (await g.open()).every((o) => !o) && (await g.score()) === '0:0', '«Neues Spiel» im Angebot: Stand verworfen, frisches Feld');
  await g.first();
  await page.getByRole('button', { name: 'Neues Spiel' }).click();
  check((await stored()) === null, '«Neues Spiel» im Spiel: Stand verworfen');

  // ---- Zurück zur Übersicht behält, ein anderes Memory bekommt kein Angebot ----
  const kept = (await g.first()).r;
  await page.getByRole('button', { name: /Übersicht/ }).first().click();
  await page.getByText('Meine Memories').first().waitFor();
  check(JSON.stringify(await stored()) === JSON.stringify(kept), 'mitten im Spiel zur Übersicht: Stand bleibt');
  await openAt('#local=t2');
  await wait(300);
  check(!(await offer.count()), 'anderes Memory: kein Angebot');
  await page.getByRole('button', { name: 'Neues Spiel' }).click();
  check(JSON.stringify(await stored()) === JSON.stringify(kept), 'dort «Neues Spiel» ohne Zug: das Spiel des ersten Memorys bleibt');
  await g.tiles.nth(0).click();
  await g.tiles.nth(1).click();
  const other = await until(async () => { const r = await stored(); return r && r.memory.id === 'local=t2' && r; });
  check(other.board.length === 4, 'erster Zug dort: das neuere Spiel ersetzt das ältere');
  // Ein zweiter Tab legt inzwischen sein Spiel ab: «Neues Spiel» hier lässt es stehen
  await page.evaluate(([key, v]) => localStorage.setItem(key, JSON.stringify(v)), [KEY, kept]);
  await page.getByRole('button', { name: 'Neues Spiel' }).click();
  check(JSON.stringify(await stored()) === JSON.stringify(kept), 'zweiter Tab: «Neues Spiel» löscht nicht dessen Spiel');

  // ---- Veraltet, fremde Version, geändertes Memory, Englisch ----
  const put = (value) => page.evaluate(([key, v]) => localStorage.setItem(key, JSON.stringify(v)), [KEY, value]);
  const offered = async (hash = '#local=t1') => { await openAt(hash); await wait(300); return (await offer.count()) > 0; };
  await put({ ...kept, at: Date.now() - 15 * 864e5 });
  check(!(await offered()), 'älter als 14 Tage: kein Angebot');
  await put({ ...kept, v: 2 });
  check(!(await offered()), 'unbekannte Version: kein Angebot');
  await put({ ...kept, at: Date.now() });
  check(await offered('#local=t1&l=en') && (await page.locator('.fixed.inset-0').innerText()).includes('pairs found') && (await resume.innerText()) === 'Continue game', 'englisch: «Continue game», «… pairs found»');
  await page.evaluate((store) => {
    store.memories[0].pairs[3].answer = 'quatre';
    localStorage.setItem('mymemory', JSON.stringify(store));
    localStorage.removeItem('mymemory_lang');
  }, STORE);
  check(!(await offered()), 'Memory inzwischen geändert: kein Angebot');

  // ---- Ohne MyPath hört das Spiel nicht auf `pause` ----
  await page.evaluate((key) => { localStorage.removeItem(key); window.postMessage({ mypath: 1, art: 'pause' }, '*'); }, KEY);
  check(await g.first().then(() => true, () => false), 'eigenständig: `pause` wird überhört, der Zug läuft fertig');
  await page.evaluate((key) => localStorage.removeItem(key), KEY); // gleiche Herkunft wie der Rahmen unten

  // ---- Eingebettet wie in MyPath: Speicher über Nachrichten, Pause ----
  await page.route('**/__rahmen.html', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><meta charset="utf-8"><script>
      window.nachrichten = [];
      addEventListener('message', (e) => { if (e.data && e.data.mypath === 1) nachrichten.push(e.data); });
    </script>`,
  }));
  const embed = async (daten) => {
    await page.goto('about:blank');
    await page.goto(base + '__rahmen.html');
    await page.evaluate((daten) => {
      // Der Name muss stehen, bevor der Rahmen entsteht: so reicht MyPath den Stand herein
      const f = Object.assign(document.createElement('iframe'), { id: 'app', width: 1000, height: 800 });
      f.name = JSON.stringify({ mypath: 1, daten });
      f.src = '/#local=t1';
      document.body.append(f);
    }, daten);
    const frame = await until(() => page.frames().find((f) => f.url().includes('#local=t1')));
    const sent = () => page.evaluate((key) => window.nachrichten.filter((n) => n.art === 'schreibe' && n.schluessel === key), KEY);
    const eg = game(frame, async () => { const s = await sent(); return s.length && s.at(-1).wert ? JSON.parse(s.at(-1).wert) : null; });
    await eg.ready();
    return { frame, sent, eg };
  };
  const daten = { mymemory: JSON.stringify(STORE), mymemory_zeit: '1.5' };
  let e = await embed(daten);
  check(await e.frame.evaluate(() => !!window.mySpeicher), 'im Rahmen liegt der Speicher bei MyPath (window.mySpeicher)');
  // Namen bleiben auf dem Gerät: MyPath verspricht, keine zu speichern
  await e.frame.getByRole('button', { name: 'Spieler 1' }).click();
  await e.frame.locator('input[maxlength="14"]').fill('Zoe');
  await e.frame.locator('input[maxlength="14"]').press('Enter');
  const versuche = () => page.evaluate(() => window.nachrichten.filter(n => n.art === 'versuch').map(n => n.richtig));
  check((await versuche()).length === 0, 'Öffnen und Namen setzen zählen im Fokus nicht');
  const nameless = (await e.eg.first()).r;
  const noName = async () => !(await page.evaluate(() => JSON.stringify(window.nachrichten))).includes('Zoe');
  check(nameless.names.join('|') === '|' && (await e.frame.getByRole('button', { name: 'Zoe' }).count()) === 1 && await noName(),
    'eingebettet: der Name steht im Spiel, aber in keiner Nachricht an MyPath');
  const post = (art) => page.evaluate((art) => document.getElementById('app').contentWindow.postMessage({ mypath: 1, art }, '*'), art);
  // zwei Karten ohne Paar offen, dann Pause: sie bleiben offen, der Zug wartet
  const atPause = await e.eg.round();
  const [a, b] = atPause.found.map((f, i) => (f ? -1 : i)).filter((i) => i >= 0);
  const openBefore = (await e.eg.open()).filter(Boolean).length;
  await e.eg.click(2 * a);
  await e.eg.click(2 * b + 1);
  await post('pause');
  const n = (await e.sent()).length;
  await wait(2500); // Aufdeckzeit 1.5 s
  check((await e.eg.open()).filter(Boolean).length === openBefore + 2 && (await e.sent()).length === n, '`pause`: die zwei Karten bleiben offen, nichts wird geschrieben');
  await post('weiter');
  const after = await until(async () => { const r = await e.eg.round(); return r.turn !== atPause.turn && r; });
  check((await e.eg.open()).filter(Boolean).length === openBefore && (await e.sent()).length === n + 1, '`weiter`: die Aufdeckzeit läuft neu, dann ist der andere dran');
  check((await e.frame.evaluate((key) => localStorage.getItem(key), KEY)) === null, 'eingebettet steht nichts im Browser-Speicher');
  check(await noName(), 'auch nach weiteren Zügen kein Name in den Nachrichten');
  const zuege = await versuche();
  check(zuege.length === 2 && zuege[1] === false, 'Fokus zählt den Fehlversuch nach der Pause genau einmal');
  const wert = (await e.sent()).at(-1).wert;
  // Fenster zu und wieder auf (auch auf einem anderen Gerät): MyPath reicht den Stand herein
  // Trüge der Wert doch einen Namen (hier von Hand eingesetzt), übernimmt ihn das Spiel eingebettet nicht
  e = await embed({ ...daten, [KEY]: JSON.stringify({ ...JSON.parse(wert), names: ['Fremd', ''] }) });
  const eOffer = e.frame.getByText('Ein Spiel läuft noch');
  await eOffer.waitFor();
  await e.frame.getByRole('button', { name: 'Spiel fortsetzen' }).click();
  await eOffer.waitFor({ state: 'detached' });
  check((await e.eg.score()) === after.scores.join(':') && (await e.frame.locator(`.spieler.dran-${after.turn}`).count()) === 1, 'eingebettet fortgesetzt: gleicher Stand, gleicher Spieler');
  check((await e.frame.getByRole('button', { name: 'Spieler 1' }).count()) === 1 && !(await e.frame.getByRole('button', { name: 'Fremd' }).count()),
    'eingebettet fortgesetzt: Namen kommen nie aus dem Stand');
  // fertig spielen: der Stand kommt aus dem hereingereichten Wert, bis der erste Zug schreibt
  let cur = after;
  while (cur) {
    const p = cur.found.indexOf(0);
    const left = cur.found.filter((f) => !f).length;
    const count = (await e.sent()).length;
    await e.eg.tiles.nth(cur.board.indexOf(2 * p)).click();
    await e.eg.tiles.nth(cur.board.indexOf(2 * p + 1)).click();
    const msg = await until(async () => { const s = await e.sent(); return s.length > count && s.at(-1); });
    cur = left === 1 ? null : JSON.parse(msg.wert);
    if (left === 1) check(msg.wert === null, 'eingebettet fertig gespielt: MyPath bekommt das Löschen (wert null)');
  }
  const paare = await versuche();
  check(paare.length === after.found.filter(f => !f).length && paare.every(v => v === true), 'Fokus zählt auch das letzte Paar und keine alten Züge');
  const standMsgs = await page.evaluate(() => window.nachrichten.filter((n) => n.art === 'schreibe' && n.schluessel === 'mymemory_stand'));
  const embStand = standMsgs.length ? JSON.parse(standMsgs.at(-1).wert) : null;
  const embEntry = embStand && Object.values(embStand.sets || {})[0];
  check(standMsgs.length === 1 && embEntry?.rounds === 1 && embEntry?.best >= T1.pairs.length, 'eingebettet fertig gespielt: mymemory_stand einmal an MyPath gemeldet');
  check(!(await page.evaluate(() => JSON.stringify(window.nachrichten))).includes('Fremd'), 'ein hereingereichter Name geht auch nicht zurück an MyPath');

  check(errors.length === 0, `keine Fehler in der Konsole${errors.length ? ': ' + errors.join(' | ') : ''}`);
  await browser.close();
  const ok = results.every(Boolean);
  console.log(ok ? 'ALLES OK' : 'FEHLGESCHLAGEN');
  process.exit(ok ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
