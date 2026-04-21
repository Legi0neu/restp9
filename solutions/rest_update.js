const http = require('http');
const fs = require('fs');

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  const match = req.method === 'PUT' && req.url.match(/^\/items\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1], 10);
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      let updates;
      try {
        updates = JSON.parse(body);
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }

      fs.readFile('data.json', 'utf8', (err, data) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Cannot read file' }));
        }
        const items = JSON.parse(data);
        const index = items.findIndex(i => i.id === id);
        if (index === -1) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Not found' }));
        }
        items[index] = { ...items[index], ...updates };
        fs.writeFile('data.json', JSON.stringify(items, null, 2), (err) => {
          if (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'Cannot write file' }));
          }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(items[index]));
        });
      });
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);
