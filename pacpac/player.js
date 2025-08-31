const cursor = require('./cursor');
const { color } = require('./color');
const { execSync } = require('child_process');

process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');
cursor.clear();
cursor.hide();

// --- Game area ---
const maxX = 80;
const maxY = 30;
const y0 = 30;

// --- Sprites ---
const fighter = cursor.toAnsiGrid(`
  A  
 |o| 
!/V\\!`);

const erase3x5 = cursor.toAnsiGrid(`
     
     
     `);

// --- Drawing helper ---
function drawChar(x, y, char, col = 'white') {
  cursor.moveTo(x, y);
  process.stdout.write(color(char, col));
}

// --- Player ---
let player = { x: maxX >> 1, y: y0, chr: fighter, offx: 2, offy: 1 };
drawChar(player.x - player.offx, player.y - player.offy, player.chr);

// --- Missile class ---
class Missile {
  constructor(x, y, char = '!') {
    this.x = x;
    this.y = y;
    this.char = char;
  }

  update() {
    // erase previous position
    drawChar(this.x, this.y, ' ');
    // move up
    this.y--;
    // draw if still on screen
    if (this.y >= 0) drawChar(this.x, this.y, this.char, 'red');
  }
  isOffScreen() {
    return this.y < 0;
  }
}

// --- Missiles array ---
const missiles = [];

function shoot(x, y) {
  missiles.push(new Missile(x, y));
}

// --- Update all missiles ---
function updateMissiles() {
  for (let i = missiles.length - 1; i >= 0; i--) {
    const m = missiles[i];
    m.update();
    if (m.isOffScreen()) missiles.splice(i, 1);
  }
}

// --- Player input ---
execSync('xset -r 65'); // Disable space repeat
let spacePressed = false;

process.stdin.on('data', (key) => {
  drawChar(player.x - player.offx, player.y - player.offy, erase3x5);

  if (key === '\x03') {
    cursor.show();
    execSync('xset r 65'); // Restore repeat
    process.exit();
  }

  // Left / Right
  if (key == '\x1B[C') player.x += player.x + player.offx < maxX;
  else if (key == '\x1B[D') player.x -= player.x - player.offx > 0;

  // Space = shoot
  if (key == ' ' && !spacePressed) {
    shoot(player.x, player.y - 2);
    spacePressed = true;
  }

  drawChar(player.x - player.offx, player.y - player.offy, player.chr);
});

// Space cooldown
setInterval(() => {
  spacePressed = false;
}, 200);

// Missile update loop
setInterval(updateMissiles, 100);
