
let products = [];
let cart = [];
let likes = JSON.parse(localStorage.getItem('tikatoys_likes') || '[]');
let currentCat = '';
let currentAge = '';
let selectedPay = 'iDEAL';









function startSequentialVideos() {
  if (!ghVideos.length) return;
  ['hero-video', 'reel-1', 'reel-2', 'reel-3'].forEach((id, slotIndex) => {
    const v = document.getElementById(id);
    if (!v) return;
    let current = slotIndex % ghVideos.length;
    v.loop = false;
    v.muted = true;
    v.preload = 'auto';
    v.src = ghVideos[current];
    v.play().catch(() => {});
    v.onended = () => {
      current = (current + 1) % ghVideos.length;
      v.src = ghVideos[current];
      v.play().catch(() => {});
    };
  });
}

const ghVideos = ['https://raw.githubusercontent.com/superuser2027/tikatoys-webshop/main/videos/feest1.webm', 'https://raw.githubusercontent.com/superuser2027/tikatoys-webshop/main/videos/feest2.webm', 'https://raw.githubusercontent.com/superuser2027/tikatoys-webshop/main/videos/feest3.webm', 'https://raw.githubusercontent.com/superuser2027/tikatoys-webshop/main/videos/feest4.webm'];

function startSequentialVideos() {
  if (!ghVideos.length) return;
  ['hero-video', 'reel-1', 'reel-2', 'reel-3'].forEach((id, slotIndex) => {
    const v = document.getElementById(id);
    if (!v) return;
    let current = slotIndex % ghVideos.length;
    v.loop = false;
    v.muted = true;
    v.preload = 'auto';
    v.src = ghVideos[current];
    v.play().catch(() => {});
    v.onended = () => {
      current = (current + 1) % ghVideos.length;
      v.src = ghVideos[current];
      v.play().catch(() => {});
    };
  });
}

window.addEventListener('DOMContentLoaded', startSequentialVideos); }
  });

  fetch('/api/products')
    .then(r => r.json())
    .then(data => {
      products = Array.isArray(data) ? data : [];
      updateLikesUI();
      render();
    })
    .catch(() => {
      document.getElementById('result-count').innerText = 'Geen producten geladen';
    });
});

window.setCategory = function(cat, btn) {
  currentCat = cat;
  document.querySelectorAll('.nav-pill').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('section-title').innerText = cat || 'Alle Futuristische Speelgoed Toppers';
  render();
};

window.setAge = function(age) {
  currentAge = age;
  render();
};

window.changeSeason = function(s) {
  const b = document.getElementById('hero-banner');
  const map = {
    holidays: 'linear-gradient(135deg, #7f1d1d, #991b1b, #14532d)',
    winter: 'linear-gradient(135deg, #0369a1, #38bdf8)',
    spring: 'linear-gradient(135deg, #15803d, #84cc16)',
    summer: 'linear-gradient(135deg, #ea580c, #06b6d4)',
    future: 'linear-gradient(135deg, #581c87, #334155)'
  };
  if (b) b.style.background = map[s] || map.holidays;
};

window.render = function() {
  const q = (document.getElementById('search')?.value || '').toLowerCase();
  const filtered = products.filter(p => {
    if (q && !(p.name || '').toLowerCase().includes(q) && !(p.description || '').toLowerCase().includes(q)) return false;
    if (currentCat) {
      if (currentCat.includes('Kerst')) {
        if (!p.isChristmas && !(p.category || '').includes('Kerst')) return false;
      } else if (p.category !== currentCat) return false;
    }
    if (currentAge) {
      const [min, max] = currentAge.split('-').map(Number);
      if ((p.ageMax || 12) < min || (p.ageMin || 3) > max) return false;
    }
    return true;
  });

  document.getElementById('result-count').innerText = filtered.length + ' artikelen';
  document.getElementById('grid').innerHTML = filtered.map(p => {
    const isLiked = likes.includes(p.id);
    const stars = '★'.repeat(Math.round(p.rating || 5)) + '☆'.repeat(5 - Math.round(p.rating || 5));
    return `
      <div class="card">
        <span class="discount-badge">-${p.discountPct || 18}%</span>
        ${p.isChristmas ? '<span class="xmas-badge">🎄 KERST TOPPER</span>' : ''}
        <button class="like-btn" onclick="toggleLike('${p.id}')">${isLiked ? '❤️' : '🤍'}</button>
        <div>
          <img src="${p.imageUrl}" alt="${p.name}" loading="lazy">
          <div class="stars">${stars} <span style="color:#94a3b8;font-weight:400;">(${p.reviewsCount || 24})</span></div>
          <h3 style="margin:0.4rem 0;font-size:1.05rem;">${p.name}</h3>
          <p style="font-size:0.85rem;color:#cbd5e1;margin:0 0 0.6rem;">${p.description}</p>
        </div>
        <div>
          <div style="font-size:0.85rem;color:#84cc16;font-weight:700;">● Op voorraad (${p.stock || 25} stuks)</div>
          <div class="price-row">
            <span class="price">€ ${Number(p.price).toFixed(2).replace('.', ',')}</span>
            <span class="old-price">€ ${Number(p.oldPrice || p.price * 1.2).toFixed(2).replace('.', ',')}</span>
          </div>
          <button class="buy-btn" onclick="addToCart('${p.id}')">+ In winkelmand</button>
        </div>
      </div>`;
  }).join('');
};

window.toggleLike = function(id) {
  likes = likes.includes(id) ? likes.filter(x => x !== id) : [...likes, id];
  localStorage.setItem('tikatoys_likes', JSON.stringify(likes));
  updateLikesUI();
  render();
};

function updateLikesUI() {
  document.getElementById('like-count').innerText = likes.length;
  const likedProds = products.filter(p => likes.includes(p.id));
  document.getElementById('wishlist-items').innerHTML = likedProds.length ? likedProds.map(p =>
    `<div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px solid #334155;">
      <span style="font-size:0.9rem;">${p.name}</span>
      <button onclick="addToCart('${p.id}')" style="background:#06b6d4;color:#0b1120;font-weight:bold;border:none;padding:4px 8px;border-radius:4px;cursor:pointer;">+ Mand</button>
    </div>`
  ).join('') : '<p style="color:#94a3b8;">Klik op het hartje bij een product om het op te slaan!</p>';
}

window.shareWishlist = function() {
  const link = window.location.origin + '/?lijst=' + likes.join(',');
  navigator.clipboard?.writeText(link);
  alert('Deellink gekopieerd voor familie & vrienden:\n' + link);
};

window.toggleDrawer = function(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = el.style.display === 'block' ? 'none' : 'block';
};

window.addToCart = function(id) {
  const prod = products.find(p => p.id === id);
  if (prod) cart.push(prod);
  updateCart();
};

window.updateCart = function() {
  document.getElementById('cart-count').innerText = cart.length;
  document.getElementById('cart-items').innerHTML = cart.map((c, idx) =>
    `<div style="display:flex;justify-content:space-between;margin-bottom:0.4rem;font-size:0.9rem;">
      <span>${c.name}</span>
      <span>€ ${Number(c.price).toFixed(2).replace('.', ',')} <a href="#" onclick="cart.splice(${idx},1);updateCart();return false;" style="color:#f87171;text-decoration:none;">✕</a></span>
    </div>`
  ).join('');
  const wrapCost = document.getElementById('gift-wrap')?.checked ? 2.95 : 0;
  const total = cart.reduce((s, c) => s + Number(c.price), 0) + wrapCost;
  document.getElementById('cart-total').innerText = total.toFixed(2).replace('.', ',');
};

window.selectPay = function(el, method) {
  selectedPay = method;
  document.querySelectorAll('.pay-opt').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  document.getElementById('selected-pay-label').innerText = method;
};

window.checkout = function() {
  if (!cart.length) return alert('Je winkelmand is nog leeg!');
  const name = document.getElementById('cust-name').value || 'Kerst Klant';
  const address = document.getElementById('cust-addr').value || 'Nederland';
  fetch('/api/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customer: { name, address, paymentMethod: selectedPay }, items: cart })
  })
  .then(r => r.json())
  .then(res => {
    alert(`🎉 Bedankt ${name}! Betaling via ${selectedPay} voltooid. Order #${res.orderId} is doorgestuurd!`);
    cart = []; updateCart(); toggleDrawer('cart-drawer');
  });
};

window.toggleSupport = function() {
  const box = document.getElementById('support-box');
  if (box) box.style.display = box.style.display === 'flex' ? 'none' : 'flex';
};

window.sendSupport = function() {
  const inp = document.getElementById('support-input');
  const txt = inp.value.trim();
  if (!txt) return;
  const msgs = document.getElementById('support-messages');
  msgs.innerHTML += `<div class="msg-user">${txt}</div>`;
  inp.value = '';
  setTimeout(() => {
    let reply = 'Bedankt voor je bericht! Levertijd in NL is 2-4 werkdagen via Sendcloud en je hebt 14 dagen retourrecht.';
    const low = txt.toLowerCase();
    if (low.includes('kerst') || low.includes('cadeau')) reply = '🎄 Klik bovenaan op "🎄 Kerst Afdeling" voor onze populairste kerstcadeaus met ruimte-inpakservice!';
    else if (low.includes('betal') || low.includes('ideal') || low.includes('klarna')) reply = '💳 Bij Tik@ToYs betaal je veilig met iDEAL, Klarna, PayPal, Apple Pay, Creditcard en Bancontact.';
    msgs.innerHTML += `<div class="msg-bot">${reply}</div>`;
    msgs.scrollTop = msgs.scrollHeight;
  }, 300);
};
