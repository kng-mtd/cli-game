const cursor = require('./cursor');
const { color } = require('./color');

process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');
cursor.clear();
cursor.hide();

// --- Sprites ---
// Right
const right1 = cursor.toAnsiGrid(`
o/
(\\`);
const right2 = cursor.toAnsiGrid(`
o_
(-`);

// Left
const left1 = cursor.toAnsiGrid(`
\\o
/)`);
const left2 = cursor.toAnsiGrid(`
_o
-)`);

// Up
const up1 = cursor.toAnsiGrid(`
\\/
oo`);
const up2 = cursor.toAnsiGrid(`
()
oo`);

// Down
const down1 = cursor.toAnsiGrid(`
oo
/\\`);
const down2 = cursor.toAnsiGrid(`
oo
()`);

// Eraser (2x2 blank)
const erase2x2 = cursor.toAnsiGrid(`
  
  `);

// --- Drawing helper ---
function drawChar(x, y, char, col = 'white') {
  cursor.moveTo(x, y);
  process.stdout.write(color(char, col));
}

// --- Player ---
let player = {
  x: 0,
  y: 0,
  dir: 'right',
  frame: 0, // 0 or 1
};

// 初期表示
drawChar(player.x, player.y, right1);

process.stdin.on('data', (key) => {
  // Erase old position
  drawChar(player.x, player.y, erase2x2);

  if (key === '\x03') {
    cursor.show();
    process.exit();
  }

  // --- Move & direction ---
  if (key === '\x1B[C') {
    player.x += 2;
    player.dir = 'right';
  } else if (key === '\x1B[D') {
    player.x -= 2;
    player.dir = 'left';
  } else if (key === '\x1B[A') {
    player.y -= 2;
    player.dir = 'up';
  } else if (key === '\x1B[B') {
    player.y += 2;
    player.dir = 'down';
  }

  // --- Toggle frame ---
  player.frame = 1 - player.frame;

  // --- Pick sprite based on dir & frame ---
  let sprite;
  if (player.dir === 'right') sprite = player.frame ? right2 : right1;
  else if (player.dir === 'left') sprite = player.frame ? left2 : left1;
  else if (player.dir === 'up') sprite = player.frame ? up2 : up1;
  else if (player.dir === 'down') sprite = player.frame ? down2 : down1;

  // Draw new sprite
  drawChar(player.x, player.y, sprite);
});
