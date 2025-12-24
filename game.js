/**
 * Pac-Man Classic Game
 * A recreation of the classic arcade game using HTML5 Canvas and vanilla JavaScript
 */

// ============================================================================
// GAME CONSTANTS AND CONFIGURATION
// ============================================================================

const TILE_SIZE = 24; // Size of each grid tile in pixels
const GAME_WIDTH = 28; // Grid width in tiles
const GAME_HEIGHT = 31; // Grid height in tiles

// Game speed and timing
const FPS = 60;
const PLAYER_SPEED = 2.0;
const GHOST_SPEED = 2;
const SCARED_GHOST_SPEED = 1.5;
const POWER_PELLET_DURATION = 8000; // 8 seconds
const GHOST_FLASH_TIME = 2000; // Flash for last 2 seconds

// Scoring
const PELLET_SCORE = 10;
const POWER_PELLET_SCORE = 50;
const GHOST_SCORE = 200;

// Ghost colors
const GHOST_COLORS = ['#FF0000', '#FFB8FF', '#00FFFF', '#FFB852'];
const GHOST_NAMES = ['Blinky', 'Pinky', 'Inky', 'Clyde'];

// Classic Pac-Man maze layout (0 = wall, 1 = pellet, 2 = power pellet, 3 = empty path)
const MAZE = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,1,1,1,1,1,1,1,1,1,1,1,1,0],
    [0,1,0,0,0,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,0,1,0],
    [0,2,0,0,0,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,0,2,0],
    [0,1,0,0,0,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,0,1,0],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
    [0,1,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,1,0],
    [0,1,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,1,0],
    [0,1,1,1,1,1,1,0,0,1,1,1,1,0,0,1,1,1,1,0,0,1,1,1,1,1,1,0],
    [0,0,0,0,0,0,1,0,0,0,0,0,3,0,0,3,0,0,0,0,0,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,1,0,0,0,0,0,3,0,0,3,0,0,0,0,0,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,1,0,0,3,3,3,3,3,3,3,3,3,3,0,0,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,1,0,0,3,0,0,0,0,0,0,0,0,3,0,0,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,1,0,0,3,0,0,0,0,0,0,0,0,3,0,0,1,0,0,0,0,0,0],
    [3,3,3,3,3,3,1,3,3,3,0,0,0,0,0,0,0,0,3,3,3,1,3,3,3,3,3,3],
    [0,0,0,0,0,0,1,0,0,3,0,0,0,0,0,0,0,0,3,0,0,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,1,0,0,3,0,0,0,0,0,0,0,0,3,0,0,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,1,0,0,3,3,3,3,3,3,3,3,3,3,0,0,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,1,0,0,3,0,0,0,0,0,0,0,0,3,0,0,1,0,0,0,0,0,0],
    [0,0,0,0,0,0,1,0,0,3,0,0,0,0,0,0,0,0,3,0,0,1,0,0,0,0,0,0],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,1,1,1,1,1,1,1,1,1,1,1,1,0],
    [0,1,0,0,0,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,0,1,0],
    [0,1,0,0,0,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,0,1,0],
    [0,2,1,1,0,0,1,1,1,1,1,1,1,3,3,1,1,1,1,1,1,1,0,0,1,1,2,0],
    [0,0,0,1,0,0,1,0,0,1,0,0,0,0,0,0,0,0,1,0,0,1,0,0,1,0,0,0],
    [0,0,0,1,0,0,1,0,0,1,0,0,0,0,0,0,0,0,1,0,0,1,0,0,1,0,0,0],
    [0,1,1,1,1,1,1,0,0,1,1,1,1,0,0,1,1,1,1,0,0,1,1,1,1,1,1,0],
    [0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0],
    [0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
];

// ============================================================================
// AUDIO SYSTEM - Web Audio API for sound generation
// ============================================================================

class AudioSystem {
    constructor() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.sounds = {};
        this.enabled = true;
    }

    /**
     * Play a simple beep sound (for pellet eating)
     */
    playPelletSound() {
        if (!this.enabled) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = 400;
        oscillator.type = 'square';
        
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.1);
    }

    /**
     * Play a power pellet sound (deeper, longer tone)
     */
    playPowerPelletSound() {
        if (!this.enabled) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = 200;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }

    /**
     * Play ghost eating sound (rising pitch)
     */
    playEatGhostSound() {
        if (!this.enabled) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.3);
        oscillator.type = 'sawtooth';
        
        gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }

    /**
     * Play death sound (descending pitch)
     */
    playDeathSound() {
        if (!this.enabled) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.5);
        oscillator.type = 'sawtooth';
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.5);
    }

    /**
     * Play victory sound (happy ascending tones)
     */
    playVictorySound() {
        if (!this.enabled) return;
        
        const notes = [262, 330, 392, 523]; // C, E, G, C
        notes.forEach((freq, i) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = freq;
            oscillator.type = 'sine';
            
            const startTime = this.audioContext.currentTime + (i * 0.15);
            gainNode.gain.setValueAtTime(0.2, startTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + 0.2);
        });
    }
}

// ============================================================================
// GAME ENTITIES
// ============================================================================

/**
 * Player class - represents Pac-Man
 */
class Player {
    constructor(x, y) {
        this.startX = x;
        this.startY = y;
        this.x = x;
        this.y = y;
        this.direction = { x: 0, y: 0 };
        this.nextDirection = { x: 0, y: 0 };
        this.speed = PLAYER_SPEED;
        this.mouthAngle = 0;
        this.mouthOpening = true;
    }

    /**
     * Reset player to starting position
     */
    reset() {
        this.x = this.startX;
        this.y = this.startY;
        this.direction = { x: 0, y: 0 };
        this.nextDirection = { x: 0, y: 0 };
    }

    /**
     * Update player position and animation
     */
    update(maze) {
        // Try to change direction if possible
        if (this.nextDirection.x !== 0 || this.nextDirection.y !== 0) {
            if (this.canMove(this.x + this.nextDirection.x * this.speed, 
                             this.y + this.nextDirection.y * this.speed, maze)) {
                this.direction = { ...this.nextDirection };
            }
        }

        // Move in current direction
        if (this.direction.x !== 0 || this.direction.y !== 0) {
            const newX = this.x + this.direction.x * this.speed;
            const newY = this.y + this.direction.y * this.speed;
            
            if (this.canMove(newX, newY, maze)) {
                this.x = newX;
                this.y = newY;
            }
        }

        // Handle tunnel wrapping
        if (this.x < 0) this.x = GAME_WIDTH * TILE_SIZE;
        if (this.x > GAME_WIDTH * TILE_SIZE) this.x = 0;

        // Animate mouth
        if (this.mouthOpening) {
            this.mouthAngle += 0.15;
            if (this.mouthAngle >= 0.7) this.mouthOpening = false;
        } else {
            this.mouthAngle -= 0.15;
            if (this.mouthAngle <= 0) this.mouthOpening = true;
        }
    }

    /**
     * Check if player can move to a position
     */
    canMove(x, y, maze) {
        const tileX = Math.floor(x / TILE_SIZE);
        const tileY = Math.floor(y / TILE_SIZE);
        const margin = 8;

        // Check corners of the player's bounding box
        const corners = [
            { x: x - margin, y: y - margin },
            { x: x + margin, y: y - margin },
            { x: x - margin, y: y + margin },
            { x: x + margin, y: y + margin }
        ];

        for (let corner of corners) {
            const cTileX = Math.floor(corner.x / TILE_SIZE);
            const cTileY = Math.floor(corner.y / TILE_SIZE);
            
            if (cTileY < 0 || cTileY >= GAME_HEIGHT || 
                cTileX < 0 || cTileX >= GAME_WIDTH) {
                continue; // Allow tunnel wrapping
            }
            
            if (maze[cTileY][cTileX] === 0) {
                return false;
            }
        }
        
        return true;
    }

    /**
     * Get current grid position
     */
    getTilePosition() {
        return {
            x: Math.floor(this.x / TILE_SIZE),
            y: Math.floor(this.y / TILE_SIZE)
        };
    }

    /**
     * Set next direction based on input
     */
    setNextDirection(x, y) {
        this.nextDirection = { x, y };
    }

    /**
     * Draw Pac-Man
     */
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Rotate based on direction
        let rotation = 0;
        if (this.direction.x > 0) rotation = 0;
        else if (this.direction.x < 0) rotation = Math.PI;
        else if (this.direction.y > 0) rotation = Math.PI / 2;
        else if (this.direction.y < 0) rotation = -Math.PI / 2;
        
        ctx.rotate(rotation);

        // Draw Pac-Man body
        ctx.fillStyle = '#FFFF00';
        ctx.beginPath();
        ctx.arc(0, 0, 10, this.mouthAngle, Math.PI * 2 - this.mouthAngle);
        ctx.lineTo(0, 0);
        ctx.fill();

        ctx.restore();
    }
}

/**
 * Ghost class - represents enemy ghosts
 */
class Ghost {
    constructor(x, y, color, name, index) {
        this.startX = x;
        this.startY = y;
        this.x = x;
        this.y = y;
        this.color = color;
        this.name = name;
        this.index = index;
        this.direction = { x: 0, y: -1 };
        this.speed = GHOST_SPEED;
        this.scared = false;
        this.dead = false;
        this.scatterMode = true;
        this.modeTimer = 0;
    }

    /**
     * Reset ghost to starting position
     */
    reset() {
        this.x = this.startX;
        this.y = this.startY;
        this.direction = { x: 0, y: -1 };
        this.scared = false;
        this.dead = false;
        this.scatterMode = true;
        this.modeTimer = 0;
    }

    /**
     * Make ghost scared (during power pellet)
     */
    setScared(scared) {
        this.scared = scared;
        if (!scared) {
            this.speed = GHOST_SPEED;
        } else {
            this.speed = SCARED_GHOST_SPEED;
        }
    }

    /**
     * Update ghost AI and position
     */
    update(maze, player) {
        if (this.dead) {
            // Move back to spawn
            const spawnX = 13 * TILE_SIZE + TILE_SIZE / 2;
            const spawnY = 14 * TILE_SIZE + TILE_SIZE / 2;
            
            const dx = spawnX - this.x;
            const dy = spawnY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 5) {
                this.dead = false;
                this.scared = false;
                this.speed = GHOST_SPEED;
            } else {
                this.x += (dx / dist) * this.speed * 2;
                this.y += (dy / dist) * this.speed * 2;
            }
            return;
        }

        // Update mode timer (alternate between chase and scatter)
        this.modeTimer++;
        if (this.modeTimer > 300) {
            this.scatterMode = !this.scatterMode;
            this.modeTimer = 0;
        }

        // Move ghost
        const newX = this.x + this.direction.x * this.speed;
        const newY = this.y + this.direction.y * this.speed;

        // Check if at intersection (can change direction)
        const atIntersection = this.isAtIntersection(maze);
        
        if (atIntersection || !this.canMove(newX, newY, maze)) {
            this.chooseDirection(maze, player);
        }

        // Move in current direction
        if (this.canMove(this.x + this.direction.x * this.speed, 
                         this.y + this.direction.y * this.speed, maze)) {
            this.x += this.direction.x * this.speed;
            this.y += this.direction.y * this.speed;
        }

        // Handle tunnel wrapping
        if (this.x < 0) this.x = GAME_WIDTH * TILE_SIZE;
        if (this.x > GAME_WIDTH * TILE_SIZE) this.x = 0;
    }

    /**
     * Check if ghost is at an intersection
     */
    isAtIntersection(maze) {
        const tileX = Math.floor(this.x / TILE_SIZE);
        const tileY = Math.floor(this.y / TILE_SIZE);
        
        // Check if reasonably centered on tile
        const centerX = tileX * TILE_SIZE + TILE_SIZE / 2;
        const centerY = tileY * TILE_SIZE + TILE_SIZE / 2;
        
        if (Math.abs(this.x - centerX) > 5 || Math.abs(this.y - centerY) > 5) {
            return false;
        }

        // Count possible directions
        let possibleDirections = 0;
        const directions = [
            { x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }
        ];

        for (let dir of directions) {
            const checkX = tileX + dir.x;
            const checkY = tileY + dir.y;
            
            if (checkY >= 0 && checkY < GAME_HEIGHT && 
                checkX >= 0 && checkX < GAME_WIDTH && 
                maze[checkY][checkX] !== 0) {
                possibleDirections++;
            }
        }

        return possibleDirections > 2;
    }

    /**
     * Choose next direction based on AI behavior
     */
    chooseDirection(maze, player) {
        let targetX, targetY;

        if (this.scared) {
            // Random movement when scared
            targetX = Math.random() * GAME_WIDTH * TILE_SIZE;
            targetY = Math.random() * GAME_HEIGHT * TILE_SIZE;
        } else if (this.scatterMode) {
            // Scatter to corners
            const corners = [
                { x: 2, y: 2 },
                { x: GAME_WIDTH - 2, y: 2 },
                { x: 2, y: GAME_HEIGHT - 2 },
                { x: GAME_WIDTH - 2, y: GAME_HEIGHT - 2 }
            ];
            const corner = corners[this.index % 4];
            targetX = corner.x * TILE_SIZE;
            targetY = corner.y * TILE_SIZE;
        } else {
            // Chase mode - each ghost has unique behavior
            switch (this.index) {
                case 0: // Blinky - direct chase
                    targetX = player.x;
                    targetY = player.y;
                    break;
                case 1: // Pinky - target ahead of player
                    targetX = player.x + player.direction.x * TILE_SIZE * 4;
                    targetY = player.y + player.direction.y * TILE_SIZE * 4;
                    break;
                case 2: // Inky - complex targeting
                    targetX = player.x + player.direction.x * TILE_SIZE * 2;
                    targetY = player.y + player.direction.y * TILE_SIZE * 2;
                    break;
                case 3: // Clyde - chase when far, scatter when close
                    const dist = Math.sqrt(Math.pow(this.x - player.x, 2) + 
                                         Math.pow(this.y - player.y, 2));
                    if (dist > TILE_SIZE * 8) {
                        targetX = player.x;
                        targetY = player.y;
                    } else {
                        targetX = 2 * TILE_SIZE;
                        targetY = (GAME_HEIGHT - 2) * TILE_SIZE;
                    }
                    break;
            }
        }

        // Find best direction towards target
        const directions = [
            { x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }
        ];

        let bestDirection = this.direction;
        let bestDistance = Infinity;

        for (let dir of directions) {
            // Don't reverse direction
            if (dir.x === -this.direction.x && dir.y === -this.direction.y) {
                continue;
            }

            const checkX = this.x + dir.x * TILE_SIZE;
            const checkY = this.y + dir.y * TILE_SIZE;

            if (this.canMove(checkX, checkY, maze)) {
                const distance = Math.sqrt(Math.pow(checkX - targetX, 2) + 
                                         Math.pow(checkY - targetY, 2));
                
                if (distance < bestDistance) {
                    bestDistance = distance;
                    bestDirection = dir;
                }
            }
        }

        this.direction = bestDirection;
    }

    /**
     * Check if ghost can move to position
     */
    canMove(x, y, maze) {
        const tileX = Math.floor(x / TILE_SIZE);
        const tileY = Math.floor(y / TILE_SIZE);

        if (tileY < 0 || tileY >= GAME_HEIGHT || 
            tileX < 0 || tileX >= GAME_WIDTH) {
            return true; // Allow tunnel wrapping
        }

        return maze[tileY][tileX] !== 0;
    }

    /**
     * Draw ghost
     */
    draw(ctx, flashScared) {
        ctx.save();
        ctx.translate(this.x, this.y);

        if (this.dead) {
            // Draw eyes only
            ctx.fillStyle = 'white';
            ctx.fillRect(-6, -3, 5, 5);
            ctx.fillRect(1, -3, 5, 5);
            ctx.fillStyle = '#0000FF';
            ctx.fillRect(-4, -1, 2, 2);
            ctx.fillRect(3, -1, 2, 2);
        } else if (this.scared) {
            // Draw scared ghost (blue or flashing white)
            ctx.fillStyle = flashScared ? 'white' : '#2121FF';
            
            // Body
            ctx.beginPath();
            ctx.arc(0, -2, 10, Math.PI, 0, false);
            ctx.lineTo(10, 8);
            ctx.lineTo(7, 5);
            ctx.lineTo(5, 8);
            ctx.lineTo(3, 5);
            ctx.lineTo(0, 8);
            ctx.lineTo(-3, 5);
            ctx.lineTo(-5, 8);
            ctx.lineTo(-7, 5);
            ctx.lineTo(-10, 8);
            ctx.lineTo(-10, -2);
            ctx.fill();

            // Eyes
            ctx.fillStyle = 'white';
            ctx.fillRect(-6, 0, 4, 2);
            ctx.fillRect(2, 0, 4, 2);
        } else {
            // Draw normal ghost
            ctx.fillStyle = this.color;
            
            // Body
            ctx.beginPath();
            ctx.arc(0, -2, 10, Math.PI, 0, false);
            ctx.lineTo(10, 8);
            ctx.lineTo(7, 5);
            ctx.lineTo(5, 8);
            ctx.lineTo(3, 5);
            ctx.lineTo(0, 8);
            ctx.lineTo(-3, 5);
            ctx.lineTo(-5, 8);
            ctx.lineTo(-7, 5);
            ctx.lineTo(-10, 8);
            ctx.lineTo(-10, -2);
            ctx.fill();

            // Eyes
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(-4, 0, 3, 0, Math.PI * 2);
            ctx.arc(4, 0, 3, 0, Math.PI * 2);
            ctx.fill();

            // Pupils
            ctx.fillStyle = '#0000FF';
            ctx.beginPath();
            ctx.arc(-4, 0, 1.5, 0, Math.PI * 2);
            ctx.arc(4, 0, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}

// ============================================================================
// MAIN GAME CLASS
// ============================================================================

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.audio = new AudioSystem();
        
        // Game state
        this.score = 0;
        this.lives = 3;
        this.gameState = 'ready'; // ready, playing, gameover, won
        this.powerPelletActive = false;
        this.powerPelletTimer = 0;
        
        // Create deep copy of maze for game state
        this.maze = MAZE.map(row => [...row]);
        this.pelletsRemaining = this.countPellets();
        
        // Initialize player
        this.player = new Player(
            13 * TILE_SIZE + TILE_SIZE / 2,
            23 * TILE_SIZE + TILE_SIZE / 2
        );
        
        // Initialize ghosts
        this.ghosts = [
            new Ghost(13 * TILE_SIZE + TILE_SIZE / 2, 11 * TILE_SIZE + TILE_SIZE / 2, GHOST_COLORS[0], GHOST_NAMES[0], 0),
            new Ghost(13 * TILE_SIZE + TILE_SIZE / 2, 14 * TILE_SIZE + TILE_SIZE / 2, GHOST_COLORS[1], GHOST_NAMES[1], 1),
            new Ghost(11 * TILE_SIZE + TILE_SIZE / 2, 14 * TILE_SIZE + TILE_SIZE / 2, GHOST_COLORS[2], GHOST_NAMES[2], 2),
            new Ghost(15 * TILE_SIZE + TILE_SIZE / 2, 14 * TILE_SIZE + TILE_SIZE / 2, GHOST_COLORS[3], GHOST_NAMES[3], 3)
        ];

        // Input handling
        this.keys = {};
        this.setupInput();
        
        // UI elements
        this.setupUI();
        
        // Start game loop
        this.lastTime = 0;
        this.gameLoop();
    }

    /**
     * Count total pellets in maze
     */
    countPellets() {
        let count = 0;
        for (let row of this.maze) {
            for (let cell of row) {
                if (cell === 1 || cell === 2) count++;
            }
        }
        return count;
    }

    /**
     * Setup keyboard input
     */
    setupInput() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            
            if (e.key === ' ') {
                if (this.gameState === 'ready' || this.gameState === 'gameover' || this.gameState === 'won') {
                    this.restart();
                }
            }
            
            if (this.gameState === 'playing') {
                switch(e.key) {
                    case 'ArrowUp':
                        this.player.setNextDirection(0, -1);
                        e.preventDefault();
                        break;
                    case 'ArrowDown':
                        this.player.setNextDirection(0, 1);
                        e.preventDefault();
                        break;
                    case 'ArrowLeft':
                        this.player.setNextDirection(-1, 0);
                        e.preventDefault();
                        break;
                    case 'ArrowRight':
                        this.player.setNextDirection(1, 0);
                        e.preventDefault();
                        break;
                }
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
    }

    /**
     * Setup UI elements
     */
    setupUI() {
        this.scoreDisplay = document.getElementById('score');
        this.livesDisplay = document.getElementById('lives');
        this.overlay = document.getElementById('gameOverlay');
        this.overlayTitle = document.getElementById('overlayTitle');
        this.overlayMessage = document.getElementById('overlayMessage');
        this.finalScoreDisplay = document.getElementById('finalScore');
        this.restartButton = document.getElementById('restartButton');

        // Ensure overlay starts hidden
        this.overlay.classList.add('hidden');

        this.restartButton.addEventListener('click', () => {
            this.restart();
        });

        // Initialize UI
        this.updateUI();
    }

    /**
     * Update UI displays
     */
    updateUI() {
        this.scoreDisplay.textContent = this.score;
        this.livesDisplay.textContent = this.lives;
    }

    /**
     * Restart game
     */
    restart() {
        this.score = 0;
        this.lives = 3;
        this.gameState = 'playing';
        this.powerPelletActive = false;
        this.powerPelletTimer = 0;
        
        // Reset maze
        this.maze = MAZE.map(row => [...row]);
        this.pelletsRemaining = this.countPellets();
        
        // Reset entities
        this.player.reset();
        this.ghosts.forEach(ghost => ghost.reset());
        
        // Hide overlay
        this.overlay.classList.add('hidden');
        
        this.updateUI();
    }

    /**
     * Game over
     */
    gameOver() {
        this.gameState = 'gameover';
        this.audio.playDeathSound();
        
        this.overlayTitle.textContent = 'GAME OVER';
        this.overlayMessage.innerHTML = `Your Score: <span id="finalScore">${this.score}</span>`;
        this.overlay.classList.remove('hidden');
    }

    /**
     * Win game
     */
    win() {
        this.gameState = 'won';
        this.audio.playVictorySound();
        
        this.overlayTitle.textContent = 'YOU WIN!';
        this.overlayMessage.innerHTML = `Your Score: <span id="finalScore">${this.score}</span>`;
        this.overlay.classList.remove('hidden');
    }

    /**
     * Lose a life
     */
    loseLife() {
        this.lives--;
        this.updateUI();
        
        if (this.lives <= 0) {
            this.gameOver();
        } else {
            this.audio.playDeathSound();
            this.player.reset();
            this.ghosts.forEach(ghost => ghost.reset());
            this.powerPelletActive = false;
            this.powerPelletTimer = 0;
        }
    }

    /**
     * Update game state
     */
    update(deltaTime) {
        if (this.gameState !== 'playing') return;

        // Update player
        this.player.update(this.maze);

        // Check pellet collection
        const playerTile = this.player.getTilePosition();
        const mazeValue = this.maze[playerTile.y]?.[playerTile.x];
        
        if (mazeValue === 1) {
            this.maze[playerTile.y][playerTile.x] = 3;
            this.score += PELLET_SCORE;
            this.pelletsRemaining--;
            this.audio.playPelletSound();
            this.updateUI();
            
            if (this.pelletsRemaining === 0) {
                this.win();
            }
        } else if (mazeValue === 2) {
            this.maze[playerTile.y][playerTile.x] = 3;
            this.score += POWER_PELLET_SCORE;
            this.pelletsRemaining--;
            this.powerPelletActive = true;
            this.powerPelletTimer = POWER_PELLET_DURATION;
            this.ghosts.forEach(ghost => ghost.setScared(true));
            this.audio.playPowerPelletSound();
            this.updateUI();
            
            if (this.pelletsRemaining === 0) {
                this.win();
            }
        }

        // Update power pellet timer
        if (this.powerPelletActive) {
            this.powerPelletTimer -= deltaTime * 1000;
            if (this.powerPelletTimer <= 0) {
                this.powerPelletActive = false;
                this.ghosts.forEach(ghost => ghost.setScared(false));
            }
        }

        // Update ghosts
        this.ghosts.forEach(ghost => {
            ghost.update(this.maze, this.player);
            
            // Check collision with player
            const dx = ghost.x - this.player.x;
            const dy = ghost.y - this.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 15) {
                if (ghost.scared && !ghost.dead) {
                    // Eat ghost
                    ghost.dead = true;
                    this.score += GHOST_SCORE;
                    this.audio.playEatGhostSound();
                    this.updateUI();
                } else if (!ghost.dead) {
                    // Lose life
                    this.loseLife();
                }
            }
        });
    }

    /**
     * Draw maze
     */
    drawMaze() {
        for (let y = 0; y < GAME_HEIGHT; y++) {
            for (let x = 0; x < GAME_WIDTH; x++) {
                const cell = this.maze[y][x];
                const screenX = x * TILE_SIZE;
                const screenY = y * TILE_SIZE;

                if (cell === 0) {
                    // Draw wall
                    this.ctx.fillStyle = '#2121DE';
                    this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
                    this.ctx.strokeStyle = '#4141EE';
                    this.ctx.lineWidth = 1;
                    this.ctx.strokeRect(screenX + 0.5, screenY + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
                } else if (cell === 1) {
                    // Draw pellet
                    this.ctx.fillStyle = '#FFB852';
                    this.ctx.beginPath();
                    this.ctx.arc(screenX + TILE_SIZE / 2, screenY + TILE_SIZE / 2, 2, 0, Math.PI * 2);
                    this.ctx.fill();
                } else if (cell === 2) {
                    // Draw power pellet
                    this.ctx.fillStyle = '#FFB852';
                    this.ctx.beginPath();
                    this.ctx.arc(screenX + TILE_SIZE / 2, screenY + TILE_SIZE / 2, 5, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            }
        }
    }

    /**
     * Draw everything
     */
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw maze
        this.drawMaze();

        // Draw player
        this.player.draw(this.ctx);

        // Draw ghosts
        const flashScared = this.powerPelletActive && 
                           this.powerPelletTimer < GHOST_FLASH_TIME && 
                           Math.floor(this.powerPelletTimer / 200) % 2 === 0;
        
        this.ghosts.forEach(ghost => {
            ghost.draw(this.ctx, flashScared);
        });

        // Draw "Ready!" text at start
        if (this.gameState === 'ready') {
            this.ctx.fillStyle = '#FFFF00';
            this.ctx.font = 'bold 24px Courier New';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('READY!', this.canvas.width / 2, this.canvas.height / 2);
            this.ctx.fillText('Press SPACE to Start', this.canvas.width / 2, this.canvas.height / 2 + 40);
        }
    }

    /**
     * Main game loop
     */
    gameLoop(timestamp = 0) {
        const deltaTime = Math.min((timestamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timestamp;

        this.update(deltaTime);
        this.draw();

        requestAnimationFrame((t) => this.gameLoop(t));
    }
}

// ============================================================================
// INITIALIZE GAME
// ============================================================================

// Start game when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
    new Game();
});

