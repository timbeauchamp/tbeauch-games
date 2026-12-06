/* Your Wordle game logic. Pure functions, no DOM. Works in browser and Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BabyWordle = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MIN_GUESSES = 6;
  var MIN_NAME_LENGTH = 2;   // a 1-letter "name" is trivially guessable
  var MAX_NAME_LENGTH = 15;  // keeps tiles legible on a 320px-wide phone

  // Keep only A-Z letters, uppercased. "Mary-Jane" -> "MARYJANE".
  function normalizeName(name) {
    return String(name == null ? '' : name).toUpperCase().replace(/[^A-Z]/g, '');
  }

  // 6 guesses minimum; longer names get one guess per letter plus one.
  function isValidName(name) {
    var n = normalizeName(name).length;
    return n >= MIN_NAME_LENGTH && n <= MAX_NAME_LENGTH;
  }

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

  // ROT13 on A-Z/a-z only; everything else passes through unchanged.
  function rot13(str) {
    return String(str == null ? '' : str).replace(/[a-z]/gi, function (c) {
      var base = c <= 'Z' ? 65 : 97;
      return String.fromCharCode((c.charCodeAt(0) - base + 13) % 26 + base);
    });
  }

  // Build the obscured query value: ROT13 then URL-encode.
  function encodeNameParam(name) { return encodeURIComponent(rot13(name)); }

  // Read ?n=<rot13+urlencoded name> from a query string. Returns the plain name,
  // or null if absent/invalid/malformed (caller falls back to the hardcoded name).
  function decodeNameParam(search, key) {
    key = key || 'n';
    try {
      var raw = new URLSearchParams(search || '').get(key); // URL-decodes
      if (raw == null) return null;
      var name = normalizeName(rot13(raw));
      return isValidName(name) ? name : null;
    } catch (e) { return null; }
  }

  var TEXT_LIMITS = { t: 40, h: 120, w: 120 }; // title, hint, win message

  // Read a free-text option (ROT13 + URL-encoded). Control chars removed, whitespace
  // collapsed, truncated to max. Returns null if absent or empty after cleaning.
  function decodeTextParam(search, key, max) {
    try {
      var raw = new URLSearchParams(search || '').get(key);
      if (raw == null) return null;
      var text = rot13(raw).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!text) return null;
      return Array.from(text).slice(0, max || 120).join('');
    } catch (e) { return null; }
  }

  // Full config from the query string; missing/invalid values come from defaults.
  // Params: n=name, t=title, h=hint, w=win message (all ROT13 + URL-encoded).
  function parseConfig(search, defaults) {
    defaults = defaults || {};
    return {
      name: decodeNameParam(search) || defaults.name || '',
      title: decodeTextParam(search, 't', TEXT_LIMITS.t) || defaults.title || '',
      hint: decodeTextParam(search, 'h', TEXT_LIMITS.h) || defaults.hint || '',
      win: decodeTextParam(search, 'w', TEXT_LIMITS.w) || defaults.win || ''
    };
  }

  // Build a query string from plain values (inverse of parseConfig). Empty values omitted.
  function buildQuery(cfg) {
    var parts = [];
    [['n', cfg.name], ['t', cfg.title], ['h', cfg.hint], ['w', cfg.win]].forEach(function (kv) {
      if (kv[1] && String(kv[1]).trim()) parts.push(kv[0] + '=' + encodeNameParam(String(kv[1]).trim()));
    });
    return parts.length ? '?' + parts.join('&') : '';
  }

  function createGame(name) {
    var answer = normalizeName(name);
    if (!isValidName(answer)) {
      throw new Error('Baby name must be ' + MIN_NAME_LENGTH + '-' + MAX_NAME_LENGTH + ' letters (got ' + answer.length + ')');
    }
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
    MIN_GUESSES: MIN_GUESSES, MIN_NAME_LENGTH: MIN_NAME_LENGTH, MAX_NAME_LENGTH: MAX_NAME_LENGTH, isValidName: isValidName, normalizeName: normalizeName, maxGuessesFor: maxGuessesFor,
    scoreGuess: scoreGuess, rot13: rot13, encodeNameParam: encodeNameParam, decodeNameParam: decodeNameParam, decodeTextParam: decodeTextParam, parseConfig: parseConfig, buildQuery: buildQuery, TEXT_LIMITS: TEXT_LIMITS, keyboardStatuses: keyboardStatuses, createGame: createGame
  };
});
