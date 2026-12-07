# Your Wordle

A configurable Wordle-style guessing game. The answer is currently a baby's name; other configurations are planned. Single static page, no build, no dependencies.

## Change the name
Edit `window.BABY_NAME` near the bottom of `index.html` (default: "Einstein"). It is used when no valid name is in the URL. Names must be 2-15 letters (spaces, hyphens and apostrophes are ignored); the board width is the name length.

## Guess count
`max(6, letters + 1)`: 6 guesses for names up to 5 letters, then one more per extra letter (a 12-letter name gets 13). Change `maxGuessesFor` in `game.js` to tune. Guesses are not checked against a dictionary.

## Run locally
    python3 -m http.server 8000   # then open http://localhost:8000
    npm test                      # unit tests (Node's built-in runner, Node 18+)

## Files
- `game.js` – pure game logic (scoring with correct duplicate-letter handling, state, win/lose); tested in `test/game.test.js`
- `app.js` – DOM, on-screen and physical keyboard
- `style.css` – classic Wordle colors (visual redesign planned)

Deploy by serving the folder as-is (e.g. GitHub Pages).

## Name via URL
`index.html?n=<name>` where the name is ROT13'd then URL-encoded, e.g. `index.html?n=Znel%20Wnar` plays "Mary Jane". Missing or invalid values fall back to `window.BABY_NAME`. Open `make-link.html` (or tap the faint ✎ in the top-right corner of the game) to generate a link from a plain name (note: ROT13 only obscures, it isn't real security).

## Limits
Names must be 2-15 letters. A URL name outside that range is ignored (falls back to the default); an out-of-range hardcoded name shows a setup message instead of a board. Guesses are `max(6, letters + 1)`, so 6-16. Tile size shrinks to fit both screen width and height.

## Options in the link
All values are ROT13'd then URL-encoded (use `make-link.html`): `n` answer, `t` title (max 40 chars), `h` hint line (max 120), `w` win message (max 120). All optional; `?n=` only links keep working. Defaults live in `index.html` (`BABY_NAME`, `GAME_TITLE`, `GAME_HINT`, `GAME_WIN`). Text is shown as plain text, never HTML.
