const cursor = require('./cursor');
const { color } = require('./color');
const { execSync } = require('child_process');

process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');
cursor.clear();
cursor.hide();

// --- Sprites ---
const right1 = cursor.toAnsiGrid(`
o/
(-`);

const right2 = cursor.toAnsiGrid(`
o_
(~`);

const left1 = cursor.toAnsiGrid(`
\\o
-)`);

const left2 = cursor.toAnsiGrid(`
_o
~)`);

const up1 = cursor.toAnsiGrid(`
\\/
oo`);

const up2 = cursor.toAnsiGrid(`
()
oo`);

const down1 = cursor.toAnsiGrid(`
oo
/\\`);

const down2 = cursor.toAnsiGrid(`
oo
()`);

const erase2x2 = cursor.toAnsiGrid(`
  
  `);

// --- Drawing helper ---
function drawChar(x, y, char, col = 'white') {
  cursor.moveTo(x, y);
  process.stdout.write(color(char, col));
}

// --- Player ---
let player = { x: 0, y: 0, chr: right1 };
drawChar(player.x, player.y, player.chr);

process.stdin.on('data', (key) => {
  drawChar(player.x, player.y, erase2x2);

  if (key === '\x03') {
    cursor.show();
    process.exit();
  }

  // Left / Right/ Up / Down
  if (key == '\x1B[C') player.x += 1;
  else if (key == '\x1B[D') player.x -= 1;
  else if (key == '\x1B[A') player.y -= 1;
  else if (key == '\x1B[B') player.y += 1;

  drawChar(player.x, player.y, player.chr);
});
