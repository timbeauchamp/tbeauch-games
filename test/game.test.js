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
