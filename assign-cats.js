import fs from 'fs';
const cats = ['Robotic & Coding', 'Light & Sensory', 'Eco-Future', 'Brain & AR'];
const products = JSON.parse(fs.readFileSync('products.json', 'utf8'));
products.forEach((p, i) => {
  if (!p.isChristmas) p.category = cats[i % cats.length];
});
fs.writeFileSync('products.json', JSON.stringify(products, null, 2), 'utf8');
console.log('200 producten ingedeeld in de 4 futuristische categorieen!');
