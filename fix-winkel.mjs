import fs from 'fs';

// 1. Geef alle producten echte Nederlandse speelgoedcategorieën en werkende productfoto's
const categories = [
  '🧱 Bouwen & Constructie',
  '🧸 Knuffels & Poppen',
  '🏎️ Auto\'s & Actie',
  '🎲 Bordspellen & Puzzels',
  '🎄 Kerstcadeaus'
];

const sampleImages = [
  'https://unsplash.com',
  'https://unsplash.com',
  'https://unsplash.com',
  'https://unsplash.com',
  'https://unsplash.com',
  'https://unsplash.com'
];

const dutchNames = [
  'Kleurrijke Houten Blokkenset (100-delig)',
  'Zachte Knuffelbeer Max met Sjaal',
  'Snelle Raceauto Turbo X met Licht & Geluid',
  'Familie Bordspel & Avonturenpuzzel',
  'Magische Kersttrein voor onder de Boom',
  'Creatieve Bouw- & Knikkerbaan Set',
  'Interactieve Dansende Speelgoedpuppy',
  'Magnetische Tegels Bouwset (64 stuks)'
];

let products = fs.existsSync('products.json') ? JSON.parse(fs.readFileSync('products.json', 'utf8')) : [];
products = products.map((p, i) => {
  const cat = p.isChristmas ? '🎄 Kerstcadeaus' : categories[i % (categories.length - 1)];
  const img = (p.imageUrl && p.imageUrl.startsWith('http')) ? p.imageUrl : sampleImages[i % sampleImages.length];
  return {
    ...p,
    name: `${dutchNames[i % dutchNames.length]} #${i + 1}`,
    category: cat,
    imageUrl: img,
    fallbackImg: sampleImages[i % sampleImages.length]
  };
});
fs.writeFileSync('products.json', JSON.stringify(products, null, 2), 'utf8');

// 2. Werk index.html bij met passende speelgoedcategorieën en sub-directories
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(/Robotic &amp; Coding|Robotic & Coding/g, '🧱 Bouwen & Constructie')
           .replace(/Light &amp; Sensory|Light & Sensory/g, '🧸 Knuffels & Poppen')
           .replace(/Eco-Future/g, "🏎️ Auto's & Actie")
           .replace(/Brain &amp; AR|Brain & AR/g, '🎲 Bordspellen & Puzzels')
           .replace(/Kerst Afdeling/g, '🎄 Kerstcadeaus')
           .replace(/Galactic Holidays \(Nov-Dec\)/g, '🎁 Cadeauwijzer & Leeftijd')
           .replace(/GALACTIC HOLIDAYS 2026/g, 'DE ONLINE SPEELGOEDWINKEL VAN NEDERLAND');

const subNav = `
<div style="background:#0f172a;border-bottom:1px solid #1e293b;padding:0.45rem 1.5rem;display:flex;gap:1.5rem;font-size:0.85rem;justify-content:center;flex-wrap:wrap;">
  <a href="/" style="color:#38bdf8;text-decoration:none;font-weight:600;">🏠 Winkel</a>
  <a href="/categorie/bouwen" style="color:#cbd5e1;text-decoration:none;">🧱 Bouwen</a>
  <a href="/categorie/knuffels" style="color:#cbd5e1;text-decoration:none;">🧸 Knuffels</a>
  <a href="/categorie/autos" style="color:#cbd5e1;text-decoration:none;">🏎️ Auto's</a>
  <a href="/categorie/spellen" style="color:#cbd5e1;text-decoration:none;">🎲 Spellen</a>
  <a href="/over-ons" style="color:#cbd5e1;text-decoration:none;">ℹ️ Over Tik@ToYs</a>
  <a href="/verzending" style="color:#cbd5e1;text-decoration:none;">🚚 Verzending & Retour</a>
  <a href="/klanten" style="color:#fbbf24;text-decoration:none;">📋 Klanten & Orders</a>
</div>`;

if (!html.includes('/over-ons')) {
  html = html.replace('<header', subNav + '\n<header');
}
fs.writeFileSync('index.html', html, 'utf8');

// 3. Zorg in app.js dat foto's altijd laden (met fallback) en producten direct verschijnen
let app = fs.readFileSync('app.js', 'utf8');
app = app.replace(
  /<img src="\$\{p\.imageUrl\}"/g,
  `<img src="\${p.imageUrl}" onerror="this.onerror=null;this.src='\${p.fallbackImg || 'https://unsplash.com'}'"`
);
fs.writeFileSync('app.js', app, 'utf8');

// 4. Voeg sub-pagina's (/over-ons, /verzending, /categorie/...) toe in server.js
let srv = fs.readFileSync('server.js', 'utf8');
const subPages = `
  if (req.method === 'GET' && (url === '/over-ons' || url === '/verzending' || url.startsWith('/categorie/'))) {
    const titel = url === '/over-ons' ? 'Over Tik@ToYs Nederland' : url === '/verzending' ? 'Verzending & 14 Dagen Bedenktijd' : 'Categorie: ' + decodeURIComponent(url.replace('/categorie/', '')).toUpperCase();
    const tekst = url === '/over-ons'
      ? 'Welkom bij Tik@ToYs! Wij selecteren het leukste, veiligste en meest leerzame speelgoed voor kinderen van 0 tot 12 jaar. Elk artikel wordt geleverd met Track & Trace.'
      : url === '/verzending'
      ? 'Bestellingen worden direct verwerkt en verzonden met Track & Trace. Je hebt altijd 14 dagen wettelijke bedenktijd en 2 jaar garantie op al ons speelgoed.'
      : 'Bekijk hier al ons speelgoed in deze categorie, of ga terug naar de hoofdpagina om te filteren en direct te bestellen.';
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(\`<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>\${titel} - Tik@ToYs</title></head><body style="font-family:sans-serif;background:#0b1120;color:white;padding:2rem;max-width:800px;margin:auto;"><a href="/" style="color:#38bdf8;">← Terug naar de winkel</a><h1>\${titel}</h1><p style="line-height:1.6;color:#cbd5e1;">\${tekst}</p></body></html>\`);
  }
`;

if (!srv.includes("url === '/over-ons'")) {
  srv = srv.replace("if (req.method === 'GET' && url === '/api/products') {", subPages + "\n  if (req.method === 'GET' && url === '/api/products') {");
  fs.writeFileSync('server.js', srv, 'utf8');
}

console.log('✅ Speelgoedcategorieën, Nederlandse namen, foto-fallbacks en sub-pagina\'s zijn aangemaakt!');
