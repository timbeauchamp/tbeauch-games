# tbeauch-games

Static browser games, served by GitHub Pages at https://timbeauchamp.github.io/tbeauch-games/

| Game | Folder | Notes |
|---|---|---|
| Your Wordle | `your-wordle/` | `npm test` inside the folder (Node 18+) |
| Pac-Man Classic | `pac-man/` | |
| Lunar Lander | `lunarlander/` | `npm install && npm test` inside the folder (Jest) |

Each game's git history was merged in with `git subtree`, so `git log -- <folder>` shows its original commits. To add a game: new folder with an `index.html`, plus a link in the root `index.html`.
