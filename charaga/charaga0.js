const cursor = require('./cursor');
const { color } = require('./color');
const Aplay = require('node-aplay');
//const { execSync } = require('child_process');

process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');
cursor.clear();
cursor.hide();

console.time('game');

// --- Game area ---
const maxX = 80,
  maxY = 30,
  y0 = 30;

// Score
let hits = 0;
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

const bossfly = cursor.toAnsiGrid(`
U   U
\\WMW/
 oAo `);

const goei = cursor.toAnsiGrid(`
!o!
[V]`);

const goeifly = cursor.toAnsiGrid(`
\\A/
ioi`);

const zako = cursor.toAnsiGrid(`
oio
/U\\`);

const zakofly = cursor.toAnsiGrid(`
\\A/
o!o`);

const erase2x3 = cursor.toAnsiGrid(`
   
   `);

const erase3x5 = cursor.toAnsiGrid(`
     
     
     `);

// fly pattern
const flypos = [
  [
    [40, 5],
    [40, 8],
    [40, 11],
    [40, 14],
    [40, 17],
    [40, 14],
    [40, 11],
    [40, 8],
    [40, 5],
  ],
  [
    [28, 5],
    [33, 6],
    [38, 7],
    [43, 8],
    [48, 9],
    [53, 10],
    [58, 11],
    [63, 12],
    [58, 12],
    [53, 13],
    [48, 14],
    [43, 15],
    [38, 16],
    [33, 17],
    [28, 18],
    [23, 19],
    [18, 20],
    [23, 18],
    [28, 16],
    [33, 14],
    [38, 12],
    [43, 10],
    [48, 8],
    [53, 6],
    [58, 4],
    [53, 4],
    [48, 4],
    [43, 4],
    [38, 4],
    [33, 4],
    [28, 4],
    [23, 4],
  ],
  [
    [53, 7],
    [48, 8],
    [43, 9],
    [38, 10],
    [33, 11],
    [28, 12],
    [23, 13],
    [28, 14],
    [33, 15],
    [38, 16],
    [43, 17],
    [48, 18],
    [53, 19],
    [58, 20],
    [53, 18],
    [48, 16],
    [43, 14],
    [38, 12],
    [33, 10],
    [28, 8],
    [23, 6],
    [28, 6],
    [33, 6],
    [38, 6],
    [43, 6],
    [48, 6],
    [53, 6],
    [58, 6],
  ],
  [
    [18, 8],
    [18, 10],
    [18, 12],
    [18, 14],
    [18, 16],
    [18, 18],
    [18, 20],
    [22, 20],
    [26, 20],
    [30, 20],
    [34, 20],
    [38, 20],
    [42, 20],
    [46, 20],
    [50, 20],
    [54, 20],
    [58, 20],
    [61, 20],
    [63, 20],
    [63, 18],
    [63, 16],
    [63, 14],
    [63, 12],
    [63, 10],
    [63, 8],
    [58, 8],
    [53, 8],
    [48, 8],
    [43, 8],
    [38, 8],
    [33, 8],
    [28, 8],
    [23, 8],
    [18, 8],
  ],
  [
    [63, 10],
    [63, 12],
    [63, 14],
    [63, 16],
    [63, 18],
    [63, 20],
    [59, 20],
    [55, 20],
    [51, 20],
    [47, 20],
    [43, 20],
    [39, 20],
    [35, 20],
    [31, 20],
    [27, 20],
    [23, 20],
    [20, 20],
    [18, 20],
    [18, 18],
    [18, 16],
    [18, 14],
    [18, 12],
    [18, 10],
    [23, 10],
    [28, 10],
    [33, 10],
    [38, 10],
    [43, 10],
    [48, 10],
    [53, 10],
    [58, 10],
    [63, 10],
  ],
];

// Fly counter
let flycounter = [0, 0, 0, 0, 0];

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
  if (playerMissiles.length < 2) {
    playerMissiles.push(new PlayerMissile(x, y));
    new Aplay('./shoot.wav').play();
  }
}
function shootEnemy(x, y) {
  enemyMissiles.push(new EnemyMissile(x, y));
  new Aplay('./hit.wav').play();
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
    drawChar(this.x - this.offx, this.y - this.offy, this.sprite, this.col);
  }
  erase() {
    drawChar(this.x - this.offx, this.y - this.offy, this.eraseSprite);
  }
  align(dx) {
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
const sprites = [boss, goei, goei, zako, zako];
const eraseSprites = [erase3x5, erase2x3, erase2x3, erase2x3, erase2x3];
const flysprites = [bossfly, goeifly, goeifly, zakofly, zakofly];

for (let i = 0; i < 4; i++) enemies[0].push(new Enemy(30 + i * 7, 2, boss, 'magenta', erase3x5, 2, 1, 2));
for (let i = 0; i < 8; i++) enemies[1].push(new Enemy(23 + i * 5, 4, goei, 'red', erase2x3, 1, 0, 1));
for (let i = 0; i < 8; i++) enemies[2].push(new Enemy(58 - i * 5, 6, goei, 'red', erase2x3, 1, 0, 1));
for (let i = 0; i < 10; i++) enemies[3].push(new Enemy(18 + i * 5, 8, zako, 'cyan', erase2x3, 1, 0, 1));
for (let i = 0; i < 10; i++) enemies[4].push(new Enemy(63 - i * 5, 10, zako, 'cyan', erase2x3, 1, 0, 1));

// Draw all enemies initially
for (const row of enemies) row.forEach((e) => e.draw());

// --- Enemy movement + shooting ---
let d = 1,
  dx = 0;
setInterval(() => {
  d = dx > 15 || dx < -15 ? -d : d;
  dx += d;
  for (let i = 0; i < 5; i++) {
    if (flycounter[i] != 0) {
      const z = enemies[i].length - 1;
      enemies[i][z].erase();
      for (let j = z; j > 0; j--) {
        enemies[i][j].x = enemies[i][j - 1].x;
        enemies[i][j].y = enemies[i][j - 1].y;
      }
      enemies[i][0].x = flypos[i][flycounter[i] - 1][0];
      enemies[i][0].y = flypos[i][flycounter[i] - 1][1];
      enemies[i].forEach((e) => e.draw());
      flycounter[i]++;
      if (flycounter[i] > flypos[i].length) {
        flycounter[i] = 0;
        enemies[i].forEach((e) => (e.sprite = e.alive ? sprites[i] : eraseSprites[i]));
      }
    } else {
      enemies[i].forEach((e) => e.align(dx));
      if (Math.random() < 0.005 && i > 0) {
        flycounter[i] = 1;
        enemies[i].forEach((e) => (e.sprite = e.alive ? flysprites[i] : eraseSprites[i]));
      }
    }
    enemies[i].forEach((e) => {
      if (e.alive && Math.random() < pts * 0.0005) {
        shootEnemy(e.x, e.y + 1);
      }
    });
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
          new Aplay('./explosion.wav').play();
          hits += e.hit();
          pts += 5 - r; // Increase score based on enemy type
          if (hits >= 40) {
            cursor.moveTo(0, maxY + 1);
            console.log('GAME CLEAR!!');
            console.timeEnd('game');
            cursor.show();
            //execSync('xset r 65');
            process.exit();
          }
          break;
        }
      }
    }
  }

  // Enemy missile hits player
  for (let i = enemyMissiles.length - 1; i >= 0; i--) {
    const m = enemyMissiles[i];
    if (m.x >= player.x - player.offx && m.x <= player.x + player.offx && m.y >= player.y - player.offy && m.y <= player.y + player.offy) {
      // drawChar(m.x, m.y, ' ');
      // drawChar(player.x - player.offx, player.y - player.offy, erase3x5);
      new Aplay('./explosion.wav').play();
      cursor.moveTo(0, maxY + 1);
      console.log('GAME OVER', pts, 'points');
      cursor.show();
      //execSync('xset r 65');
      process.exit();
    }
  }
}

// --- Player input ---
//execSync('xset -r 65'); // disable space repeat
let spacePressed = false;
process.stdin.on('data', (key) => {
  drawChar(player.x - player.offx, player.y - player.offy, erase3x5);
  if (key == '\x03') {
    cursor.show();
    //execSync('xset r 65');
    process.exit();
  }
  if (key == '\x1B[C' && player.x + player.offx < maxX) player.x++;
  else if (key == '\x1B[D' && player.x - player.offx > 0) player.x--;
  if (key == ' ' && !spacePressed) {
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
