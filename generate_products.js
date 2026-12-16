const fs = require('fs');
const base = JSON.parse(fs.readFileSync('products.json', 'utf8'));

const categories = [
  'Robotic & Coding',
  'Light & Sensory',
  'Eco-Future',
  'Brain & AR',
  '🎄 Kerst Afdeling'
];

const images = base.map(p => p.imageUrl);
const products = [];

for (let i = 0; i < 200; i++) {
  const t = base[i % base.length];
  const cat = categories[i % categories.length];

  const ageMin =
    cat === 'Light & Sensory'
      ? Math.floor(Math.random() * 4)
      : cat === '🎄 Kerst Afdeling'
      ? 3
      : Math.floor(Math.random() * 6) + 3;

  const ageMax = ageMin + Math.floor(Math.random() * (16 - ageMin));
  const price = parseFloat((t.price * (0.7 + Math.random() * 0.6)).toFixed(2));
  const oldPrice = parseFloat((price * 1.25).toFixed(2));
  const discountPct = Math.round((1 - price / oldPrice) * 100);

  products.push({
    id: `TIK${String(i + 1).padStart(3, '0')}-${Date.now()}-${i}`,
    supplierId: t.supplierId,
    name: i % base.length === 0 ? t.name : `${t.name} #${i + 1}`,
    description: t.description,
    category: cat,
    ageMin,
    ageMax,
    costPrice: parseFloat((t.costPrice * (0.9 + Math.random() * 0.4)).toFixed(2)),
    price,
    oldPrice,
    stock: Math.floor(Math.random() * 5000) + 10,
    rating: parseFloat((4 + Math.random()).toFixed(1)),
    reviewsCount: Math.floor(Math.random() * 500) + 10,
    discountPct,
    isChristmas: cat === '🎄 Kerst Afdeling',
    imageUrl: images[i % images.length]
  });
}

fs.writeFileSync('products.json', JSON.stringify(products, null, 2));
console.log('products.json written:', products.length);
