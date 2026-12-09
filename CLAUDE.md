# Paper Plane

Prototype spun out of Paper Snail Surf (C:\Users\jeffr\dev\surf\paper-snail-surf, 2026-12-09). Idea: keep surf's movement feel (speed from altitude lost, lift/ramps that steer without cost, one-finger swipe) but as a paper airplane flying free inside a big room, roguelite structure later. Owner: Jeffry (knows CS surf; don't over-explain basics). Windows, no Mac; test on iPhone via a hosted HTTPS build.

## How to work (same as the snail repo)
- Extremely concise. No em dashes. Quantify. Simplest solution first; no unrequested abstractions. Flag uncertainty. Commit after each completed step.
- Jeffry strongly prefers ASYMMETRY: no even spacing, mirrored layouts or lockstep patterns in level layout, visuals or timing.
- Thin subtle effects only (thin lines, no big blocky particles, no stacked translucent layers: phone GPUs speckle them). Vibes and sensation of speed first.

## Files
- index.html: everything. Physics is between `// ==PHYSICS START==` and `// ==PHYSICS END==`: only + - * / sqrt (no Math.sin/cos/pow/hypot) so it stays deterministic and replayable. Everything after the block is drawing and input, and talks to physics only through `cmd`.
- verifier/harness.js loads the physics block into Node. tools/flight-test.js prints sanity numbers (glide ratio, stall, zoom, updraft, determinism): run it after any physics change. tools/serve.js (port 8125) + tools/shot.js (headless Chrome screenshot; borrows puppeteer-core from the snail repo) to look at it.

## The model
Point glider. Lift is perpendicular to the AIR-relative velocity, so it does no work against the air (the surf-ramp idea) but wind moves the air, so lift can add energy (slope lift, thermals, dynamic soaring). Gravity and drag are the only sinks: parasitic k0 v^2, induced ci L^2/v^2 (hard turns and pulls bleed speed). Trimmed lift = weight at vTrim 1400; pull raises lift up to x2.5 (stall near 885 u/s: it sags, it does not fall out of the sky), push lowers it. Turn input (swipe dx, same 0.011 rad/px) is asked as a heading change and capped by the lift budget (6 g, thinner air above 10,000 fades lift to 30%). Bank is drawn from the lift split.
Room: 30,000 x 30,000, ceiling 14,600. Walls are wind that pushes you back, ceiling is thin air, floor is lethal. Wind: 3 updraft columns, a shear layer (6,200 to 7,600, air slides sideways above it), one whirl. 7 hand-placed rings; all 7 = room clear.

## Controls (phone)
Swipe left/right banks. Finger held ABOVE where it landed pulls up, BELOW pushes down (16 px dead zone, full at 110 px). Double tap or the bar bottom left boosts (rocket, copied from the snail). PHONE ONLY (Jeffry 2026-12-09): no keyboard or desktop controls; desktop Chrome is just for headless checks.

## Open questions / next
- Pitch-by-finger-offset is a guess; swipes drift vertically. Needs a phone test. Alternatives: pitch only while a second finger is down, or auto-pitch toward the next ring.
- Glide ratio is 11.7:1 (floaty). Tighten k0 or ci if flights feel too long.
- Rings are not yet proven reachable by a bot; no enemies, no roguelite layer (folds/upgrades between rooms), no leaderboard, no sound.
- Ideas: ride wind ribbons with the snail's ramp contact code; thin-line wind visuals; fold-based upgrades (dart, glider, stunt); wet paper = more drag as a weather modifier; crumple on hit.
