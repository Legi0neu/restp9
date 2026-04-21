const http = require('http');
const fs = require('fs');

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  const match = req.method === 'GET' && req.url.match(/^\/items\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1], 10);
    fs.readFile('data.json', 'utf8', (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Cannot read file' }));
      }
      const items = JSON.parse(data);
      const item = items.find(i => i.id === id);
      if (!item) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Not found' }));
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(item));
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);
