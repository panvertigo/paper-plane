// Sanity checks of the flight model: node tools/flight-test.js [index.html]
const H = require('../verifier/harness.js').load(process.argv[2] || 'index.html'), mk = H;
const sp = G => Math.sqrt(G.vel.x ** 2 + G.vel.y ** 2 + G.vel.z ** 2);
let CALM = true;
function calm(G) { G.WIND.cols.length = 0; G.WIND.shear.wx = G.WIND.shear.wz = 0; G.WIND.swirl.T = 0; G.WIND.swirl.up = 0; G.ROOM.wallWind = 0; G.ROOM.hx = G.ROOM.hz = 1e9; }
function fresh(y = 9000, v = 1400, wind = false) { const G = mk(); if (!wind) calm(G); G.spawn(); G.pos.set(0, y, 0); G.vel.set(0, 0, -v); return G; }
function run(G, secs, f) { for (let i = 0; i < secs * 100 && G.g().state === 'run'; i++) { if (f) f(G, i); G.step(); } }
const out = (k, v) => console.log(k.padEnd(46), v);
// 1. trim: at vTrim, level, no input, lift carries the weight; drag slowly eats speed
{ const G = fresh(9000, 1400); const y0 = G.pos.y; run(G, 1); out('trim speed, 1 s level: dy (u), speed', (G.pos.y - y0).toFixed(0) + ', ' + sp(G).toFixed(0)); }
// 2. glide ratio at the best speed
{ const G = fresh(9000, 1700); G.cmd.pitch = 0; run(G, 8); const dx = Math.hypot(G.pos.x, G.pos.z), dy = 9000 - G.pos.y; out('glide, 8 s from 1700: ground / drop', (dx / dy).toFixed(1) + ' : 1, speed ' + sp(G).toFixed(0)); }
// 3. dive: terminal speed
{ const G = fresh(14000, 1400); G.cmd.pitch = -1; let vmax = 0; run(G, 30, g => { vmax = Math.max(vmax, sp(g)); }); out('full push dive from 14000: top speed', vmax.toFixed(0)); }
// 4. zoom: dive then pull up, how much height do we get back
{ const G = fresh(12000, 1400); G.cmd.pitch = -0.4; run(G, 5); const v = sp(G), y1 = G.pos.y; G.cmd.pitch = 1; let ymax = 0; run(G, 8, g => { ymax = Math.max(ymax, g.pos.y); }); out('dive 5 s then pull: speed, low point, regained', v.toFixed(0) + ', ' + y1.toFixed(0) + ', top ' + ymax.toFixed(0)); }
// 5. stall: pull hard at low speed
{ const G = fresh(9000, 900); G.cmd.pitch = 1; let vmin = 1e9; run(G, 6, g => { vmin = Math.min(vmin, sp(g)); }); out('slow (900) full pull 6 s: still alive, y, speed', G.g().state + ', ' + G.pos.y.toFixed(0) + ', ' + sp(G).toFixed(0)); }
// 6. turn: 90 degrees of heading, how much speed it costs and how wide
{ const G = fresh(9000, 2200); const x0 = G.pos.x; let h = 0; run(G, 4, (g, i) => { g.cmd.turn = 0.02; }); const ang = Math.atan2(G.vel.x, -G.vel.z) * 57.3; out('right turn, 4 s hard: heading change, speed, drop', ang.toFixed(0) + ' deg, ' + sp(G).toFixed(0) + ', ' + (9000 - G.pos.y).toFixed(0)); }
// 7. updraft column: sit in the middle with no input, does altitude rise relative to still air
{ const c = mk().WIND.cols[1]; const Gw = null; const G = fresh(4000, 1500, true); G.pos.set(c.x, 4000, c.z); G.vel.set(0, 0, -1500); let t = 0, inside = 0; run(G, 6, g => { g.cmd.turn = Math.max(-0.05, Math.min(0.05, (-(g.pos.x - c.x) - 8 * g.vel.x * 0.01) * 0.00004)); }); const free = fresh(4000, 1500); run(free, 6); out('column vs still air after 6 s, y', G.pos.y.toFixed(0) + ' vs ' + free.pos.y.toFixed(0)); }
// 9. determinism: same inputs, same digest
{ const a = fresh(), b = fresh(); const ins = i => ({ turn: ((i * 7919) % 13 - 6) * 0.002, pitch: ((i * 31) % 5 - 2) / 2 });
  for (const G of [a, b]) run(G, 20, (g, i) => { const x = ins(i); g.cmd.turn = x.turn; g.cmd.pitch = x.pitch; });
  out('determinism, 20 s identical inputs', a.pos.x === b.pos.x && a.pos.y === b.pos.y && a.vel.z === b.vel.z ? 'identical' : 'DIFFERENT'); }
