const fs = require('fs');
const path = require('path');

function fixMojibake(text) {
  let s = text;
  s = s.replace(/â‚¬/g, '€');
  s = s.replace(/ðŸŽ„/g, '🎄');
  s = s.replace(/âœ•/g, '✕');
  s = s.replace(/â†/g, '←');
  s = s.replace(/BelgiÃ«/g, 'België');
  s = s.replace(/DÃ©/g, 'Dé');
  if (/[ÃÂâ€ðŸœ]/i.test(s)) {
    try {
      const bytes = Buffer.from(s, 'latin1');
      const fixed = Buffer.from(bytes).toString('utf8');
      if (!/[ÃÂâ€ðŸœ]/i.test(fixed)) s = fixed;
    } catch {}
  }
  return s;
}

function collapseEmojis(str) {
  return str.replace(/\p{Extended_Pictographic}\s*\p{Extended_Pictographic}/gu, '$1');
}

function removeFirstInputLines(lines) {
  const out = [];
  let found = false;
  for (const line of lines) {
    if (line.includes('<input id="cust-addr"')) {
      if (!found) {
        out.push(line);
        found = true;
      }
    } else {
      out.push(line);
    }
  }
  return out;
}

function updateEnv(content) {
  const lines = content.split('\n');
  const existing = lines.find(l => l.startsWith('CJ_API_KEY='));
  if (!existing) {
    lines.push('CJ_API_KEY=your-cj-api-key-placeholder');
  }
  return lines.join('\n');
}

function main() {
  const dir = './';
  // index.html
  let idxHtml = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  idxHtml = fixMojibake(idxHtml);
  idxHtml = collapseEmojis(idxHtml);
  const linesIdx = idxHtml.split('\n');
  const idxHtmlAfterDup = removeFirstInputLines(linesIdx);
  fs.writeFileSync(path.join(dir, 'index.html'), idxHtmlAfterDup.join('\n'));

  // server.js – leave unchanged
  fs.writeFileSync(path.join(dir, 'server.js'), fs.readFileSync(path.join(dir, 'server.js'), 'utf8'));

  // app.js
  let appJs = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
  appJs = fixMojibake(appJs);
  appJs = collapseEmojis(appJs);
  fs.writeFileSync(path.join(dir, 'app.js'), appJs);

  // products.json
  let prodJson = fs.readFileSync(path.join(dir, 'products.json'), 'utf8');
  prodJson = fixMojibake(prodJson);
  prodJson = collapseEmojis(prodJson);
  fs.writeFileSync(path.join(dir, 'products.json'), prodJson);

  // .env
  let envContent = fs.readFileSync(path.join(dir, '.env'), 'utf8');
  let envOut = updateEnv(envContent);
  fs.writeFileSync(path.join(dir, '.env'), envOut);
}

main();
