const cursor = require('./cursor');
const { codes, color } = require('./color');

process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');
cursor.clear();
cursor.hide();

// Game area
const maxX = 80;
const maxY = 30;

let d = 1,
  dx = 0;

const boss = cursor.toAnsiGrid(`
 o-o  
/MWM\\
\\\\ //`);

const goei = cursor.toAnsiGrid(`
!o!
[V]`);

const zako = cursor.toAnsiGrid(`
oio
/U\\`);

const erase2x3 = cursor.toAnsiGrid(`
   
   `);

const erase3x5 = cursor.toAnsiGrid(`
     
     
     `);

function drawChar(x, y, char, col = 'white') {
  cursor.moveTo(x, y);
  process.stdout.write(color(char, col));
}

class Enemy {
  constructor(x, y, sprite, eraseSprite, offx, offy) {
    this.x0 = x;
    this.y0 = y;
    this.x = x;
    this.y = y;
    this.sprite = sprite;
    this.eraseSprite = eraseSprite;
    this.offx = offx;
    this.offy = offy;
  }
  draw(col = 'white') {
    drawChar(this.x - this.offx, this.y - this.offy, this.sprite, col);
  }
  erase() {
    drawChar(this.x - this.offx, this.y - this.offy, this.eraseSprite);
  }
  move(d, dx) {
    this.erase();
    this.x = this.x0 + dx;
    this.draw();
  }
}

class Missile {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  draw() {
    drawChar(this.x, this.y, 'Y', 'yellow');
  }
  erase() {
    drawChar(this.x, this.y, ' ');
  }
  move() {
    this.erase();
    this.y++;
    if (this.y < maxY) {
      this.draw();
      return true;
    }
    return false;
  }
}

// Enemy groups
let enemy1 = [],
  enemy2 = [],
  enemy3 = [];
for (let i = 0; i < 4; i++) enemy1.push(new Enemy(30 + i * 7, 2, boss, erase3x5, 2, 1));
for (let i = 0; i < 8; i++) enemy2.push(new Enemy(23 + i * 5, 4, goei, erase2x3, 1, 0));
for (let i = 0; i < 8; i++) enemy2.push(new Enemy(23 + i * 5, 6, goei, erase2x3, 1, 0));
for (let i = 0; i < 10; i++) enemy3.push(new Enemy(18 + i * 5, 8, zako, erase2x3, 1, 0));
for (let i = 0; i < 10; i++) enemy3.push(new Enemy(18 + i * 5, 10, zako, erase2x3, 1, 0));

// Draw enemies
[...enemy1, ...enemy2, ...enemy3].forEach((e) => e.draw());

// Move group
function moveEnemies(d, dx) {
  [...enemy1, ...enemy2, ...enemy3].forEach((e) => e.move(d, dx));
}

let missiles = [];

// Auto move + fire
setInterval(() => {
  d = dx > 9 || dx < -9 ? -d : d;
  dx += d;
  moveEnemies(d, dx);

  // Random fire
  [...enemy1, ...enemy2, ...enemy3].forEach((e) => {
    if (Math.random() < 0.01) missiles.push(new Missile(e.x, e.y + 1));
  });

  // Update missiles
  missiles = missiles.filter((m) => m.move());
}, 200);

// Exit with Ctrl+C
process.stdin.on('data', (key) => {
  if (key == '\x03') {
    cursor.show();
    process.exit();
  }
});
