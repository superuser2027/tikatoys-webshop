import fs from 'fs';

const catalog = [
  { cat: 'Bouwsets & LEGO', ageMin: 6, ageMax: 12, base: 14.50, icon: '🏎️', color: '#dc2626', items: ['Politie Achtervolging Bouwset', 'Brandweer Kazerne met Ladderwagen', 'Ruimteraket Lanceerbasis', 'Snelle Formule Racewagen', 'Stadscafé & Winkelstraat'] },
  { cat: 'Houten Speelgoed', ageMin: 1, ageMax: 4, base: 8.90, icon: '🚂', color: '#d97706', items: ['Houten Treinset 45-delig', 'Regenboog Stapeltoren', 'Houten Vormenstoof Boerderij', 'Houten Speelkeuken Pannenset', 'Houten Blokkenkar met Letters'] },
  { cat: 'Bordspellen & Puzzels', ageMin: 6, ageMax: 99, base: 11.20, icon: '🎲', color: '#4f46e5', items: ['Familie Bordspel Stratego Junior', '30 Seconds Junior Partyspel', 'Legpuzzel Nederlandse Molens 1000 stuks', 'Wie Ben Ik? Raadspel', 'Vier op een Rij Reiseditie'] },
  { cat: 'Buitenspeelgoed', ageMin: 4, ageMax: 12, base: 12.75, icon: '⚽', color: '#059669', items: ['Oranje Voetbal Maat 4 + Pomp', 'Opvouwbare Kinderstep met LED-wielen', 'Waterpistool Super Blaster XL', 'Tafeltennisset voor Buiten', 'Badminton & Beachball Combi Set'] },
  { cat: 'Knuffels & Poppen', ageMin: 0, ageMax: 8, base: 7.40, icon: '🧸', color: '#db2777', items: ['Zachte Pluche Nijntje stijl Konijn 35cm', 'Interactieve Babypop met Flesje', 'Reuzen Knuffelbeer Bruin 60cm', 'Poppenwagen Opvouwbaar Roze', 'Knuffel Eenhoorn met Glitters'] },
  { cat: 'Educatief & STEM', ageMin: 5, ageMax: 14, base: 15.80, icon: '🔬', color: '#0891b2', items: ['Digitale Kindermicroscoop 200x Zoom', 'Zonne-energie Robot Bouwpakket 6-in-1', 'Interactieve Wereldbol met Quiz', 'Magnetische Tegels Bouwset 64-delig', 'Scheikunde & Kristallen Experimenteerdoos'] },
  { cat: 'RC & Elektronisch', ageMin: 6, ageMax: 16, base: 18.50, icon: '🤖', color: '#2563eb', items: ['Op afstand bestuurbare Stuntauto 360°', 'Mini Drone met Hoogtebehoud', 'Walkie-Talkie Set 3km Bereik', 'Programmeerbare Dansende Robot', 'Kinder Karaoke Microfoon Bluetooth'] },
  { cat: 'Creatief & Knutselen', ageMin: 3, ageMax: 10, base: 6.50, icon: '🎨', color: '#9333ea', items: ['Strijkkralen Mega Emmer 5000 stuks', 'Boetseerklei Speelset IJsjesmaker', '3D-Pen voor Kinderen incl. Filament', 'Schilderen op Nummer Dieren', 'Sieraden & Armbandjes Maakset'] }
];

const products = [];
let idCounter = 1;

for (let round = 0; round < 3; round++) {
  for (const group of catalog) {
    for (const itemName of group.items) {
      if (products.length >= 100) break;
      const suffix = round === 0 ? '' : (round === 1 ? ' - Deluxe Editie' : ' - Voordeelbundel');
      const fullName = `${itemName}${suffix}`;
      const costPrice = parseFloat((group.base + (round * 4.25) + ((idCounter % 5) * 0.8)).toFixed(2));
      const sellPrice = parseFloat((Math.floor(costPrice * 2.2) + 0.95).toFixed(2));
      const stock = 8 + ((idCounter * 11) % 65);
      const supplierId = 'NL-SUP-' + String((idCounter % 5) + 1).padStart(2, '0');

      const bg = encodeURIComponent(group.color);
      const icon = group.icon;
      const label = encodeURIComponent(group.cat);
      const imageUrl = `data:image/svg+xml;utf8,<svg xmlns="http://w3.org" width="400" height="250"><rect width="100%" height="100%" fill="${bg}"/><text x="50%" y="45%" font-size="70" text-anchor="middle" dominant-baseline="middle">${icon}</text><text x="50%" y="80%" font-family="sans-serif" font-size="20" font-weight="bold" fill="white" text-anchor="middle">${label}</text></svg>`;

      products.push({
        id: 'NL' + String(idCounter).padStart(3, '0'),
        supplierId,
        name: fullName,
        description: `Direct leverbaar in Nederland (${group.cat}). Geschikt voor kinderen van ${group.ageMin} tot ${group.ageMax} jaar. Inclusief Nederlandse handleiding en CE-keurmerk.`,
        category: group.cat,
        ageMin: group.ageMin,
        ageMax: group.ageMax,
        costPrice,
        price: sellPrice,
        stock,
        imageUrl
      });
      idCounter++;
    }
  }
}

fs.writeFileSync('products.json', JSON.stringify(products, null, 2), 'utf8');
console.log('100 Nederlandse speelgoedproducten geladen in products.json!');
