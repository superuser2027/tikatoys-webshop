import http from 'http';
import fs from 'fs';
import path from 'path';

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (req.method === 'GET' && url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync('index.html'));
  }
  if (req.method === 'GET' && url === '/style.css') {
    res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
    return res.end(fs.readFileSync('style.css'));
  }
  if (req.method === 'GET' && url === '/app.js') {
    res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
    return res.end(fs.readFileSync('app.js'));
  }
  if (req.method === 'GET' && url === '/api/products') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(fs.readFileSync('products.json'));
  }
  if (req.method === 'POST' && url === '/api/order') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const orderData = JSON.parse(body);
      const orderId = Date.now();
      const products = JSON.parse(fs.readFileSync('products.json', 'utf8'));

      orderData.items.forEach(item => {
        const prod = products.find(p => p.id === item.id);
        if (prod && prod.stock > 0) prod.stock -= 1;
      });
      fs.writeFileSync('products.json', JSON.stringify(products, null, 2), 'utf8');

      if (!fs.existsSync('orders')) fs.mkdirSync('orders');
      fs.writeFileSync(path.join('orders', `order-${orderId}.json`), JSON.stringify({ orderId, date: new Date().toISOString(), ...orderData }, null, 2), 'utf8');

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, orderId }));
    });
    return;
  }
  res.writeHead(404);
  res.end('Niet gevonden');
});

server.listen(3000, () => {
  console.log('Tik@ToYs draait nu 100% werkend op http://localhost:3000');
});
