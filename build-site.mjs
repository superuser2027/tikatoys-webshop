import fs from 'fs';

const html = `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tik@ToYs NL | Futuristische Speelgoed & Kerst Superstore</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="ticker-wrap">
    <div class="ticker">
      <span>🎄 GALACTIC HOLIDAYS: TOT 35% KORTING OP ALLE SPEELGOED TOPPERS!</span>
      <span>🚚 GRATIS VERZENDING VANAF € 20,- IN HEEL NEDERLAND</span>
      <span>🎁 INCLUSIEF GRATIS RUIMTE-CADEAUVERPAKKING</span>
      <span>💳 VEILIG BETALEN MET iDEAL, KLARNA, PAYPAL, APPLE PAY & CREDITCARD</span>
    </div>
  </div>

  <header>
    <div class="logo">🚀 Tik<span class="at">@</span>ToYs <small style="font-size:0.85rem;background:#06b6d4;color:#0b1120;padding:2px 8px;border-radius:6px;font-weight:900;">NL</small></div>
    <div class="search-bar">
      <input type="text" id="search" placeholder="Zoek speelgoed, robot, kerstcadeau..." oninput="render()">
    </div>
    <div class="header-actions">
      <select id="season-select" onchange="changeSeason(this.value)">
        <option value="holidays">🎄 Galactic Holidays (Nov-Dec)</option>
        <option value="winter">❄️ Winter Tech (Jan-Feb)</option>
        <option value="spring">🌱 Solar Spring (Mrt-Mei)</option>
        <option value="summer">☀️ Cyber Summer (Jun-Aug)</option>
        <option value="future">🔮 Back to Future (Sep-Okt)</option>
      </select>
      <button class="icon-btn" onclick="toggleDrawer('wishlist-drawer')">❤️ Likes (<span id="like-count">0</span>)</button>
      <button class="icon-btn" style="background:#06b6d4;color:#0b1120;" onclick="toggleDrawer('cart-drawer')">🛒 Mandje (<span id="cart-count">0</span>)</button>
    </div>
  </header>

  <nav class="cat-nav">
    <button class="nav-pill active" onclick="setCategory('', this)">Alles</button>
    <button class="nav-pill" onclick="setCategory('Robotic & Coding', this)">🤖 Robotic & Coding</button>
    <button class="nav-pill" onclick="setCategory('Light & Sensory', this)">💡 Light & Sensory</button>
    <button class="nav-pill" onclick="setCategory('Eco-Future', this)">🌿 Eco-Future</button>
    <button class="nav-pill" onclick="setCategory('Brain & AR', this)">🧠 Brain & AR</button>
    <button class="nav-pill xmas-pill" onclick="setCategory('🎄 Kerst Afdeling', this)">🎄 Kerst Afdeling</button>
  </nav>

  <section class="hero-section">
    <div class="hero-banner" id="hero-banner">
      <span style="background:#facc15;color:#0b1120;font-weight:900;padding:4px 12px;border-radius:20px;width:fit-content;margin-bottom:0.8rem;">🎅 GALACTIC HOLIDAYS 2026</span>
      <h2>Magische Feestcadeaus voor elk kind!</h2>
      <p>Ontdek onze futuristische speelgoedcollectie en speciale Kerst-afdeling. Direct uit voorraad geleverd met gratis ruimte-cadeauverpakking.</p>
      <button class="hero-cta" onclick="setCategory('🎄 Kerst Afdeling')">Bekijk de Kerst Afdeling →</button>
    </div>

    <div class="video-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;">
        <strong>🎬 Tik@ToYs Kerst & Tech Commercial</strong>
        <span style="background:#ef4444;padding:2px 8px;border-radius:10px;font-size:0.75rem;font-weight:bold;">LIVE</span>
      </div>
      <video id="hero-video" autoplay muted loop playsinline controls></video>
      <p style="font-size:0.85rem;color:#cbd5e1;margin:0.6rem 0 0;">✨ Slim, duurzaam & lichtgevend speelgoed voor onder de kerstboom.</p>
    </div>
  </section>

  <section class="video-reels">
    <div class="reel-item">
      <video id="reel-1" autoplay muted loop playsinline></video>
      <div class="reel-label"><span>🎄 Magische Kerst Cadeaus</span><span style="color:#facc15;">KERST 2026</span></div>
    </div>
    <div class="reel-item">
      <video id="reel-2" autoplay muted loop playsinline></video>
      <div class="reel-label"><span>🤖 Robotic & Coding Actie</span><span style="color:#06b6d4;">#TikAToYs</span></div>
    </div>
    <div class="reel-item">
      <video id="reel-3" autoplay muted loop playsinline></video>
      <div class="reel-label"><span>💡 Light & Sensory Speelgoed</span><span style="color:#84cc16;">POPULAIR</span></div>
    </div>
  </section>

  <div class="container">
    <h3 style="text-align:center;margin-bottom:0.5rem;">Shoppen per leeftijd</h3>
    <div class="age-bubbles">
      <div class="age-bubble" onclick="setAge('')">🌟<br>Alle<br>Leeftijden</div>
      <div class="age-bubble" onclick="setAge('0-3')">🍼<br>0 - 3<br>Jaar</div>
      <div class="age-bubble" onclick="setAge('4-7')">🧸<br>4 - 7<br>Jaar</div>
      <div class="age-bubble" onclick="setAge('8-12')">🚀<br>8 - 12<br>Jaar</div>
      <div class="age-bubble" onclick="setAge('13-18')">🎮<br>13 - 18<br>Jaar</div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;margin:1.5rem 0 1rem;">
      <h2 id="section-title" style="margin:0;">Alle Futuristische Speelgoed Toppers</h2>
      <span id="result-count" style="font-weight:700;color:#06b6d4;">Laden...</span>
    </div>
    <div id="grid" class="grid"></div>
  </div>

  <div id="wishlist-drawer" class="drawer">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <h3>❤️ Jouw Verlanglijst</h3>
      <button onclick="toggleDrawer('wishlist-drawer')" style="border:none;background:none;color:white;font-size:1.2rem;cursor:pointer;">✕</button>
    </div>
    <div id="wishlist-items" style="margin:1rem 0;"></div>
    <button class="buy-btn" onclick="shareWishlist()">🔗 Deel verlanglijst met familie</button>
  </div>

  <div id="cart-drawer" class="drawer">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <h3>🛒 Jouw Winkelmand</h3>
      <button onclick="toggleDrawer('cart-drawer')" style="border:none;background:none;color:white;font-size:1.2rem;cursor:pointer;">✕</button>
    </div>
    <div id="cart-items" style="margin:1rem 0;"></div>
    <label style="display:block;margin:0.6rem 0;font-size:0.9rem;cursor:pointer;">
      <input type="checkbox" id="gift-wrap" onchange="updateCart()"> 🎁 Ruimte-cadeauverpakking (+ € 2,95)
    </label>
    <p style="font-size:1.2rem;"><strong>Totaal: € <span id="cart-total">0,00</span></strong></p>

    <div class="pay-methods">
      <div class="pay-opt selected" onclick="selectPay(this, 'iDEAL')">🏦 iDEAL</div>
      <div class="pay-opt" onclick="selectPay(this, 'Klarna')">🛍️ Klarna</div>
      <div class="pay-opt" onclick="selectPay(this, 'PayPal')">🅿️ PayPal</div>
      <div class="pay-opt" onclick="selectPay(this, 'Apple Pay')"> Apple Pay</div>
      <div class="pay-opt" onclick="selectPay(this, 'Creditcard')">💳 Visa/MC</div>
      <div class="pay-opt" onclick="selectPay(this, 'Bancontact')">🇧🇪 Bancontact</div>
    </div>

    <input type="text" id="cust-name" placeholder="Voor- en achternaam" style="width:100%;padding:0.6rem;margin-bottom:0.5rem;border:1px solid #334155;background:#0f172a;color:white;border-radius:6px;">
    <input type="text" id="cust-addr" placeholder="Straat + huisnr, Postcode Plaats" style="width:100%;padding:0.6rem;margin-bottom:0.8rem;border:1px solid #334155;background:#0f172a;color:white;border-radius:6px;">
    <button class="buy-btn" onclick="checkout()">Afrekenen met <span id="selected-pay-label">iDEAL</span></button>
  </div>

  <button class="support-btn" onclick="toggleSupport()">💬 Klantenservice & Hulp</button>
  <div id="support-box" class="support-box">
    <div class="support-header">
      <span>🎧 Tik@ToYs Support</span>
      <button onclick="toggleSupport()" style="background:none;border:none;color:white;cursor:pointer;font-weight:bold;">✕</button>
    </div>
    <div id="support-messages" class="support-messages">
      <div class="msg-bot">Hoi! 👋 Welkom bij <b>Tik@ToYs</b>. Vraag mij gerust om cadeautips, levertijd of betaalopties!</div>
    </div>
    <div style="display:flex;border-top:1px solid #334155;">
      <input type="text" id="support-input" placeholder="Typ je vraag..." style="flex:1;border:none;padding:0.7rem;background:#0f172a;color:white;outline:none;" onkeypress="if(event.key==='Enter')sendSupport()">
      <button onclick="sendSupport()" style="background:#06b6d4;color:#0b1120;border:none;padding:0 1rem;font-weight:bold;cursor:pointer;">Stuur</button>
    </div>
  </div>

  <footer>
    <div class="footer-grid">
      <div><h3 style="color:white;">🚀 Tik@ToYs Nederland</h3><p>Dé futuristische speelgoed- en kerstspecialist voor Nederland en België. Inclusief Sendcloud Track & Trace en 14 dagen retourrecht.</p></div>
      <div><h4 style="color:white;">Klantenservice</h4><p>📦 Levertijd: 2-4 werkdagen<br>🔄 14 Dagen Bedenktijd<br>🎁 Ruimte-inpakservice<br>📧 support@tikatoys.nl</p></div>
      <div><h4 style="color:white;">Veilig Betalen</h4><div class="pay-badges"><span>iDEAL</span><span>Klarna.</span><span>PayPal</span><span>Apple Pay</span><span>Mastercard</span><span>VISA</span><span>Bancontact</span></div></div>
    </div>
  </footer>
  <script src="app.js"></script>
</body>
</html>`;

fs.writeFileSync('index.html', html, 'utf8');
console.log('Schone index.html zonder vreemde tekens opgeslagen!');
