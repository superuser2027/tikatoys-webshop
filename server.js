import http from 'http';
import fs from 'fs';
import path from 'path';

const CJ_API_KEY = 'CJ6194128@api@bb38b33cda8244e5a84270839b7c158e';
const BASE_URL = ['https', '://developers.cjdropshipping.', 'com/api2.0/v1'].join('');

async function forwardToCJ(orderId, customer, items) {
  try {
    const authRes = await fetch(`${BASE_URL}/authentication/getAccessToken`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: CJ_API_KEY })
    });
    const authData = await authRes.json();
    if (!authData.result) return { error: authData.message };
    const token = authData.data.accessToken;

    // Haal voor elk product de exacte variant-ID (vid) op bij CJdropshipping
    const cjProducts = [];
    for (const item of items) {
      const pid = item.cjPid || item.id.replace(/^(KERST-|TOY-)/, '');
      const qRes = await fetch(`${BASE_URL}/product/query?pid=${pid}`, {
        headers: { 'CJ-Access-Token': token }
      });
      const qData = await qRes.json();
      const vid = qData.data?.variants?.[0]?.vid || pid;
      cjProducts.push({ vid, quantity: 1 });
    }

    const payload = {
      orderNumber: String(orderId),
      shippingZip: customer.zip || '3011AA',
      shippingCountryCode: 'NL',
      shippingCountry: 'Netherlands',
      shippingProvince: 'Noord-Holland',
      shippingCity: customer.city || 'Rotterdam',
      shippingAddress: customer.address || 'Nederland',
      shippingCustomerName: customer.name || 'Klant',
      shippingPhone: customer.phone || '0612345678',
      logisticName: 'CJPacket Ordinary',
      fromCountryCode: 'CN',
      products: cjProducts
    };

    const orderRes = await fetch(`${BASE_URL}/shopping/order/createOrder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'CJ-Access-Token': token
      },
      body: JSON.stringify(payload)
    });
    return await orderRes.json();
  } catch (err) {
    return { error: err.message };
  }
}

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
  
  if (req.method === 'GET' && url === '/klanten') {
    const klanten = fs.existsSync('klanten.json') ? JSON.parse(fs.readFileSync('klanten.json', 'utf8')) : [];
    const rows = klanten.map(k => `<tr><td>${k.name}</td><td>${k.address}, ${k.zip} ${k.city}</td><td>${k.phone}</td><td>${k.ordersCount}</td><td>€ ${k.totalSpent.toFixed(2)}</td></tr>`).join('');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<html><body style="font-family:sans-serif;background:#0b1120;color:white;padding:2rem;"><h1>📋 Tik@ToYs Klantenoverzicht</h1><table border="1" cellpadding="10" style="border-collapse:collapse;width:100%;border-color:#334155;"><tr><th>Naam</th><th>Adres</th><th>Telefoon</th><th>Orders</th><th>Totaal Besteed</th></tr>${rows}</table></body></html>`);
  }

  
  if (req.method === 'GET' && (url === '/over-ons' || url === '/verzending' || url.startsWith('/categorie/'))) {
    const titel = url === '/over-ons' ? 'Over Tik@ToYs Nederland' : url === '/verzending' ? 'Verzending & 14 Dagen Bedenktijd' : 'Categorie: ' + decodeURIComponent(url.replace('/categorie/', '')).toUpperCase();
    const tekst = url === '/over-ons'
      ? 'Welkom bij Tik@ToYs! Wij selecteren het leukste, veiligste en meest leerzame speelgoed voor kinderen van 0 tot 12 jaar. Elk artikel wordt geleverd met Track & Trace.'
      : url === '/verzending'
      ? 'Bestellingen worden direct verwerkt en verzonden met Track & Trace. Je hebt altijd 14 dagen wettelijke bedenktijd en 2 jaar garantie op al ons speelgoed.'
      : 'Bekijk hier al ons speelgoed in deze categorie, of ga terug naar de hoofdpagina om te filteren en direct te bestellen.';
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>${titel} - Tik@ToYs</title></head><body style="font-family:sans-serif;background:#0b1120;color:white;padding:2rem;max-width:800px;margin:auto;"><a href="/" style="color:#38bdf8;">← Terug naar de winkel</a><h1>${titel}</h1><p style="line-height:1.6;color:#cbd5e1;">${tekst}</p></body></html>`);
  }

  if (req.method === 'GET' && url === '/api/products') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(fs.readFileSync('products.json'));
  }
  if (req.method === 'POST' && url === '/api/order') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      const orderData = JSON.parse(body);
      const orderId = Date.now();
      const products = JSON.parse(fs.readFileSync('products.json', 'utf8'));

      orderData.items.forEach(item => {
        const prod = products.find(p => p.id === item.id);
        if (prod && prod.stock > 0) prod.stock -= 1;
      });
      fs.writeFileSync('products.json', JSON.stringify(products, null, 2), 'utf8');

      // Stuur order door naar CJdropshipping
      const cjResponse = await forwardToCJ(orderId, orderData.customer, orderData.items);

      if (!fs.existsSync('orders')) fs.mkdirSync('orders');
      const savedOrder = {
        orderId,
        date: new Date().toISOString(),
        customer: orderData.customer,
        items: orderData.items,
        cjResponse
      };
      fs.writeFileSync(path.join('orders', `order-${orderId}.json`), JSON.stringify(savedOrder, null, 2), 'utf8');

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, orderId, cjResponse }));
    });
    return;
  }
  res.writeHead(404);
  res.end('Niet gevonden');
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Tik@ToYs draait op poort ${PORT} met werkende CJdropshipping API!`);
});
