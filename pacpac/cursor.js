const write = (s) => process.stdout.write(s);

const cursor = {
  up: (n = 1) => write(`\x1b[${n}A`),
  down: (n = 1) => write(`\x1b[${n}B`),
  right: (n = 1) => write(`\x1b[${n}C`),
  left: (n = 1) => write(`\x1b[${n}D`),
  moveTo: (col = 0, row = 0) => write(`\x1b[${row + 1};${col + 1}H`),
  hide: () => write('\x1b[?25l'),
  show: () => write('\x1b[?25h'),
  clear: () => write('\x1b[2J'),
  clearLine: () => write('\x1b[2K'),
  save: () => write('\x1b7'),
  restore: () => write('\x1b8'),

  // toAnsiGrid:
  // ASCII diagram with CR+LF to string with ANSI sequence
  // Example: note! first line is nothing
  // const s = `
  //  xox
  // oxoxo
  //  xox `;
  //
  //(left,top) from center are (-2,-1)
  //
  // const ansi = cursor.toAnsiGrid(s);
  // console.log(ansi);

  toAnsiGrid: (str) => {
    const lines = str.split('\n').slice(1);
    if (lines.length == 0) return '';

    let ansi = lines[0];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const left = lines[i - 1].length;
      ansi += `\x1b[1B\x1b[${left}D` + line;
    }
    return ansi;
  },
};

module.exports = cursor;
