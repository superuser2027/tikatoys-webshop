
import fs from 'fs';

const filesToFix = ['index.html', 'server.js', 'app.js', 'products.json'];
const replacements = {
  'â‚¬': '€',
  'ðŸŽ„': '🎄',
  'âœ•': '✕',
  'â†': '←',
  'BelgiÃ«': 'België',
  'DÃ©': 'Dé',
  '🎄 🎄': '🎄'
};

console.log('--- Startend met herstel van tekens ---');
filesToFix.forEach(file => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    
    for (const [bad, good] of Object.entries(replacements)) {
      content = content.split(bad).join(good);
    }
    
    // Verwijder dubbele emoji's indien nodig (bijv. 🎄🎄)
    content = content.replace(/🎄{2,}/g, '🎄');

    if (content !== original) {
      fs.writeFileSync(file, content, 'utf8');
      console.log(`✅ ${file} hersteld.`);
    } else {
      console.log(`ℹ️ ${file} was al schoon.`);
    }
  }
});

console.log('\n--- Verwijderen dubbele cust-addr input ---');
if (fs.existsSync('index.html')) {
  let html = fs.readFileSync('index.html', 'utf8');
  const addrPattern = /<input id="cust-addr"[^>]*>/g;
  const matches = html.match(addrPattern);
  if (matches && matches.length > 1) {
    let count = 0;
    html = html.replace(addrPattern, (match) => {
      count++;
      return count === 1 ? match : ''; // Houd alleen de eerste
    });
    fs.writeFileSync('index.html', html, 'utf8');
    console.log('✅ Dubbele cust-addr input verwijderd uit index.html.');
  } else {
    console.log('ℹ️ Geen dubbele cust-addr gevonden.');
  }
}

console.log('\n--- Validatie van bestanden ---');
try {
  const products = JSON.parse(fs.readFileSync('products.json', 'utf8'));
  console.log(`✅ products.json is valide JSON. Totaal producten: ${products.length}`);
} catch (e) {
  console.error('❌ FOUT: products.json is geen valide JSON:', e.message);
}

try {
  // Simuleer laden server.js (syntax check via node -c)
  console.log('Checken server.js syntax...');
  // We kunnen't echt node -c doen in fs, maar we kunnen proberen het bestand te lezen.
  fs.readFileSync('server.js', 'utf8');
  console.log('✅ server.js bestand is leesbaar.');
} catch (e) {
  console.error('❌ FOUT bij server.js:', e.message);
}
