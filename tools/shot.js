// node tools/shot.js out.png "pre js" waitMs  : loads the game headless (needs puppeteer-core, borrowed from the surf repo's tools/shots)
const puppeteer = require('C:/Users/jeffr/dev/surf/paper-snail-surf/tools/shots/node_modules/puppeteer-core');
(async () => {
  const [, , out, pre, wait] = process.argv;
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox', '--window-size=390,844'] });
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const logs = []; p.on('pageerror', e => logs.push('PAGEERR ' + e)); p.on('console', m => { if (/error|warn/i.test(m.text())) logs.push(m.text().slice(0, 300)); });
  await p.goto('http://127.0.0.1:8125/index.html', { waitUntil: 'load', timeout: 60000 }); await new Promise(r => setTimeout(r, 2500));
  if (pre) console.log(JSON.stringify(await p.evaluate(pre)));
  await new Promise(r => setTimeout(r, +wait || 1500));
  await p.screenshot({ path: out }); console.log('logs:', logs.join('\n') || '(none)'); process.exit(0);
})();
