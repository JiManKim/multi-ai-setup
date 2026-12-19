const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT || 8787);
const ROOT = __dirname;
const DATA = path.join(ROOT, 'data', 'status.json');
const clients = new Set();

function readStatus() {
  try { return JSON.parse(fs.readFileSync(DATA, 'utf8')); }
  catch { return { updatedAt: new Date().toISOString(), jobs: [], containers: [], logs: [] }; }
}

function dockerStatus(done) {
  execFile('docker', ['ps', '-a', '--format', '{{json .}}'], { timeout: 2000 }, (error, stdout) => {
    if (error) return done([]);
    const containers = stdout.trim().split('\n').filter(Boolean).map(line => {
      const item = JSON.parse(line);
      return { id: item.ID, name: item.Names, image: item.Image, status: item.Status, state: item.State };
    });
    done(containers);
  });
}

function snapshot(done) {
  const status = readStatus();
  dockerStatus(containers => done({ ...status, containers, updatedAt: new Date().toISOString() }));
}

function broadcast() {
  snapshot(data => {
    const payload = `data: ${JSON.stringify(data)}\n\n`;
    for (const res of clients) res.write(payload);
  });
}

setInterval(broadcast, 3000);

const server = http.createServer((req, res) => {
  if (req.url === '/api/status') {
    return snapshot(data => { res.writeHead(200, {'Content-Type': 'application/json; charset=utf-8'}); res.end(JSON.stringify(data)); });
  }
  if (req.url === '/events') {
    res.writeHead(200, {'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', Connection: 'keep-alive'});
    clients.add(res); snapshot(data => res.write(`data: ${JSON.stringify(data)}\n\n`));
    req.on('close', () => clients.delete(res));
    return;
  }
  const file = req.url === '/' ? path.join(ROOT, 'index.html') : path.join(ROOT, req.url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, {'Content-Type': file.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8'});
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, HOST, () => console.log(`AI dashboard: http://${HOST}:${PORT}`));
