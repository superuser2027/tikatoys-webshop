import fs from 'fs';

const csv = fs.readFileSync('supplier-feed.csv', 'utf8').trim();
const lines = csv.split(/\r?\n/);
const headers = lines[0].split(',');

const products = lines.slice(1).map(line => {
  const cols = line.split(',');
  const row = {};
  headers.forEach((h, idx) => row[h.trim()] = cols[idx]?.trim());

  const cost = parseFloat(row.price_eur);
  const sellPrice = Math.floor(cost * 2.2) + 0.95;

  return {
    id: row.product_id,
    supplierId: row.supplier_id,
    name: row.name_nl,
    description: row.description_nl,
    category: row.category,
    ageMin: parseInt(row.age_min, 10),
    ageMax: parseInt(row.age_max, 10),
    costPrice: cost,
    price: parseFloat(sellPrice.toFixed(2)),
    stock: parseInt(row.stock, 10),
    imageUrl: row.image_url
  };
});

fs.writeFileSync('products.json', JSON.stringify(products, null, 2), 'utf8');
console.log('products.json bijgewerkt met foto-URLs!');
