# Baby Wordle

A Wordle-style guessing game where the answer is a baby's name. Single static page, no build, no dependencies.

## Change the name
Edit `window.BABY_NAME` near the bottom of `index.html`. Letters only (spaces, hyphens and apostrophes are ignored). The board width is the name's length.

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
`index.html?n=<name>` where the name is ROT13'd then URL-encoded, e.g. `index.html?n=Znel%20Wnar` plays "Mary Jane". Missing or invalid values fall back to `window.BABY_NAME`. Open `make-link.html` to generate a link from a plain name (note: ROT13 only obscures, it isn't real security).
