import fs from 'fs';

const categories = ['Blokken', 'Buitenspeelgoed', 'Spellen', 'Knuffels', 'Educatief', 'LEGO', 'Poppen', 'Elektronisch'];
const catKeywords = {
  'Blokken': 'wooden,blocks,toy',
  'Buitenspeelgoed': 'soccer,ball,outdoor,toy',
  'Spellen': 'boardgame,puzzle',
  'Knuffels': 'teddybear,plush,toy',
  'Educatief': 'microscope,science,toy',
  'LEGO': 'lego,bricks,toy',
  'Poppen': 'doll,toy',
  'Elektronisch': 'robot,drone,toy'
};
const ageGroups = [
  { label: '0-3 jaar', min: 0, max: 3 },
  { label: '4-7 jaar', min: 4, max: 7 },
  { label: '8-12 jaar', min: 8, max: 12 },
  { label: '13-18 jaar', min: 13, max: 18 }
];
const adjectives = ['Super', 'Magische', 'Houten', 'Interactieve', 'Kleurrijke', 'Deluxe', 'Mega', 'Slimme', 'Zachte', 'Avontuurlijke'];
const nouns = {
  'Blokken': ['Bouwset', 'Torenblokken', 'Kasteelset', 'Letterblokken', 'Knikkerbaan'],
  'Buitenspeelgoed': ['Voetbal', 'Springtouw', 'Waterpistool', 'Frisbee', 'Step'],
  'Spellen': ['Bordspel', 'Kaartspel', 'Puzzel 500 stuks', 'Geheugenspel', 'Strategie Spel'],
  'Knuffels': ['Beer', 'Eenhoorn', 'Dino', 'Hondje', 'Konijn'],
  'Educatief': ['Rekenbox', 'Wereldbol', 'Microscoop', 'Letterspel', 'Experimenteerdoos'],
  'LEGO': ['Raceauto', 'Ruimteschip', 'Politiebureau', 'Brandweerwagen', 'Stadscafé'],
  'Poppen': ['Babypop', 'Poppenhuis', 'Kledingset', 'Kinderwagen', 'Modepop'],
  'Elektronisch': ['Robot', 'Walkie-Talkie', 'Mini Drone', 'Karaoke Microfoon', 'Kinder-tablet']
};

let csv = 'supplier_id,product_id,name_nl,description_nl,category,age_min,age_max,price_eur,stock,image_url\n';

for (let i = 1; i <= 100; i++) {
  const supplierId = 'SU' + String((i % 10) + 1).padStart(3, '0');
  const productId = 'P' + String(i).padStart(3, '0');
  const cat = categories[i % categories.length];
  const age = ageGroups[i % ageGroups.length];
  const adj = adjectives[i % adjectives.length];
  const nounList = nouns[cat];
  const noun = nounList[Math.floor(i / categories.length) % nounList.length];
  
  const name = `${adj} ${noun} #${i}`;
  const desc = `Populaire ${cat.toLowerCase()} (${noun.toLowerCase()}) speciaal geselecteerd voor kinderen van ${age.label}.`;
  const costPrice = (4.50 + ((i * 1.73) % 35)).toFixed(2);
  const stock = 5 + ((i * 7) % 95);
  const imageUrl = `https://loremflickr.com{catKeywords[cat]}?lock=${i}`;

  csv += `${supplierId},${productId},${name},${desc},${cat},${age.min},${age.max},${costPrice},${stock},${imageUrl}\n`;
}

fs.writeFileSync('supplier-feed.csv', csv, 'utf8');
console.log('100 producten + foto-URLs gegenereerd!');
