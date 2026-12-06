(function () {
  'use strict';
  var W = window.BabyWordle;
  var game;
  var cfg = W.parseConfig(window.location.search, {
    name: window.BABY_NAME, title: window.GAME_TITLE || 'Your Wordle',
    hint: window.GAME_HINT, win: window.GAME_WIN
  });
  document.title = cfg.title;
  document.getElementById('title').textContent = cfg.title;
  if (cfg.hint) { var hintEl = document.getElementById('hint'); hintEl.textContent = cfg.hint; hintEl.hidden = false; }
  try {
    game = W.createGame(cfg.name);
  } catch (err) {
    document.getElementById('board').textContent = 'Setup problem: ' + err.message;
    return;
  }
  var boardEl = document.getElementById('board');
  var kbEl = document.getElementById('keyboard');
  var toastEl = document.getElementById('toast');
  var resultEl = document.getElementById('result');
  var toastTimer;

  document.documentElement.style.setProperty('--cols', game.length);
  document.documentElement.style.setProperty('--rows', game.maxGuesses);
  var ROWS = ['QWERTYUIOP', 'ASDFGHJKL', '+ZXCVBNM-'];

  function toast(msg, ms) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 1500);
  }

  function buildBoard() {
    boardEl.innerHTML = '';
    for (var r = 0; r < game.maxGuesses; r++) {
      var row = document.createElement('div');
      row.className = 'row'; row.setAttribute('role', 'row');
      for (var c = 0; c < game.length; c++) {
        var t = document.createElement('div'); t.className = 'tile'; row.appendChild(t);
      }
      boardEl.appendChild(row);
    }
  }

  function buildKeyboard() {
    kbEl.innerHTML = '';
    ROWS.forEach(function (letters) {
      var row = document.createElement('div'); row.className = 'krow';
      letters.split('').forEach(function (ch) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'key';
        if (ch === '+') { b.textContent = 'Enter'; b.dataset.key = 'Enter'; b.className += ' wide'; }
        else if (ch === '-') { b.textContent = '⌫'; b.dataset.key = 'Backspace'; b.className += ' wide'; b.setAttribute('aria-label', 'Backspace'); }
        else { b.textContent = ch; b.dataset.key = ch; }
        row.appendChild(b);
      });
      kbEl.appendChild(row);
    });
  }

  var busy = false;      // true while a freshly submitted row is flipping
  var REVEAL_MS = 250;

  function revealTime() { return (game.length - 1) * REVEAL_MS + 550; }

  function render() {
    var rows = boardEl.children, s = game.state;
    var flipRow = busy ? s.guesses.length - 1 : -1;
    for (var r = 0; r < rows.length; r++) {
      var tiles = rows[r].children;
      for (var c = 0; c < tiles.length; c++) {
        var t = tiles[c], letter = '', cls = 'tile';
        if (r < s.guesses.length) {
          letter = s.guesses[r].guess[c]; cls += ' ' + s.guesses[r].result[c];
          if (r === flipRow) { cls += ' flip'; t.style.setProperty('--i', c); }
        } else if (r === s.guesses.length && s.status === 'playing' && c < s.current.length) { letter = s.current[c]; cls += ' filled'; }
        t.className = cls; t.textContent = letter;
        t.setAttribute('aria-label', letter ? letter + (r < s.guesses.length ? ', ' + s.guesses[r].result[c] : '') : 'empty');
      }
    }
    // Hold back keyboard colors and the result line until the flip finishes.
    var shown = busy ? s.guesses.slice(0, -1) : s.guesses;
    var ks = W.keyboardStatuses(shown);
    Array.prototype.forEach.call(kbEl.querySelectorAll('.key'), function (k) {
      var st = ks[k.dataset.key];
      k.className = 'key' + (k.dataset.key.length > 1 ? ' wide' : '') + (st ? ' ' + st : '');
    });
    if (!busy && s.status === 'won') {
      resultEl.hidden = false;
      resultEl.textContent = (cfg.win || 'You got it! 🎉') + ' ' + game.answer + ' in ' + s.guesses.length + '/' + game.maxGuesses;
    } else if (!busy && s.status === 'lost') {
      resultEl.hidden = false;
      resultEl.textContent = 'The answer was ' + game.answer;
    }
  }

  function handle(key) {
    var s = game.state;
    if (s.status !== 'playing' || busy) return;
    if (key === 'Enter') {
      var res = game.submit();
      if (!res.ok) {
        toast(s.message);
        var row = boardEl.children[s.guesses.length];
        row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake');
      } else {
        busy = true;
        render();
        setTimeout(function () {
          busy = false;
          render();
          if (res.status === 'won') {
            boardEl.children[s.guesses.length - 1].classList.add('win');
            Array.prototype.forEach.call(boardEl.children[s.guesses.length - 1].children, function (t, i) { t.style.setProperty('--i', i); });
            toast(['Genius!', 'Magnificent!', 'Impressive!', 'Splendid!', 'Great!', 'Phew!'][Math.min(s.guesses.length - 1, 5)], 2500);
          } else if (res.status === 'lost') toast(game.answer, 4000);
        }, revealTime());
        return;
      }
    } else if (key === 'Backspace') game.backspace();
    else if (/^[a-zA-Z]$/.test(key)) game.typeLetter(key);
    render();
  }

  kbEl.addEventListener('click', function (e) {
    var b = e.target.closest('.key'); if (b) handle(b.dataset.key);
  });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' && e.target.tagName === 'BUTTON') e.preventDefault();
    handle(e.key);
  });

  buildBoard(); buildKeyboard(); render();
  window.__game = game; // handy for debugging/e2e
})();
