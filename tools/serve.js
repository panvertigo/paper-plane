// static server for headless checks: node tools/serve.js (http://127.0.0.1:8125)
const http = require('http'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); } }); }).listen(8125, '127.0.0.1', () => console.log('http://127.0.0.1:8125'));
