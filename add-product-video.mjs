import fs from 'fs';

// 1. Verrijk products.json met speelgoedvideo's, uitgebreide uitleg en specificaties
let products = fs.existsSync('products.json') ? JSON.parse(fs.readFileSync('products.json', 'utf8')) : [];
const demoVideos = [
  'https://mozilla.net',
  'https://w3.org'
];

products = products.map((p, i) => ({
  ...p,
  videoUrl: p.videoUrl || demoVideos[i % demoVideos.length],
  longDescription: `${p.name} is speciaal geselecteerd door Tik@ToYs voor eindeloos en veilig speelplezier. Dit speelgoed stimuleert de creativiteit, fijne motoriek en verbeeldingskracht van kinderen. Gemaakt van hoogwaardig, kindvriendelijk materiaal en volledig getest volgens de Europese CE-veiligheidsnormen.`,
  specs: {
    leeftijd: `${p.ageMin || 3} t/m ${p.ageMax || 12} jaar`,
    materiaal: 'Kindvriendelijk & duurzaam ABS / hout',
    keurmerk: 'CE-gecertificeerd (EN-71)',
    verpakking: 'Inclusief luxe cadeauverpakking',
    levertijd: 'Direct verzonden met Track & Trace'
  }
}));
fs.writeFileSync('products.json', JSON.stringify(products, null, 2), 'utf8');

// 2. Voeg een uitgebreide product-detailpagina (/product?id=...) toe aan server.js
let srv = fs.readFileSync('server.js', 'utf8');
const productPageRoute = `
  if (req.method === 'GET' && url === '/product') {
    const id = new URL(req.url, 'http://localhost').searchParams.get('id');
    const items = JSON.parse(fs.readFileSync('products.json', 'utf8'));
    const p = items.find(x => String(x.id) === String(id)) || items[0];
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(\`<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><title>\${p.name} - Tik@ToYs</title></head>
<body style="font-family:sans-serif;background:#0b1120;color:white;padding:2rem;max-width:950px;margin:auto;">
  <a href="/" style="color:#38bdf8;text-decoration:none;font-weight:bold;">← Terug naar alle speelgoed</a>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:2rem;margin-top:1.5rem;">
    <div>
      <img src="\${p.imageUrl}" style="width:100%;border-radius:12px;margin-bottom:1rem;">
      <h3>🎬 Speelgoed in actie (Video)</h3>
      <video src="\${p.videoUrl}" controls autoplay muted loop style="width:100%;border-radius:12px;background:#000;"></video>
    </div>
    <div>
      <span style="background:#1e293b;padding:0.3rem 0.7rem;border-radius:6px;font-size:0.85rem;">\${p.category}</span>
      <h1 style="margin:0.8rem 0;">\${p.name}</h1>
      <p style="font-size:1.6rem;color:#38bdf8;font-weight:bold;">€ \${Number(p.price).toFixed(2)}</p>
      <p style="line-height:1.6;color:#cbd5e1;">\${p.longDescription}</p>
      <h3>📋 Specificaties & Veiligheid</h3>
      <ul style="line-height:1.8;color:#e2e8f0;">
        <li><strong>Aanbevolen leeftijd:</strong> \${p.specs.leeftijd}</li>
        <li><strong>Materiaal:</strong> \${p.specs.materiaal}</li>
        <li><strong>Veiligheid:</strong> \${p.specs.keurmerk}</li>
        <li><strong>Verpakking:</strong> \${p.specs.verpakking}</li>
        <li><strong>Levering:</strong> \${p.specs.levertijd}</li>
        <li><strong>Voorraad:</strong> \${p.stock} stuks direct leverbaar</li>
      </ul>
      <a href="/?add=\${p.id}" style="display:inline-block;margin-top:1rem;background:#22c55e;color:#052e16;padding:0.9rem 1.5rem;border-radius:8px;font-weight:bold;text-decoration:none;">🛒 Direct bestellen</a>
    </div>
  </div>
</body></html>\`);
  }
`;

if (!srv.includes("url === '/product'")) {
  srv = srv.replace("if (req.method === 'GET' && url === '/api/products') {", productPageRoute + "\n  if (req.method === 'GET' && url === '/api/products') {");
  fs.writeFileSync('server.js', srv, 'utf8');
}

// 3. Maak productkaarten in app.js klikbaar naar /product?id=...
let app = fs.readFileSync('app.js', 'utf8');
app = app.replace(/<h3>\$\{p\.name\}<\/h3>/g, `<h3><a href="/product?id=\${p.id}" style="color:white;text-decoration:none;">\${p.name} 🔍</a></h3>`);
fs.writeFileSync('app.js', app, 'utf8');
console.log('✅ Productvideo en uitgebreide productpagina (/product) toegevoegd!');
