const cursor = require('./cursor');
const { color } = require('./color');
const { execSync } = require('child_process');

process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');
cursor.clear();
cursor.hide();

// --- Game area ---
const maxX = 80,
  maxY = 30,
  y0 = 30;

// Score
let pts = 0;

// --- Sprites ---
const fighter = cursor.toAnsiGrid(`
  A  
 |o| 
H/V\\H`);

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

// --- Draw helper ---
function drawChar(x, y, char, col = 'white') {
  cursor.moveTo(x, y);
  process.stdout.write(color(char, col));
}

// --- Player ---
const player = { x: maxX >> 1, y: y0, chr: fighter, offx: 2, offy: 1 };
drawChar(player.x - player.offx, player.y - player.offy, player.chr);

// --- Player missile ---
class PlayerMissile {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  update() {
    drawChar(this.x, this.y, ' ');
    this.y--;
    if (this.y >= 0) drawChar(this.x, this.y, '!', 'red');
  }
  isOut() {
    return this.y < 0;
  }
}

// --- Enemy missile ---
class EnemyMissile {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  update() {
    drawChar(this.x, this.y, ' ');
    this.y++;
    if (this.y < maxY) drawChar(this.x, this.y, 'Y', 'yellow');
  }
  isOut() {
    return this.y >= maxY;
  }
}

// --- Missile arrays ---
const playerMissiles = [];
const enemyMissiles = [];

// --- Shoot helpers ---
function shootPlayer(x, y) {
  if (playerMissiles.length < 2) playerMissiles.push(new PlayerMissile(x, y));
}
function shootEnemy(x, y) {
  enemyMissiles.push(new EnemyMissile(x, y));
}

// --- Update missiles ---
function updateMissiles() {
  for (let i = playerMissiles.length - 1; i >= 0; i--) {
    const m = playerMissiles[i];
    m.update();
    if (m.isOut()) playerMissiles.splice(i, 1);
  }
  for (let i = enemyMissiles.length - 1; i >= 0; i--) {
    const m = enemyMissiles[i];
    m.update();
    if (m.isOut()) enemyMissiles.splice(i, 1);
  }
}

// --- Enemy class ---
class Enemy {
  constructor(x, y, sprite, col, eraseSprite, offx, offy, hp) {
    this.x0 = x;
    this.y0 = y;
    this.x = x;
    this.y = y;
    this.sprite = sprite;
    this.col = col;
    this.eraseSprite = eraseSprite;
    this.offx = offx;
    this.offy = offy;
    this.hp = hp;
    this.alive = true;
  }
  draw() {
    if (this.alive) {
      drawChar(this.x - this.offx, this.y - this.offy, this.sprite, this.col);
    }
  }
  erase() {
    if (this.alive) {
      drawChar(this.x - this.offx, this.y - this.offy, this.eraseSprite);
    }
  }
  move(dx) {
    this.erase();
    this.x = this.x0 + dx;
    this.draw();
  }
  hit() {
    this.hp--;
    if (this.hp <= 0) {
      this.erase();
      this.alive = false;
      this.sprite = this.eraseSprite;
    }
    return !this.alive;
  }
}

// --- Enemies by type ---
const enemies = [[], [], [], [], []];

for (let i = 0; i < 4; i++) enemies[0].push(new Enemy(30 + i * 7, 2, boss, 'magenta', erase3x5, 2, 1, 2));
for (let i = 0; i < 8; i++) enemies[1].push(new Enemy(23 + i * 5, 4, goei, 'red', erase2x3, 1, 0, 1));
for (let i = 0; i < 8; i++) enemies[2].push(new Enemy(58 - i * 5, 6, goei, 'red', erase2x3, 1, 0, 1));
for (let i = 0; i < 10; i++) enemies[3].push(new Enemy(18 + i * 5, 8, zako, 'cyan', erase2x3, 1, 0, 1));
for (let i = 0; i < 10; i++) enemies[4].push(new Enemy(63 - i * 5, 10, zako, 'cyan', erase2x3, 1, 0, 1));

// Draw all enemies initially
for (const row of enemies) {
  for (const e of row) e.draw();
}

// --- Enemy movement + shooting ---
let d = 1,
  dx = 0;
setInterval(() => {
  d = dx > 15 || dx < -15 ? -d : d;
  dx += d;
  for (const row of enemies) {
    for (const e of row) {
      e.move(dx);
      if (e.alive && Math.random() < pts * 0.001) {
        shootEnemy(e.x, e.y + 1);
      }
    }
  }
}, 200);

// --- Collision detection ---
function checkCollisions() {
  // Player missile hits enemy
  for (let i = playerMissiles.length - 1; i >= 0; i--) {
    const m = playerMissiles[i];
    for (let r = 0; r < enemies.length; r++) {
      for (let j = 0; j < enemies[r].length; j++) {
        const e = enemies[r][j];
        if (e.alive && m.x >= e.x - e.offx && m.x <= e.x + e.offx && m.y >= e.y - e.offy && m.y <= e.y + e.offy) {
          drawChar(m.x, m.y, ' ');
          playerMissiles.splice(i, 1);
          e.hit();
          pts += 5 - r; // Increase score based on enemy type
          break;
        }
      }
    }
  }

  // Enemy missile hits player
  for (let i = enemyMissiles.length - 1; i >= 0; i--) {
    const m = enemyMissiles[i];
    if (m.x >= player.x - player.offx && m.x <= player.x + player.offx && m.y >= player.y - player.offy && m.y <= player.y + player.offy) {
      drawChar(m.x, m.y, ' ');
      drawChar(player.x - player.offx, player.y - player.offy, erase3x5);
      cursor.moveTo(0, maxY + 1);
      console.log('GAME OVER', pts, 'points');
      process.exit();
    }
  }
}

// --- Player input ---
execSync('xset -r 65'); // disable space repeat
let spacePressed = false;
process.stdin.on('data', (key) => {
  drawChar(player.x - player.offx, player.y - player.offy, erase3x5);
  if (key === '\x03') {
    cursor.show();
    execSync('xset r 65');
    process.exit();
  }
  if (key === '\x1B[C' && player.x + player.offx < maxX) player.x++;
  else if (key === '\x1B[D' && player.x - player.offx > 0) player.x--;
  if (key === ' ' && !spacePressed) {
    shootPlayer(player.x, player.y - 2);
    spacePressed = true;
  }
  drawChar(player.x - player.offx, player.y - player.offy, player.chr);
});

// --- Loops ---
setInterval(() => {
  spacePressed = false;
}, 200);
setInterval(() => {
  updateMissiles();
  checkCollisions();
}, 100);
