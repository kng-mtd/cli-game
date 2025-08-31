const { execSync } = require('child_process');
process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');

// Disable auto-repeat for the space key
execSync('xset -r 65');

let spacePressed = false; // Flag for space key press state

process.stdin.on('data', (chunk) => {
  if (chunk === '\u0003') {
    // Restore key repeat before exiting
    execSync('xset r 65');
    process.exit();
  }

  // Handle only the first press of the space key
  if (chunk === ' ' && !spacePressed) {
    console.log('Shoot!');
    spacePressed = true;
  } else if (chunk !== ' ') {
    console.log('Key pressed:', JSON.stringify(chunk));
  }
});

setInterval(() => {
  // Allow firing again after 200ms
  spacePressed = false;
}, 200);
