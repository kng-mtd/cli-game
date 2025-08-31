const cursor = require('./cursor');
process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.setEncoding('utf8');

cursor.clear();
cursor.hide();

let frames = [
  `
   -
   -
   - 
`,
  `
   -
   -
   - 
  ---
  ---
  ---
`,
  `
   -
   -
   - 
  ---
  ---
  ---
 -----
 -----
 -----
`,
  `
   -
   -
   - 
  ---
  ---
  ---
 -----
 -----
 -----
-------
-------
-------
`,
];

frames = frames.map((x) => cursor.toAnsiGrid(x));

const delay = 300;
let index = 0;

const intervalId = setInterval(() => {
  cursor.moveTo();
  process.stdout.write(frames[index]);

  index++;
  if (index >= frames.length) {
    clearInterval(intervalId);
    cursor.show();
    process.exit();
  }
}, delay);
