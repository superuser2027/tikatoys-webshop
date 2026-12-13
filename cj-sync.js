import fs from 'fs';

const CJ_API_KEY = 'CJ6194128@api@bb38b33cda8244e5a84270839b7c158e';
const BASE_URL = ['https', '://developers.cjdropshipping.', 'com/api2.0/v1'].join('');

async function syncCJProducts() {
  console.log('1. Inloggen bij CJdropshipping API...');
  const authRes = await fetch(`${BASE_URL}/authentication/getAccessToken`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: CJ_API_KEY })
  });
  const authData = await authRes.json();
  if (!authData.result) {
    return console.error('❌ Login fout:', authData.message);
  }
  const token = authData.data.accessToken;
  console.log('✅ Ingelogd! Token ontvangen.');

  console.log('2. Echte speelgoedproducten + fotos ophalen...');
  const prodRes = await fetch(`${BASE_URL}/product/listV2?keyWord=kids%20toys&page=1&size=100`, {
    headers: { 'CJ-Access-Token': token }
  });
  const prodData = await prodRes.json();
  const items = prodData.data?.content?.[0]?.productList || [];

  if (!items.length) {
    return console.log('⚠️ Geen producten teruggekregen:', JSON.stringify(prodData));
  }

  const formatted = items.map((item, idx) => {
    const costUsd = parseFloat(String(item.sellPrice || '10').split('-')[0]) || 10;
    const costEur = parseFloat((costUsd * 0.92).toFixed(2));
    const sellPriceEur = parseFloat((Math.floor(costEur * 2.2) + 0.95).toFixed(2));

    return {
      id: item.id || ('CJ' + idx),
      supplierId: 'CJDROPSHIPPING',
      name: item.nameEn || 'Speelgoed Artikel',
      description: `Direct leverbaar via CJdropshipping (${item.categoryName || 'Speelgoed'}). Inclusief Track & Trace en 14 dagen bedenktijd.`,
      category: item.categoryName || 'Speelgoed',
      ageMin: 3,
      ageMax: 12,
      costPrice: costEur,
      price: sellPriceEur,
      stock: parseInt(item.warehouseInventoryNum, 10) || 25,
      imageUrl: item.bigImage || ''
    };
  });

  fs.writeFileSync('products.json', JSON.stringify(formatted, null, 2), 'utf8');
  console.log(`🎉 Klaar! ${formatted.length} echte CJdropshipping-producten met officiële foto's opgeslagen in products.json!`);
}

syncCJProducts();
