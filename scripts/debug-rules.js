// log EVERY rule application that changes the text, in order
const fs = require('fs');
let src = fs.readFileSync('scripts/translate-dishes.js', 'utf8');
const start = src.indexOf('const PHRASES = [');
const end = src.indexOf('\n];', start);
const body = src.slice(start + 'const PHRASES = '.length, end + 2);
const PHRASES = (0, eval)('(' + body + ')');
const sorted = PHRASES.slice().sort((a, b) => b[0].length - a[0].length);

let text = 'Stir-fried rice noodles with tamarind sauce, egg, and peanuts.';
for (const p of sorted) {
  const r = new RegExp('\\b' + p[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
  const before = text;
  text = text.replace(r, () => p[2]);
  if (before !== text) console.log(JSON.stringify(p[0]).padEnd(22), '->', text);
}
