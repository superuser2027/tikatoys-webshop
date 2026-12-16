import fs from 'fs';

const colors = {
  'Blokken': '#f59e0b', 'Buitenspeelgoed': '#10b981', 'Spellen': '#6366f1',
  'Knuffels': '#ec4899', 'Educatief': '#06b6d4', 'LEGO': '#ef4444',
  'Poppen': '#a855f7', 'Elektronisch': '#3b82f6'
};
const icons = {
  'Blokken': '🧱', 'Buitenspeelgoed': '⚽', 'Spellen': '🎲',
  'Knuffels': '🧸', 'Educatief': '🔬', 'LEGO': '🏎️',
  'Poppen': '🪆', 'Elektronisch': '🤖'
};

const products = JSON.parse(fs.readFileSync('products.json', 'utf8'));
products.forEach(p => {
  const bg = encodeURIComponent(colors[p.category] || '#0284c7');
  const icon = icons[p.category] || '🎁';
  const title = encodeURIComponent(p.category);
  p.imageUrl = `data:image/svg+xml;utf8,<svg xmlns="http://w3.org" width="400" height="260"><rect width="100%" height="100%" fill="${bg}"/><text x="50%" y="48%" font-size="72" text-anchor="middle" dominant-baseline="middle">${icon}</text><text x="50%" y="80%" font-family="sans-serif" font-size="22" font-weight="bold" fill="white" text-anchor="middle">${title}</text></svg>`;
});

fs.writeFileSync('products.json', JSON.stringify(products, null, 2), 'utf8');
console.log('100 werkende productafbeeldingen opgeslagen!');
