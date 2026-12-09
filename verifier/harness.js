// Loads the shared physics block from index.html and returns a fresh sim. Input goes through G.cmd exactly as in the game.
const fs = require('fs');
class V { constructor() { this.x = this.y = this.z = 0; } set(a, b, c) { this.x = a; this.y = b; this.z = c; return this; } }
function load(file) {
  const src = fs.readFileSync(file || process.argv[2] || 'index.html', 'utf8');
  const phys = src.slice(src.indexOf('// ==PHYSICS START=='), src.indexOf('// ==PHYSICS END=='));
  return () => new Function('V', `
let state = 'run', fails = 0; function finish() { state = 'done'; } function fail() { fails++; state = 'fail'; } const hits = []; function onRing(i) { hits.push(i); }
` + phys + `
return { P, ROOM, WIND, RINGS, pos, vel, cmd, rocket, ATT, step, spawn, windAt, hits, g: () => ({ state, fails, ringsHit, simTick }) };`)(V);
}
module.exports = { load, V };
