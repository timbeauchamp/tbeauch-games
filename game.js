/* Baby Wordle game logic. Pure functions, no DOM. Works in browser and Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BabyWordle = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MIN_GUESSES = 6;

  // Keep only A-Z letters, uppercased. "Mary-Jane" -> "MARYJANE".
  function normalizeName(name) {
    return String(name == null ? '' : name).toUpperCase().replace(/[^A-Z]/g, '');
  }

  // 6 guesses minimum; longer names get one guess per letter plus one.
  function maxGuessesFor(length) {
    return Math.max(MIN_GUESSES, length + 1);
  }

  // Returns array of 'correct' | 'present' | 'absent', Wordle duplicate rules.
  function scoreGuess(guess, answer) {
    var g = normalizeName(guess), a = normalizeName(answer);
    if (g.length !== a.length) throw new Error('Guess length must match answer length');
    var result = new Array(g.length), remaining = {}, i;
    for (i = 0; i < g.length; i++) {
      if (g[i] === a[i]) result[i] = 'correct';
      else remaining[a[i]] = (remaining[a[i]] || 0) + 1;
    }
    for (i = 0; i < g.length; i++) {
      if (result[i]) continue;
      if (remaining[g[i]] > 0) { result[i] = 'present'; remaining[g[i]]--; }
      else result[i] = 'absent';
    }
    return result;
  }

  var RANK = { absent: 1, present: 2, correct: 3 };

  // Best status seen per letter across all scored guesses.
  function keyboardStatuses(guesses) {
    var map = {};
    guesses.forEach(function (row) {
      row.guess.split('').forEach(function (ch, i) {
        var s = row.result[i];
        if (!map[ch] || RANK[s] > RANK[map[ch]]) map[ch] = s;
      });
    });
    return map;
  }

  function createGame(name) {
    var answer = normalizeName(name);
    if (!answer) throw new Error('Baby name must contain at least one letter');
    var maxGuesses = maxGuessesFor(answer.length);
    var state = { guesses: [], current: '', status: 'playing', message: '' };

    function typeLetter(ch) {
      if (state.status !== 'playing') return false;
      ch = normalizeName(ch);
      if (ch.length !== 1 || state.current.length >= answer.length) return false;
      state.current += ch;
      state.message = '';
      return true;
    }
    function backspace() {
      if (state.status !== 'playing' || !state.current) return false;
      state.current = state.current.slice(0, -1);
      state.message = '';
      return true;
    }
    function submit() {
      if (state.status !== 'playing') return { ok: false, reason: 'over' };
      if (state.current.length < answer.length) {
        state.message = 'Not enough letters';
        return { ok: false, reason: 'short' };
      }
      var guess = state.current;
      if (state.guesses.some(function (r) { return r.guess === guess; })) {
        state.message = 'Already guessed';
        return { ok: false, reason: 'duplicate' };
      }
      var result = scoreGuess(guess, answer);
      state.guesses.push({ guess: guess, result: result });
      state.current = '';
      state.message = '';
      if (guess === answer) state.status = 'won';
      else if (state.guesses.length >= maxGuesses) state.status = 'lost';
      return { ok: true, result: result, status: state.status };
    }

    return {
      answer: answer, length: answer.length, maxGuesses: maxGuesses, state: state,
      typeLetter: typeLetter, backspace: backspace, submit: submit,
      keyboard: function () { return keyboardStatuses(state.guesses); }
    };
  }

  return {
    MIN_GUESSES: MIN_GUESSES, normalizeName: normalizeName, maxGuessesFor: maxGuessesFor,
    scoreGuess: scoreGuess, keyboardStatuses: keyboardStatuses, createGame: createGame
  };
});
