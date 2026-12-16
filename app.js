let products = [];
let cart = JSON.parse(localStorage.getItem("tikatoys_cart") || "[]");
let likes = JSON.parse(localStorage.getItem("tikatoys_likes") || "[]");
let currentCat = "";
let currentAge = "";
let selectedPay = "iDEAL";
function toPlaylistEmbed(ids) {
  const base = ["https://www.youtube-nocookie", ".com/embed/"].join("");
  const list = (Array.isArray(ids) && ids.length) ? ids : ["aqz-KE-bpKQ", "YE7VzlLtp-4", "eRsGyueVLvQ"];
  return base + list[0] + "?autoplay=1&mute=1&loop=1&playlist=" + list.join(",") + "&controls=0&modestbranding=1&rel=0&playsinline=1&vq=small";
}
function applySeasonVideos(data) {
  const r = Array.isArray(data?.reels) ? data.reels : [];
  const slots = [
    { id: "hero-video", ids: data?.hero || ["aqz-KE-bpKQ", "YE7VzlLtp-4"] },
    { id: "reel-1", ids: r[0] || ["aqz-KE-bpKQ", "YE7VzlLtp-4"] },
    { id: "reel-2", ids: r[1] || ["eRsGyueVLvQ", "aqz-KE-bpKQ"] },
    { id: "reel-3", ids: r[2] || ["_cMxCa2p5tg", "YE7VzlLtp-4"] },
    { id: "reel-4", ids: r[3] || ["YE7VzlLtp-4", "eRsGyueVLvQ"] },
    { id: "reel-5", ids: r[4] || ["aqz-KE-bpKQ", "_cMxCa2p5tg"] },
    { id: "reel-6", ids: r[5] || ["eRsGyueVLvQ", "YE7VzlLtp-4"] }
  ];
  slots.forEach(s => {
    const el = document.getElementById(s.id);
    if (!el) return;
    const wrap = document.createElement("div");
    wrap.className = s.id === "hero-video" ? "video-frame-wrap hero-frame-wrap" : "video-frame-wrap";
    if (s.id !== "hero-video") wrap.style.cssText = "width:100%;height:100%;";
    const ifr = document.createElement("iframe");
    ifr.src = toPlaylistEmbed(s.ids);
    ifr.loading = "eager";
    ifr.allow = "autoplay; encrypted-media; fullscreen";
    ifr.allowFullscreen = true;
    wrap.appendChild(ifr);
    el.replaceWith(wrap);
  });
}
function startSequentialVideos() {
  fetch("/api/seasonal-videos")
    .then(r => r.json())
    .then(data => applySeasonVideos(data))
    .catch(() => applySeasonVideos(null));
}
window.addEventListener("DOMContentLoaded", () => {
  startSequentialVideos();
  updateCart();
  const params = new URLSearchParams(window.location.search);
  if (params.get("cat")) currentCat = params.get("cat");
  if (params.get("age")) currentAge = params.get("age");
  fetch("/api/products").then(r => r.json()).then(data => {
    products = Array.isArray(data) ? data : [];
    if (params.get("add")) { addToCart(params.get("add")); toggleDrawer("cart-drawer"); }
    if (currentCat) document.getElementById("section-title").innerText = currentCat;
    updateLikesUI(); render();
  }).catch(() => { const el = document.getElementById("result-count"); if (el) el.innerText = "Geen producten geladen"; });
});
window.setCategory = function(cat, btn) {
  currentCat = cat;
  document.querySelectorAll(".nav-pill").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  document.getElementById("section-title").innerText = cat || "Alle Speelgoed Toppers";
  render();
};
window.setAge = function(age) {
  currentAge = age;
  document.getElementById("section-title").innerText = age ? "Speelgoed voor " + age + " jaar" : "Alle Speelgoed Toppers";
  render();
};
window.applyGiftGuide = function(val) {
  if (!val) { currentCat = ""; currentAge = ""; document.getElementById("section-title").innerText = "Alle Speelgoed Toppers"; }
  else if (val === "kerst") { currentAge = ""; currentCat = "Kerstcadeaus"; document.getElementById("section-title").innerText = "Top Kerstcadeaus 2026"; }
  else { currentCat = ""; currentAge = val; document.getElementById("section-title").innerText = "Cadeauwijzer: " + val + " jaar"; }
  render();
};
window.render = function() {
  const q = (document.getElementById("search")?.value || "").toLowerCase();
  const filtered = products.filter(p => {
    if (q && !(p.name || "").toLowerCase().includes(q) && !(p.description || "").toLowerCase().includes(q)) return false;
    if (currentCat) {
      const catLow = currentCat.toLowerCase();
      if (catLow.includes("kerst")) { if (!p.isChristmas && !(p.category || "").toLowerCase().includes("kerst")) return false; }
      else { const cleanCat = catLow.replace(/[^a-z& ]/g, "").trim(); if (!(p.category || "").toLowerCase().includes(cleanCat)) return false; }
    }
    if (currentAge) {
      const parts = currentAge.split("-").map(Number);
      if ((p.ageMax ?? 12) < parts[0] || (p.ageMin ?? 0) > parts[1]) return false;
    }
    return true;
  });
  document.getElementById("result-count").innerText = filtered.length + " artikelen";
  const grid = document.getElementById("grid"); grid.innerHTML = "";
  filtered.forEach(p => {
    const isLiked = likes.includes(p.id);
    const stars = "★".repeat(Math.round(p.rating || 5)) + "☆".repeat(5 - Math.round(p.rating || 5));
    const price = Number(p.price).toFixed(2).replace(".", ",");
    const oldPrice = Number(p.oldPrice || p.price * 1.2).toFixed(2).replace(".", ",");
    const card = document.createElement("div"); card.className = "card";
    const b1 = document.createElement("span"); b1.className = "discount-badge"; b1.innerText = "-" + (p.discountPct || 18) + "%"; card.appendChild(b1);
    if (p.isChristmas) { const b2 = document.createElement("span"); b2.className = "xmas-badge"; b2.innerText = "(🎄) KERST TOPPER"; card.appendChild(b2); }
    const lb = document.createElement("button"); lb.className = "like-btn"; lb.innerText = isLiked ? "❤️" : "(🤍)"; lb.onclick = () => toggleLike(p.id); card.appendChild(lb);
    const top = document.createElement("div");
    const aImg = document.createElement("a"); aImg.href = "/product?id=" + p.id;
    const img = document.createElement("img"); img.src = p.imageUrl; img.alt = p.name; img.loading = "lazy"; img.style.cssText = "width:100%;height:210px;object-fit:cover;border-radius:10px;display:block;"; img.onerror = function(){ this.onerror=null; this.src="https://placehold.co"; };
    aImg.appendChild(img); top.appendChild(aImg);
    const st = document.createElement("div"); st.className = "stars"; st.innerText = stars + " (" + (p.reviewsCount || 24) + ")"; top.appendChild(st);
    const meta = document.createElement("div"); meta.style.cssText = "font-size:0.8rem;margin-top:0.3rem;display:flex;gap:0.4rem;align-items:center;flex-wrap:wrap;";
    const catSlug = (p.category || "").toLowerCase().includes("bouw") ? "bouwen"
      : (p.category || "").toLowerCase().includes("knuffel") ? "knuffels"
      : (p.category || "").toLowerCase().includes("auto") ? "autos"
      : (p.category || "").toLowerCase().includes("spel") ? "spellen"
      : "kerst";
    const catLink = document.createElement("a");
    catLink.href = "/categorie/" + catSlug;
    catLink.style.cssText = "color:#ffca3a;text-decoration:none;font-weight:700;background:rgba(255,202,58,0.15);padding:2px 8px;border-radius:999px;border:1px solid #ffca3a;";
    catLink.innerText = p.category;
    const ageTag = document.createElement("span");
    ageTag.style.cssText = "color:#72efdd;font-weight:600;";
    ageTag.innerText = p.ageMin + "-" + p.ageMax + " jaar";
    meta.appendChild(catLink); meta.appendChild(ageTag); top.appendChild(meta);
    const h3 = document.createElement("h3"); h3.style.cssText = "margin:0.35rem 0;font-size:1.05rem;";
    const aTitle = document.createElement("a"); aTitle.href = "/product?id=" + p.id; aTitle.style.cssText = "color:white;text-decoration:none;"; aTitle.innerText = p.name + " (🔍)";
    h3.appendChild(aTitle); top.appendChild(h3);
    const desc = document.createElement("p"); desc.style.cssText = "font-size:0.85rem;color:#cbd5e1;margin:0 0 0.6rem;"; desc.innerText = p.description; top.appendChild(desc);
    card.appendChild(top);
    const bot = document.createElement("div");
    const stk = document.createElement("div"); stk.style.cssText = "font-size:0.85rem;color:#84cc16;font-weight:700;"; stk.innerText = "● Op voorraad (" + (p.stock || 25) + " stuks)"; bot.appendChild(stk);
    const pr = document.createElement("div"); pr.className = "price-row";
    const sp1 = document.createElement("span"); sp1.className = "price"; sp1.innerText = "€ " + price; pr.appendChild(sp1);
    const sp2 = document.createElement("span"); sp2.className = "old-price"; sp2.innerText = "€ " + oldPrice; pr.appendChild(sp2);
    bot.appendChild(pr);
    const btn = document.createElement("button"); btn.className = "buy-btn"; btn.innerText = "+ In winkelmand"; btn.onclick = () => addToCart(p.id); bot.appendChild(btn);
    card.appendChild(bot); grid.appendChild(card);
  });
};
window.toggleLike = function(id) { likes = likes.includes(id) ? likes.filter(x => x !== id) : likes.concat(id); localStorage.setItem("tikatoys_likes", JSON.stringify(likes)); updateLikesUI(); render(); };
function updateLikesUI() { document.getElementById("like-count").innerText = likes.length; const likedProds = products.filter(p => likes.includes(p.id)); const box = document.getElementById("wishlist-items"); box.innerHTML = ""; if (!likedProds.length) { const p = document.createElement("p"); p.style.color = "#94a3b8"; p.innerText = "Klik op het hartje bij een product om het op te slaan!"; box.appendChild(p); return; } likedProds.forEach(p => { const row = document.createElement("div"); row.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px solid #334155;"; const sp = document.createElement("span"); sp.style.fontSize = "0.9rem"; sp.innerText = p.name; const btn = document.createElement("button"); btn.style.cssText = "background:#06b6d4;color:#0b1120;font-weight:bold;border:none;padding:4px 8px;border-radius:4px;cursor:pointer;"; btn.innerText = "+ Mand"; btn.onclick = () => addToCart(p.id); row.appendChild(sp); row.appendChild(btn); box.appendChild(row); }); }
window.shareWishlist = function() { const link = window.location.origin + "/?lijst=" + likes.join(","); navigator.clipboard?.writeText(link); alert("Deellink gekopieerd: " + link); };
window.toggleDrawer = function(id) { const el = document.getElementById(id); if (el) el.style.display = el.style.display === "block" ? "none" : "block"; };
window.addToCart = function(id) { const prod = products.find(p => p.id === id); if (prod) { cart.push(prod); localStorage.setItem("tikatoys_cart", JSON.stringify(cart)); } updateCart(); };
window.updateCart = function() { document.getElementById("cart-count").innerText = cart.length; const box = document.getElementById("cart-items"); box.innerHTML = ""; cart.forEach((c, idx) => { const row = document.createElement("div"); row.style.cssText = "display:flex;justify-content:space-between;margin-bottom:0.4rem;font-size:0.9rem;"; const s1 = document.createElement("span"); s1.innerText = c.name; const s2 = document.createElement("span"); s2.innerText = "€ " + Number(c.price).toFixed(2).replace(".", ",") + " "; const del = document.createElement("a"); del.href = "#"; del.style.cssText = "color:#f87171;text-decoration:none;font-weight:bold;"; del.innerText = "✕"; del.onclick = (e) => { e.preventDefault(); cart.splice(idx, 1); localStorage.setItem("tikatoys_cart", JSON.stringify(cart)); updateCart(); }; s2.appendChild(del); row.appendChild(s1); row.appendChild(s2); box.appendChild(row); }); const wrapCost = document.getElementById("gift-wrap")?.checked ? 2.95 : 0; const total = cart.reduce((s, c) => s + Number(c.price), 0) + wrapCost; document.getElementById("cart-total").innerText = total.toFixed(2).replace(".", ","); };
window.selectPay = function(el, method) { selectedPay = method; document.querySelectorAll(".pay-opt").forEach(o => o.classList.remove("selected")); el.classList.add("selected"); document.getElementById("selected-pay-label").innerText = method; };
window.checkout = function() { if (!cart.length) return alert("Je winkelmand is nog leeg!"); const name = document.getElementById("cust-name")?.value || "Klant"; const address = document.getElementById("cust-addr")?.value || "Nederland"; const zip = document.getElementById("cust-zip")?.value || "3011AA"; const city = document.getElementById("cust-city")?.value || "Rotterdam"; const phone = document.getElementById("cust-phone")?.value || "0612345678"; fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customer: { name, address, zip, city, phone, paymentMethod: selectedPay }, items: cart }) }).then(r => r.json()).then(res => { alert("Bedankt " + name + "! Order #" + res.orderId + " is doorgestuurd!"); cart = []; localStorage.setItem("tikatoys_cart", "[]"); updateCart(); toggleDrawer("cart-drawer"); }); };
window.toggleSupport = function() { const box = document.getElementById("support-box"); if (box) box.style.display = box.style.display === "flex" ? "none" : "flex"; };
window.sendSupport = function() { const inp = document.getElementById("support-input"); const txt = inp.value.trim(); if (!txt) return; const msgs = document.getElementById("support-messages"); const u = document.createElement("div"); u.className = "msg-user"; u.innerText = txt; msgs.appendChild(u); inp.value = ""; setTimeout(() => { let reply = "Bedankt voor je bericht! Levertijd in NL is 2-4 werkdagen."; const low = txt.toLowerCase(); if (low.includes("kerst")) reply = "Klik bovenaan op Kerstcadeaus of gebruik de Cadeauwijzer!"; const b = document.createElement("div"); b.className = "msg-bot"; b.innerText = reply; msgs.appendChild(b); msgs.scrollTop = msgs.scrollHeight; }, 300); };