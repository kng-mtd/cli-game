const cursor = require('./cursor');
const { codes, color } = require('./color');

process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');
cursor.clear();
cursor.hide();

// Game area size
const maxX = 80;
const maxY = 28;
const y0 = 25;

const fighter = cursor.toAnsiGrid(`
  A  
 |o| 
!/V\\!`);

const erase3x5 = cursor.toAnsiGrid(`
     
     
     `);

function drawChar(x, y, char, col = 'white') {
  cursor.moveTo(x, y);
  process.stdout.write(color(char, col));
}

// Player initial position
let player = { x: maxX >> 1, y: y0, chr: fighter, offx: 2, offy: 1 };
drawChar(player.x - player.offx, player.y - player.offy, player.chr);

// Handle player movement using numeric keypad
process.stdin.on('data', (key) => {
  drawChar(player.x - player.offx, player.y - player.offy, erase3x5); // Clear previous position;

  if (key == '\x03') {
    // Ctrl+C
    cursor.show();
    process.exit();
  }

  // Left / Right
  if (key == '\x1B[C') player.x += player.x + player.offx < maxX;
  else if (key == '\x1B[D') player.x -= player.x - player.offx > 0;

  drawChar(player.x - player.offx, player.y - player.offy, player.chr);

  drawChar(0, 29, `center x: ${player.x}, y: ${player.y}    `); // Display coordinates
  drawChar(0, 30, `top-left x: ${player.x - player.offx}, y: ${player.y - player.offy}    `); // Display coordinates
});
