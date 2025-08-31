const cursor = require('./cursor');
const { codes, color } = require('./color');

process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');
cursor.clear();
cursor.hide();

// Game area size
const maxX = 40;
const maxY = 20;
const N = 5; // number of enemies

function drawChar(x, y, char, col = 'white') {
  cursor.moveTo(x, y);
  process.stdout.write(color(char, col));
}
// Player initial position
let player = { x: maxX >> 1, y: maxY >> 1 };
drawChar(player.x, player.y, '@');

// Initialize enemies at random positions
let enemies = [];
for (let i = 0; i < N; i++) {
  enemies.push({
    x: (Math.random() * maxX) >> 0,
    y: (Math.random() * maxY) >> 0,
  });
}

// Handle player movement using numeric keypad
process.stdin.on('data', (key) => {
  drawChar(player.x, player.y, ' '); // Clear previous position;

  if (key == '\x03') {
    // Ctrl+C
    cursor.show();
    process.exit();
  }

  // Up
  if (key == '\x1B[A') {
    player.y -= player.y > 0;
  }
  // Down
  else if (key == '\x1B[B') {
    player.y += player.y < maxY;
  }
  // Left
  else if (key == '\x1B[D') {
    player.x -= player.x > 0;
  }
  // Right
  else if (key == '\x1B[C') {
    player.x += player.x < maxX;
  }
  drawChar(player.x, player.y, '@');
});

// Move enemies
function moveEnemies() {
  for (let e of enemies) drawChar(e.x, e.y, ' ');
  for (const e of enemies) {
    const a = (Math.random() * 2) >> 0;
    if (a) e.x += ((Math.random() * 3) >> 0) - 1;
    else e.y += ((Math.random() * 3) >> 0) - 1;
    // clamp
    if (e.x > maxX) e.x = maxX;
    else if (e.x < 0) e.x = 0;
    if (e.y > maxY) e.y = maxY;
    else if (e.y < 0) e.y = 0;
  }
  for (let e of enemies) drawChar(e.x, e.y, 'x ');
}

// Start automatic enemy movement every 500ms
setInterval(moveEnemies, 500);
