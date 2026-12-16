import fs from 'fs';

let html = fs.readFileSync('index.html', 'utf8');
if (!html.includes('id="cust-zip"')) {
  const extraInputs = `
    <input type="text" id="cust-zip" placeholder="Postcode (bijv. 3011 AA)" style="width:100%;padding:0.6rem;margin-bottom:0.5rem;border:1px solid #334155;background:#0f172a;color:white;border-radius:6px;">
    <input type="text" id="cust-city" placeholder="Woonplaats" style="width:100%;padding:0.6rem;margin-bottom:0.5rem;border:1px solid #334155;background:#0f172a;color:white;border-radius:6px;">
    <input type="text" id="cust-phone" placeholder="Telefoonnummer" style="width:100%;padding:0.6rem;margin-bottom:0.8rem;border:1px solid #334155;background:#0f172a;color:white;border-radius:6px;">`;
  html = html.replace('<button class="buy-btn" onclick="checkout()">', extraInputs + '\n    <button class="buy-btn" onclick="checkout()">');
  fs.writeFileSync('index.html', html, 'utf8');
}

let app = fs.readFileSync('app.js', 'utf8');
app = app.replace(
  "const address = document.getElementById('cust-addr').value || 'Nederland';",
  `const address = document.getElementById('cust-addr').value || 'Nederland';
  const zip = document.getElementById('cust-zip')?.value || '3011AA';
  const city = document.getElementById('cust-city')?.value || 'Rotterdam';
  const phone = document.getElementById('cust-phone')?.value || '0612345678';`
);
app = app.replace(
  "customer: { name, address, paymentMethod: selectedPay }",
  "customer: { name, address, zip, city, phone, paymentMethod: selectedPay }"
);
fs.writeFileSync('app.js', app, 'utf8');

let srv = fs.readFileSync('server.js', 'utf8');
srv = srv.replace("shippingZip: '1011AB',", "shippingZip: customer.zip || '3011AA',")
         .replace("shippingCity: 'Amsterdam',", "shippingCity: customer.city || 'Rotterdam',")
         .replace("shippingPhone: '0612345678',", "shippingPhone: customer.phone || '0612345678',");

const klantenRoute = `
  if (req.method === 'GET' && url === '/klanten') {
    const klanten = fs.existsSync('klanten.json') ? JSON.parse(fs.readFileSync('klanten.json', 'utf8')) : [];
    const rows = klanten.map(k => \`<tr><td>\${k.name}</td><td>\${k.address}, \${k.zip} \${k.city}</td><td>\${k.phone}</td><td>\${k.ordersCount}</td><td>€ \${k.totalSpent.toFixed(2)}</td></tr>\`).join('');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(\`<html><body style="font-family:sans-serif;background:#0b1120;color:white;padding:2rem;"><h1>📋 Tik@ToYs Klantenoverzicht</h1><table border="1" cellpadding="10" style="border-collapse:collapse;width:100%;border-color:#334155;"><tr><th>Naam</th><th>Adres</th><th>Telefoon</th><th>Orders</th><th>Totaal Besteed</th></tr>\${rows}</table></body></html>\`);
  }
`;

if (!srv.includes("url === '/klanten'")) {
  srv = srv.replace("if (req.method === 'GET' && url === '/api/products') {", klantenRoute + "\n  if (req.method === 'GET' && url === '/api/products') {");
}

const saveCustomerCode = `
      const klanten = fs.existsSync('klanten.json') ? JSON.parse(fs.readFileSync('klanten.json', 'utf8')) : [];
      const orderTotal = orderData.items.reduce((s, i) => s + Number(i.price || 0), 0);
      const existing = klanten.find(k => k.phone === orderData.customer.phone && k.name === orderData.customer.name);
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += orderTotal;
        existing.lastOrder = new Date().toISOString();
      } else {
        klanten.push({ ...orderData.customer, ordersCount: 1, totalSpent: orderTotal, lastOrder: new Date().toISOString() });
      }
      fs.writeFileSync('klanten.json', JSON.stringify(klanten, null, 2), 'utf8');
`;

if (!srv.includes('klanten.json')) {
  srv = srv.replace("if (!fs.existsSync('orders')) fs.mkdirSync('orders');", saveCustomerCode + "\n      if (!fs.existsSync('orders')) fs.mkdirSync('orders');");
}

fs.writeFileSync('server.js', srv, 'utf8');
console.log('✅ Kassa, CJdropshipping adreskoppeling en klanten.json zijn bijgewerkt!');
