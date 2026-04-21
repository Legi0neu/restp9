const http = require('http');
const fs = require('fs');

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  const match = req.method === 'DELETE' && req.url.match(/^\/items\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1], 10);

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
      items.splice(index, 1);
      fs.writeFile('data.json', JSON.stringify(items, null, 2), (err) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Cannot write file' }));
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ deleted: id }));
      });
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);
