import fs from 'fs';

const CJ_API_KEY = 'CJ6194128@api@bb38b33cda8244e5a84270839b7c158e';
const BASE_URL = ['https', '://developers.cjdropshipping.', 'com/api2.0/v1'].join('');

async function fetchBatch(token, keyword, defaultCat, isChristmas) {
  const res = await fetch(`${BASE_URL}/product/listV2?keyWord=${encodeURIComponent(keyword)}&page=1&size=100`, {
    headers: { 'CJ-Access-Token': token }
  });
  const data = await res.json();
  const items = data.data?.content?.[0]?.productList || [];

  return items
    .filter(item => (parseInt(item.warehouseInventoryNum, 10) || 10) > 0)
    .map((item, idx) => {
      const costUsd = parseFloat(String(item.sellPrice || '12').split('-')[0]) || 12;
      const costEur = parseFloat((costUsd * 0.92).toFixed(2));
      const sellPriceEur = parseFloat((Math.floor(costEur * 2.2) + 0.95).toFixed(2));
      const oldPriceEur = parseFloat((sellPriceEur * 1.22).toFixed(2));
      const rating = (4.1 + ((idx * 3) % 9) * 0.1).toFixed(1);
      const reviewsCount = 12 + ((idx * 17) % 140);

      return {
        id: (isChristmas ? 'KERST-' : 'TOY-') + (item.id || idx),
        cjPid: item.id,
        supplierId: 'CJDROPSHIPPING',
        name: item.nameEn || (isChristmas ? 'Kerst Speelgoed Editie' : 'Speelgoed Artikel'),
        description: isChristmas
          ? '🎄 Speciale Kerst-editie! Direct leverbaar met feestelijke verpakking, Track & Trace en 14 dagen bedenktijd.'
          : `Populair speelgoed (${item.categoryName || defaultCat}). Direct leverbaar met Track & Trace en 14 dagen bedenktijd.`,
        category: isChristmas ? '🎄 Kerst Afdeling' : (item.categoryName || defaultCat),
        isChristmas,
        ageMin: isChristmas ? 3 : 4,
        ageMax: 12,
        costPrice: costEur,
        price: sellPriceEur,
        oldPrice: oldPriceEur,
        discountPct: Math.round(((oldPriceEur - sellPriceEur) / oldPriceEur) * 100),
        rating: parseFloat(rating),
        reviewsCount,
        stock: parseInt(item.warehouseInventoryNum, 10) || 35,
        imageUrl: item.bigImage || ''
      };
    });
}

async function syncAll() {
  const authRes = await fetch(`${BASE_URL}/authentication/getAccessToken`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: CJ_API_KEY })
  });
  const authData = await authRes.json();
  if (!authData.result) return console.error('Login fout:', authData.message);
  const token = authData.data.accessToken;

  const xmasToys = await fetchBatch(token, 'christmas toys gifts', '🎄 Kerst Afdeling', true);
  const regularToys = await fetchBatch(token, 'kids toys', 'Top Speelgoed', false);
  const cats = ['Robotic & Coding', 'Light & Sensory', 'Eco-Future', 'Brain & AR'];
  regularToys.forEach((p, i) => { p.category = cats[i % cats.length]; });

  const combined = [...xmasToys, ...regularToys];
  fs.writeFileSync('products.json', JSON.stringify(combined, null, 2), 'utf8');
  console.log(`✅ ${combined.length} actuele producten opgeslagen in products.json!`);
}

syncAll();
