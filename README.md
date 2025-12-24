# Pac-Man Classic

A recreation of the classic Pac-Man arcade game using HTML5, CSS, and vanilla JavaScript.

## Features

- Classic Pac-Man gameplay with maze, pellets, and power pellets
- Four ghosts with different AI behaviors:
  - **Blinky** (Red) - Directly chases Pac-Man
  - **Pinky** (Pink) - Tries to ambush by targeting ahead of Pac-Man
  - **Inky** (Cyan) - Uses complex targeting based on Pac-Man's position
  - **Clyde** (Orange) - Chases when far, scatters when close
- Power pellets that allow Pac-Man to eat ghosts temporarily
- Score tracking and lives system
- Generated sound effects using Web Audio API (no external audio files needed)
- Responsive canvas-based graphics

## How to Play

1. **Start a local web server** in the project directory:
   ```bash
   python3 -m http.server 8080
   ```
   
2. **Open your browser** and navigate to:
   ```
   http://localhost:8080
   ```

3. **Controls:**
   - **Arrow Keys** - Move Pac-Man (Up, Down, Left, Right)
   - **SPACE** - Start/Restart game

4. **Objective:**
   - Eat all the pellets to win
   - Avoid the ghosts or you'll lose a life
   - Collect power pellets (large dots) to temporarily turn ghosts blue
   - While ghosts are blue, you can eat them for bonus points

## Scoring

- Small pellet: 10 points
- Power pellet: 50 points
- Eating a ghost: 200 points

## Technical Details

- **No external dependencies** - Pure HTML5, CSS3, and ES6 JavaScript
- **Canvas rendering** - Smooth 60 FPS gameplay
- **Web Audio API** - Procedurally generated sound effects
- **Modular code structure** - Well-commented and maintainable

## Files

- `index.html` - Main HTML structure
- `style.css` - Styling and layout
- `game.js` - Complete game logic and rendering

## Browser Compatibility

Works on any modern browser that supports HTML5 Canvas and Web Audio API. Tested on latest Chrome.

## Game Architecture

The game consists of several key classes:

- **AudioSystem** - Handles all sound generation using Web Audio API
- **Player** - Pac-Man character with movement and collision detection
- **Ghost** - Enemy ghosts with AI behaviors (chase, scatter, scared modes)
- **Game** - Main game controller handling state, updates, and rendering

The game loop runs at 60 FPS using `requestAnimationFrame` for smooth animation.

## Development

The code is extensively commented for maintainability. Each function includes JSDoc-style comments explaining its purpose and behavior.

Enjoy playing Pac-Man! 🎮👾
