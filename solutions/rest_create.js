const http = require('http');
const fs = require('fs');

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/items') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      let newItem;
      try {
        newItem = JSON.parse(body);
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
        items.push(newItem);
        fs.writeFile('data.json', JSON.stringify(items, null, 2), (err) => {
          if (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'Cannot write file' }));
          }
          res.writeHead(201, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(newItem));
        });
      });
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);
