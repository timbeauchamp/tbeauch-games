const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../game.js');

test('normalizeName strips non-letters and uppercases', () => {
  assert.equal(G.normalizeName('Mary-Jane'), 'MARYJANE');
  assert.equal(G.normalizeName(" o'Brien "), 'OBRIEN');
  assert.equal(G.normalizeName(null), '');
});

test('maxGuessesFor scales with length, min 6', () => {
  assert.equal(G.maxGuessesFor(3), 6);
  assert.equal(G.maxGuessesFor(5), 6);
  assert.equal(G.maxGuessesFor(6), 7);
  assert.equal(G.maxGuessesFor(12), 13);
});

test('scoreGuess: all correct / all absent', () => {
  assert.deepEqual(G.scoreGuess('EMMA', 'EMMA'), Array(4).fill('correct'));
  assert.deepEqual(G.scoreGuess('ZZZZ', 'EMMA'), Array(4).fill('absent'));
});

test('scoreGuess: present letters', () => {
  assert.deepEqual(G.scoreGuess('MEAM', 'EMMA'), ['present', 'present', 'present', 'present']);
});

test('scoreGuess: duplicate in guess, single in answer', () => {
  // answer ABLE has one L; in LULL the exact L at index 2 wins, others absent
  assert.deepEqual(G.scoreGuess('LULL', 'ABLE'), ['absent', 'absent', 'correct', 'absent']);
  // no exact match: only the first L is 'present'
  assert.deepEqual(G.scoreGuess('LLXX', 'ABLE'), ['present', 'absent', 'absent', 'absent']);
});

test('scoreGuess: extra duplicate marked absent', () => {
  // answer ABBY, guess BOBB: pos2 B correct; pos0 B present (1 left); pos3 B absent
  assert.deepEqual(G.scoreGuess('BOBB', 'ABBY'), ['present', 'absent', 'correct', 'absent']);
});

test('scoreGuess: correct takes priority over earlier present', () => {
  // answer EMMA, guess MMMM: positions 1,2 correct; 0 and 3 absent
  assert.deepEqual(G.scoreGuess('MMMM', 'EMMA'), ['absent', 'correct', 'correct', 'absent']);
});

test('scoreGuess is case-insensitive and rejects length mismatch', () => {
  assert.deepEqual(G.scoreGuess('emma', 'EMMA'), Array(4).fill('correct'));
  assert.throws(() => G.scoreGuess('EM', 'EMMA'));
});

test('keyboardStatuses keeps best status per letter', () => {
  const m = G.keyboardStatuses([
    { guess: 'MEAM', result: G.scoreGuess('MEAM', 'EMMA') },
    { guess: 'EMMA', result: G.scoreGuess('EMMA', 'EMMA') },
  ]);
  assert.equal(m.E, 'correct');
  assert.equal(m.A, 'correct');
  const n = G.keyboardStatuses([{ guess: 'ZEMA', result: G.scoreGuess('ZEMA', 'EMMA') }]);
  assert.equal(n.Z, 'absent');
});

test('createGame rejects empty names and sizes board', () => {
  assert.throws(() => G.createGame('123'));
  const g = G.createGame('Alexandria');
  assert.equal(g.length, 10);
  assert.equal(g.maxGuesses, 11);
  assert.equal(g.answer, 'ALEXANDRIA');
});

function typeWord(g, w) { w.split('').forEach(c => g.typeLetter(c)); }

test('typing, backspace, length cap', () => {
  const g = G.createGame('Emma');
  typeWord(g, 'emmaxx');
  assert.equal(g.state.current, 'EMMA');
  assert.equal(g.backspace(), true);
  assert.equal(g.state.current, 'EMM');
  assert.equal(g.typeLetter('1'), false);
  assert.equal(g.typeLetter('ab'), false);
  g.backspace(); g.backspace(); g.backspace();
  assert.equal(g.backspace(), false);
});

test('submit too short does nothing', () => {
  const g = G.createGame('Emma');
  typeWord(g, 'EM');
  const r = g.submit();
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'short');
  assert.equal(g.state.guesses.length, 0);
  assert.equal(g.state.current, 'EM');
  assert.equal(g.state.message, 'Not enough letters');
});

test('duplicate guess rejected and does not use a turn', () => {
  const g = G.createGame('Emma');
  typeWord(g, 'ABCD'); g.submit();
  typeWord(g, 'ABCD');
  const r = g.submit();
  assert.equal(r.reason, 'duplicate');
  assert.equal(g.state.guesses.length, 1);
});

test('non-dictionary guesses are accepted', () => {
  const g = G.createGame('Emma');
  typeWord(g, 'QQQQ');
  assert.equal(g.submit().ok, true);
});

test('winning ends the game', () => {
  const g = G.createGame('Emma');
  typeWord(g, 'EMMA');
  const r = g.submit();
  assert.equal(r.status, 'won');
  assert.equal(g.state.status, 'won');
  assert.equal(g.typeLetter('A'), false);
  assert.equal(g.submit().reason, 'over');
});

test('losing after max guesses', () => {
  const g = G.createGame('Emma');
  const wrong = ['AAAA', 'BBBB', 'CCCC', 'DDDD', 'FFFF', 'GGGG'];
  wrong.forEach((w, i) => {
    assert.equal(g.state.status, 'playing');
    typeWord(g, w);
    g.submit();
  });
  assert.equal(g.state.status, 'lost');
  assert.equal(g.state.guesses.length, 6);
  assert.equal(g.typeLetter('A'), false);
});

test('winning on the last guess is a win', () => {
  const g = G.createGame('Emma');
  ['AAAA', 'BBBB', 'CCCC', 'DDDD', 'FFFF', 'EMMA'].forEach(w => { typeWord(g, w); g.submit(); });
  assert.equal(g.state.status, 'won');
});

test('long name gets more guesses', () => {
  const g = G.createGame('Maximilianus'); // 12 letters
  assert.equal(g.maxGuesses, 13);
});

test('game keyboard() reflects guesses', () => {
  const g = G.createGame('Emma');
  typeWord(g, 'MEAZ'); g.submit();
  const k = g.keyboard();
  assert.equal(k.Z, 'absent');
  assert.equal(k.M, 'present');
});

test('rot13 is its own inverse, keeps case and non-letters', () => {
  assert.equal(G.rot13('Emma'), 'Rzzn');
  assert.equal(G.rot13(G.rot13('Mary-Jane O\'Brien 42')), 'Mary-Jane O\'Brien 42');
  assert.equal(G.rot13('abcxyzABCXYZ'), 'nopklmNOPKLM');
  assert.equal(G.rot13(null), '');
});

test('encodeNameParam: rot13 then URL-encode', () => {
  assert.equal(G.encodeNameParam('Emma'), 'Rzzn');
  assert.equal(G.encodeNameParam('Mary Jane'), 'Znel%20Wnar');
  assert.equal(G.encodeNameParam('Zoë'), 'Mb%C3%AB'); // non-ASCII is percent-encoded, left unrotated
});

test('decodeNameParam decodes URL-encoding then rot13', () => {
  assert.equal(G.decodeNameParam('?n=Rzzn'), 'EMMA');
  assert.equal(G.decodeNameParam('?n=rzzn'), 'EMMA');          // mixed/lower case
  assert.equal(G.decodeNameParam('?n=Znel%20Wnar'), 'MARYJANE'); // %20 and space dropped
  assert.equal(G.decodeNameParam('?n=Znel-Wnar'), 'MARYJANE');   // hyphen dropped
  assert.equal(G.decodeNameParam('?x=1&n=Rzzn&y=2'), 'EMMA');
  assert.equal(G.decodeNameParam('n=Rzzn'), 'EMMA');             // no leading ?
});

test('decodeNameParam round-trips with encodeNameParam', () => {
  ['Emma', 'Maximilianus', 'Zoë-Ann', "D'Arcy"].forEach(n => {
    assert.equal(G.decodeNameParam('?n=' + G.encodeNameParam(n)), G.normalizeName(n));
  });
});

test('decodeNameParam returns null for absent/empty/invalid', () => {
  assert.equal(G.decodeNameParam(''), null);
  assert.equal(G.decodeNameParam(undefined), null);
  assert.equal(G.decodeNameParam('?foo=bar'), null);
  assert.equal(G.decodeNameParam('?n='), null);
  assert.equal(G.decodeNameParam('?n=1234'), null);
  assert.doesNotThrow(() => G.decodeNameParam('?n=%E0%A4%A')); // malformed escape must not throw
});

test('decodeNameParam supports a custom key', () => {
  assert.equal(G.decodeNameParam('?baby=Rzzn', 'baby'), 'EMMA');
  assert.equal(G.decodeNameParam('?baby=Rzzn'), null);
});

test('name length limits', () => {
  assert.equal(G.MIN_NAME_LENGTH, 2);
  assert.equal(G.MAX_NAME_LENGTH, 15);
  assert.equal(G.isValidName('A'), false);
  assert.equal(G.isValidName('Al'), true);
  assert.equal(G.isValidName('A'.repeat(15)), true);
  assert.equal(G.isValidName('A'.repeat(16)), false);
  assert.equal(G.isValidName('1-2'), false);
});

test('createGame enforces limits; guesses at the extremes', () => {
  assert.throws(() => G.createGame('A'), /2-15/);
  assert.throws(() => G.createGame('A'.repeat(16)), /2-15/);
  assert.equal(G.createGame('Al').maxGuesses, 6);
  assert.equal(G.createGame('A'.repeat(15)).maxGuesses, 16);
});

test('decodeNameParam rejects out-of-range names (falls back)', () => {
  assert.equal(G.decodeNameParam('?n=' + G.encodeNameParam('A')), null);
  assert.equal(G.decodeNameParam('?n=' + G.encodeNameParam('A'.repeat(16))), null);
  assert.equal(G.decodeNameParam('?n=' + G.encodeNameParam('Al')), 'AL');
  assert.equal(G.decodeNameParam('?n=' + G.encodeNameParam('A'.repeat(15))), 'A'.repeat(15));
});

test('default name Einstein: 8 letters, 9 guesses', () => {
  const g = G.createGame('Einstein');
  assert.equal(g.answer, 'EINSTEIN');
  assert.equal(g.maxGuesses, 9);
  assert.deepEqual(G.scoreGuess('EINSTEIN', 'EINSTEIN'), Array(8).fill('correct'));
  // two E's and two I's/N's: duplicate handling
  assert.deepEqual(G.scoreGuess('EEEEEEEE', 'EINSTEIN'), ['correct','absent','absent','absent','absent','correct','absent','absent']);
});

test('decodeTextParam decodes, cleans, truncates', () => {
  const enc = t => G.encodeNameParam(t);
  assert.equal(G.decodeTextParam('?t=' + enc('Baby Wordle'), 't', 40), 'Baby Wordle');
  assert.equal(G.decodeTextParam('?h=' + enc("Hint:  born\tin\n2026 😀"), 'h', 120), 'Hint: born in 2026 😀');
  assert.equal(G.decodeTextParam('?t=' + enc('x'.repeat(100)), 't', 10), 'x'.repeat(10));
  assert.equal(G.decodeTextParam('?t=' + enc('😀'.repeat(5)), 't', 3), '😀😀😀'); // by character, not UTF-16 unit
  assert.equal(G.decodeTextParam('?t=', 't', 40), null);
  assert.equal(G.decodeTextParam('?t=%20%20', 't', 40), null);
  assert.equal(G.decodeTextParam('', 't', 40), null);
  assert.equal(G.decodeTextParam('?other=1', 't', 40), null);
  assert.doesNotThrow(() => G.decodeTextParam('?t=%E0%A4%A', 't', 40));
});

test('decodeTextParam keeps HTML as inert text (app uses textContent)', () => {
  assert.equal(G.decodeTextParam('?t=' + G.encodeNameParam('<b>hi</b>'), 't', 40), '<b>hi</b>');
});

test('parseConfig: params override, defaults fill gaps', () => {
  const d = { name: 'Einstein', title: 'Your Wordle', hint: '', win: '' };
  assert.deepEqual(G.parseConfig('', d), d);
  const q = '?n=Rzzn&t=' + G.encodeNameParam('Baby Wordle') + '&h=' + G.encodeNameParam('Hint!') + '&w=' + G.encodeNameParam('Yay');
  assert.deepEqual(G.parseConfig(q, d), { name: 'EMMA', title: 'Baby Wordle', hint: 'Hint!', win: 'Yay' });
});

test('parseConfig: old ?n= links still work; bad name falls back, other options survive', () => {
  const d = { name: 'Einstein', title: 'T', hint: '', win: '' };
  assert.equal(G.parseConfig('?n=Rzzn', d).name, 'EMMA');
  assert.equal(G.parseConfig('?n=Rzzn', d).title, 'T');
  const c = G.parseConfig('?n=!&h=' + G.encodeNameParam('Hi'), d);
  assert.equal(c.name, 'Einstein');
  assert.equal(c.hint, 'Hi');
});

test('buildQuery round-trips through parseConfig and omits empties', () => {
  assert.equal(G.buildQuery({ name: 'Emma' }), '?n=Rzzn');
  assert.equal(G.buildQuery({}), '');
  assert.equal(G.buildQuery({ name: '  ', title: '' }), '');
  const cfg = { name: 'Mary Jane', title: 'Baby Wordle: Mary & Jane', hint: 'Born 12/6?', win: "She's here! 🎉" };
  const back = G.parseConfig(G.buildQuery(cfg), {});
  assert.deepEqual(back, { name: 'MARYJANE', title: cfg.title, hint: cfg.hint, win: cfg.win });
});

test('game page has a hidden customize link that reveals nothing', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const m = html.match(/<a id="customize"[^>]*>/);
  assert.ok(m, 'customize link missing');
  assert.match(m[0], /href="make-link\.html"/); // plain link, no params, so no name leak
  assert.match(m[0], /tabindex="-1"/);          // not focusable, so Enter keeps submitting guesses
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'make-link.html')));
});
