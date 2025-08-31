const { execSync } = require('child_process');
process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');

execSync('xset -r 65'); // disable space repeat

let spacePressed = false;
let missiles = []; // player missiles

process.stdin.on('data', (chunk) => {
  if (chunk === '\u0003') {
    execSync('xset r 65'); // restore
    process.exit();
  }
  if (chunk === ' ' && !spacePressed && missiles.length < 2) {
    missiles.push({ x: 40, y: 20 }); // new missile
    spacePressed = true;
  }
});

setInterval(() => {
  spacePressed = false;
}, 200);

// move & show missiles
setInterval(() => {
  missiles.forEach((m) => m.y--);
  missiles = missiles.filter((m) => m.y > 0);

  // clear and show positions
  console.clear();
  console.log('Missiles:', missiles.map((m) => `(${m.x},${m.y})`).join(' '));
}, 100);
