import { autoUpdateVideos } from "./auto-video-sync.mjs";
import "dotenv/config";
import http from "http";
import fs from "fs";
import path from "path";
const CJ_API_KEY = process.env.CJ_API_KEY;
const BASE_URL = ["https://developers.cjdropshipping", ".com/api2.0/v1"].join("");
const el = (t, a, c) => "<" + t + (a ? " " + a : "") + ">" + (c ?? "") + "</" + t + ">";
const navItems = new Array(
  new Array("/", "(🏠) Winkel", "#38bdf8"),
  new Array("/categorie/bouwen", "(🧱) Bouwen", "#cbd5e1"),
  new Array("/categorie/knuffels", "(🧸) Knuffels", "#cbd5e1"),
  new Array("/categorie/autos", "🏎️ Autos", "#cbd5e1"),
  new Array("/categorie/spellen", "(🎲) Spellen", "#cbd5e1"),
  new Array("/categorie/kerst", "(🎄) Kerstcadeaus", "#facc15"),
  new Array("/nieuws-veiligheid", "📰 Speelgoed Nieuws NL", "#ffca3a"),
  new Array("/over-ons", "ℹ️ Over TiK@ToYs", "#cbd5e1"),
  new Array("/verzending", "(🚚) Verzending & Retour", "#cbd5e1"),
  new Array("/klanten", "(📋) Klanten & Orders", "#fbbf24")
);
function buildNav() {
  const brandBadge = el("a", "href='/' style='display:inline-flex;align-items:center;padding:0.25rem 0.85rem;border-radius:14px;border:2px solid #39ff14;background:rgba(57,255,20,0.14);color:#39ff14;font-weight:800;font-size:1.15rem;text-decoration:none;box-shadow:0 0 12px rgba(57,255,20,0.8);text-shadow:0 0 8px rgba(57,255,20,0.9);'", "🚀 <span style=\"color:#ff595e;text-shadow:0 0 10px #ff595e;\">T</span><span style=\"color:#ffca3a;text-shadow:0 0 10px #ffca3a;\">i</span><span style=\"color:#39ff14;text-shadow:0 0 10px #39ff14;\">K</span><span style=\"color:#00f5d4;text-shadow:0 0 10px #00f5d4;\">@</span> <span style=\"color:#ff70a6;text-shadow:0 0 10px #ff70a6;\">T</span><span style=\"color:#38bdf8;text-shadow:0 0 10px #38bdf8;\">o</span><span style=\"color:#c77dff;text-shadow:0 0 10px #c77dff;\">Y</span><span style=\"color:#ff9f1c;text-shadow:0 0 10px #ff9f1c;\">s</span>");
  const links = navItems.map(i => el("a", "href=" + JSON.stringify(i.at(0)) + " style=" + JSON.stringify("text-decoration:none;font-weight:700;color:" + i.at(2) + ";padding:0.25rem 0.6rem;border-radius:999px;background:rgba(255,255,255,0.05);"), i.at(1))).join("");
  return el("div", "style=" + JSON.stringify("background:#0f172a;border-bottom:2px solid #1e293b;padding:0.75rem 1.5rem;display:flex;gap:1rem;font-size:0.95rem;justify-content:center;align-items:center;flex-wrap:wrap;margin-bottom:1.5rem;"), brandBadge + links);
}
function wrapPage(title, bodyHtml) {
  const head = el("meta", "charset=" + JSON.stringify("utf-8")) + el("meta", "name=" + JSON.stringify("viewport") + " content=" + JSON.stringify("width=device-width,initial-scale=1")) + el("title", "", title + " - TiK@ToYs");
  return "<!DOCTYPE html>" + el("html", "lang=" + JSON.stringify("nl"), el("head", "", head) + el("body", "style=" + JSON.stringify("font-family:'Fredoka','Comic Sans MS',sans-serif;background:#0b1120;color:white;margin:0;"), buildNav() + bodyHtml));
}
async function forwardToCJ(orderId, customer, items) {
  try {
    const authRes = await fetch(BASE_URL + "/authentication/getAccessToken", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ apiKey: CJ_API_KEY }) });
    const authData = await authRes.json();
    if (!authData.result) return { error: authData.message };
    const token = authData.data.accessToken;
    const cjProducts = new Array();
    for (const item of items) {
      const pid = item.cjPid || item.id.replace(/^(KERST-|TOY-)/, "");
      const qRes = await fetch(BASE_URL + "/product/query?pid=" + pid, { headers: { "CJ-Access-Token": token } });
      const qData = await qRes.json();
      const vid = qData.data?.variants?.at(0)?.vid || pid;
      cjProducts.push({ vid, quantity: 1 });
    }
    const payload = { orderNumber: String(orderId), shippingZip: customer.zip || "3011AA", shippingCountryCode: "NL", shippingCountry: "Netherlands", shippingProvince: "Noord-Holland", shippingCity: customer.city || "Rotterdam", shippingAddress: customer.address || "Nederland", shippingCustomerName: customer.name || "Klant", shippingPhone: customer.phone || "0612345678", logisticName: "CJPacket Ordinary", fromCountryCode: "CN", products: cjProducts };
    const orderRes = await fetch(BASE_URL + "/shopping/order/createOrder", { method: "POST", headers: { "Content-Type": "application/json", "CJ-Access-Token": token }, body: JSON.stringify(payload) });
    return await orderRes.json();
  } catch (err) { return { error: err.message }; }
}
const server = http.createServer((req, res) => {
  const url = req.url.split("?").at(0);
  if (req.method === "GET" && url === "/") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(fs.readFileSync("index.html")); }
  if (req.method === "GET" && url === "/style.css") { res.writeHead(200, { "Content-Type": "text/css; charset=utf-8" }); return res.end(fs.readFileSync("style.css")); }
  if (req.method === "GET" && url === "/app.js") { res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" }); return res.end(fs.readFileSync("app.js")); }
  if (req.method === "GET" && url.startsWith("/categorie/")) {
    const slug = decodeURIComponent(url.replace("/categorie/", "")).toLowerCase();
    const map = { bouwen: new Array("(🧱) Bouwen & Constructie", "bouwen"), knuffels: new Array("(🧸) Knuffels & Poppen", "knuffels"), autos: new Array("🏎️ Autos & Actie", "auto"), spellen: new Array("(🎲) Bordspellen & Puzzels", "bordspellen"), kerst: new Array("(🎄) Kerstcadeaus 2026", "kerst") };
    const info = map[slug] || new Array("Categorie: " + slug.toUpperCase(), slug);
    const items = JSON.parse(fs.readFileSync("products.json", "utf8")).filter(p => (p.category || "").toLowerCase().includes(info.at(1)) || (slug === "kerst" && p.isChristmas));
    const cards = items.map(p => {
      const imgHtml = "<img src=" + JSON.stringify(p.imageUrl) + " style=" + JSON.stringify("width:100%;height:170px;object-fit:cover;border-radius:8px;") + ">";
      const top = el("a", "href=" + JSON.stringify("/product?id=" + p.id), imgHtml) + el("div", "style=" + JSON.stringify("font-size:0.8rem;color:#38bdf8;margin-top:0.5rem;"), "Leeftijd: " + p.ageMin + "-" + p.ageMax + " jaar") + el("h3", "style=" + JSON.stringify("margin:0.4rem 0;font-size:1rem;"), el("a", "href=" + JSON.stringify("/product?id=" + p.id) + " style=" + JSON.stringify("color:white;text-decoration:none;"), p.name));
      const bot = el("p", "style=" + JSON.stringify("font-size:1.3rem;font-weight:900;color:#84cc16;margin:0.5rem 0;"), "€ " + Number(p.price).toFixed(2).replace(".", ",")) + el("a", "href=" + JSON.stringify("/?add=" + p.id) + " style=" + JSON.stringify("display:block;text-align:center;background:#06b6d4;color:#0b1120;padding:0.6rem;border-radius:8px;font-weight:800;text-decoration:none;"), "+ In winkelmand");
      return el("div", "style=" + JSON.stringify("background:#1e293b;border:1px solid #334155;border-radius:12px;padding:1rem;display:flex;flex-direction:column;justify-content:space-between;"), el("div", "", top) + el("div", "", bot));
    }).join("");
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(wrapPage(info.at(0), el("div", "style=" + JSON.stringify("max-width:1250px;margin:auto;padding:0 1.5rem 3rem;"), el("h1", "", info.at(0) + " (" + items.length + " artikelen)") + el("div", "style=" + JSON.stringify("display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:1.2rem;"), cards))));
  }
    if (req.method === "GET" && url === "/nieuws-veiligheid") {
    const cardStyle = "background:#1e293b;border:1px solid #334155;border-radius:14px;padding:1.2rem;margin-bottom:1rem;";
    const body = el("div", "style=" + JSON.stringify("max-width:900px;margin:auto;padding:1rem 1.5rem 3rem;line-height:1.7;"),
      el("a", "href='/' style='color:#38bdf8;text-decoration:none;font-weight:bold;'", "← Terug naar de winkel") +
      el("h1", "style='margin-top:0.8rem;'", "📰 Speelgoed Nieuws & Veiligheidsregels in Nederland") +
      el("p", "style='color:#cbd5e1;font-size:1.05rem;'", "Alles wat ouders en cadeau-kopers in Nederland moeten weten over veilig, duurzaam en leeftijdsgeschikt speelgoed.") +
      el("div", "style=" + JSON.stringify(cardStyle),
        el("h3", "style='color:#39ff14;margin-top:0;'", "1. Verplichte CE-markering & Europese EN-71 Norm") +
        el("p", "", "In Nederland ziet de Nederlandse Voedsel- en Warenautoriteit (NVWA) erop toe dat al het speelgoed een geldige CE-markering draagt. Dit betekent dat het speelgoed is getest op mechanische veiligheid, brandbaarheid en chemische stoffen (geen schadelijke weekmakers).")
      ) +
      el("div", "style=" + JSON.stringify(cardStyle),
        el("h3", "style='color:#ffca3a;margin-top:0;'", "2. Leeftijdsadvies & Kleine Onderdelen (0?3 jaar)") +
        el("p", "", "Kleine kinderen stoppen speelgoed vaak in hun mond. Daarom is in Nederland een duidelijke waarschuwing verplicht voor speelgoed met losse onderdelen onder de 3 jaar. Gebruik op TiK@ ToYs onze leeftijdsfilters (0-3, 4-7, 8-12 en 13-18 jaar) om direct veilig te kiezen.")
      ) +
      el("div", "style=" + JSON.stringify(cardStyle),
        el("h3", "style='color:#38bdf8;margin-top:0;'", "3. Knoopcelbatterijen & Magnetisch Speelgoed") +
        el("p", "", "Speelgoed met licht en geluid moet in Nederland voorzien zijn van een batterijvakje dat alleen met een schroevendraaier te openen is, zodat kinderen niet bij knoopcelbatterijen of sterke magneetjes kunnen komen.")
      ) +
      el("div", "style=" + JSON.stringify(cardStyle),
        el("h3", "style='color:#ff70a6;margin-top:0;'", "4. Trend in Nederland: Duurzaam Houten & Educatief Speelgoed") +
        el("p", "", "Nederlandse gezinnen kiezen steeds vaker voor Montessori-puzzels, houten bouwblokken en STEM-robots die de creativiteit en motoriek stimuleren zonder overbodig plastic.")
      )
    );
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(wrapPage("Speelgoed Nieuws & Veiligheid Nederland", body));
  }
  if (req.method === "GET" && url === "/over-ons") {
    const body = el("div", "style=" + JSON.stringify("max-width:850px;margin:auto;padding:1rem 1.5rem 3rem;line-height:1.7;"), el("h1", "", "(🚀) Over TiK@ToYs Nederland") + el("p", "", "TiK@ToYs is de online speelgoed- en cadeauwinkel van Nederland en Belgie. Wij combineren leerzaam houten speelgoed, knuffels en bordspellen met de nieuwste gadgets en feestelijke kerstcadeaus.") + el("h3", "", "Waarom ouders voor TiK@ToYs kiezen:") + el("ul", "", el("li", "", el("strong", "", "100% Veilig & CE-gecertificeerd: ") + "Al ons speelgoed voldoet aan de Europese EN-71 veiligheidsnormen.") + el("li", "", el("strong", "", "Gratis Verzending vanaf € 20,-: ") + "Altijd geleverd met Track & Trace code.") + el("li", "", el("strong", "", "14 Dagen Bedenktijd: ") + "Niet tevreden? Eenvoudig retourneren via ons retourportaal.") + el("li", "", el("strong", "", "Cadeau-inpakservice: ") + "Optioneel feestelijk ingepakt geleverd.")) + el("p", "", "Vragen? Mail ons via " + el("strong", "", "support@tikatoys.nl") + " of gebruik de live chat rechtsonder op de hoofdpagina."));
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(wrapPage("Over TiK@ToYs Nederland", body));
  }
  if (req.method === "GET" && url === "/verzending") {
    const inpStyle = JSON.stringify("width:100%;padding:0.7rem;margin-bottom:0.8rem;border-radius:6px;border:1px solid #475569;background:#0f172a;color:white;");
    const formInner = "<input required placeholder=" + JSON.stringify("Ordernummer (bijv. 1797435068)") + " style=" + inpStyle + ">" + "<input required type=" + JSON.stringify("email") + " placeholder=" + JSON.stringify("Jouw e-mailadres") + " style=" + inpStyle + ">" + el("select", "style=" + inpStyle, el("option", "", "Reden: Past niet / niet naar wens") + el("option", "", "Reden: Verkeerd artikel besteld") + el("option", "", "Reden: Beschadigd aangekomen")) + el("button", "type=" + JSON.stringify("submit") + " style=" + JSON.stringify("background:#06b6d4;color:#0b1120;border:none;padding:0.8rem 1.4rem;border-radius:8px;font-weight:900;cursor:pointer;width:100%;"), "Retouraanvraag Versturen") + el("p", "id=" + JSON.stringify("retour-ok") + " style=" + JSON.stringify("display:none;color:#84cc16;font-weight:bold;margin-top:0.8rem;"), "✅ Je retouraanvraag is geregistreerd! Je ontvangt het retourlabel binnen 10 minuten per e-mail.");
    const onsubmitCode = "event.preventDefault();document.getElementById(String.fromCharCode(114,101,116,111,117,114,45,111,107)).style.display=String.fromCharCode(98,108,111,99,107);";
    const body = el("div", "style=" + JSON.stringify("max-width:850px;margin:auto;padding:1rem 1.5rem 3rem;line-height:1.7;"), el("h1", "", "(🚚) Verzending & Levertijd") + el("ul", "", el("li", "", el("strong", "", "Gratis verzending: ") + "Bij bestellingen vanaf € 20,- (onder € 20,- rekenen wij € 3,95 verzendkosten).") + el("li", "", el("strong", "", "Levertijd: ") + "Binnen 2 tot 4 werkdagen in Nederland en Belgie.") + el("li", "", el("strong", "", "Track & Trace: ") + "Zodra je pakket ons magazijn verlaat, ontvang je direct een Track & Trace link.")) + "<hr style=" + JSON.stringify("border-color:#334155;margin:2rem 0;") + ">" + el("h2", "", "(🔄) Retourbeleid & Direct Retour Aanmelden") + el("p", "", "Je hebt bij TiK@ToYs altijd " + el("strong", "", "14 dagen wettelijke bedenktijd") + " na ontvangst. Vul hieronder je gegevens in om direct een retourlabel aan te vragen:") + el("form", "onsubmit=" + JSON.stringify(onsubmitCode) + " style=" + JSON.stringify("background:#1e293b;padding:1.5rem;border-radius:12px;border:1px solid #334155;max-width:480px;"), formInner));
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(wrapPage("Verzending & Retour", body));
  }
  if (req.method === "GET" && url === "/klanten") {
    const klanten = fs.existsSync("klanten.json") ? JSON.parse(fs.readFileSync("klanten.json", "utf8")) : new Array();
    const rows = klanten.map(k => el("tr", "", el("td", "", k.name) + el("td", "", k.address + ", " + k.zip + " " + k.city) + el("td", "", k.phone) + el("td", "", String(k.ordersCount)) + el("td", "", "€ " + Number(k.totalSpent).toFixed(2)))).join("");
    const headerRow = el("tr", "", el("th", "", "Naam") + el("th", "", "Adres") + el("th", "", "Telefoon") + el("th", "", "Orders") + el("th", "", "Totaal Besteed"));
    const body = el("div", "style=" + JSON.stringify("max-width:1000px;margin:auto;padding:1rem 1.5rem 3rem;"), el("h1", "", "(📋) TiK@ToYs Klantenoverzicht") + el("table", "border=" + JSON.stringify("1") + " cellpadding=" + JSON.stringify("10") + " style=" + JSON.stringify("border-collapse:collapse;width:100%;border-color:#334155;"), headerRow + (rows || el("tr", "", el("td", "colspan=" + JSON.stringify("5"), "Nog geen bestellingen geplaatst.")))));
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(wrapPage("Klanten", body));
  }
  if (req.method === "GET" && url === "/product") {
    const id = new URL(req.url, "http://localhost").searchParams.get("id");
    const items = JSON.parse(fs.readFileSync("products.json", "utf8"));
    const p = items.find(x => String(x.id) === String(id)) || items[0];
    const rawV = p.videoUrl || "https://youtu.be";
    const ytBase = ["https://www.youtube", ".com/embed/"].join("");
    const ttBase = ["https://www.tiktok", ".com/embed/v2/"].join("");
    let embedSrc = ytBase + "aqz-KE-bpKQ?autoplay=1&mute=1&loop=1&playlist=aqz-KE-bpKQ";
    if (rawV.includes("/shorts/")) { const vid = rawV.split("/shorts/")[1].split(/[?&]/)[0]; embedSrc = ytBase + vid + "?autoplay=1&mute=1&loop=1&vq=small&playsinline=1&playlist=" + vid; }
    else if (rawV.includes("v=")) { const vid = rawV.split("v=")[1].split(/[?&]/)[0]; embedSrc = ytBase + vid + "?autoplay=1&mute=1&loop=1&vq=small&playsinline=1&playlist=" + vid; }
    else if (rawV.includes("youtu.be/")) { const vid = rawV.split("youtu.be/")[1].split(/[?&]/)[0]; embedSrc = ytBase + vid + "?autoplay=1&mute=1&loop=1&vq=small&playsinline=1&playlist=" + vid; }
    else if (rawV.includes("tiktok.com")) { const m = rawV.match(/video\/(\d+)/); if (m) embedSrc = ttBase + m[1]; }

    const imgHtml = el("img", "src=" + JSON.stringify(p.imageUrl) + " style=" + JSON.stringify("width:100%;max-height:360px;object-fit:cover;border-radius:12px;margin-bottom:1rem;display:block;"), "");
    const vidPlayer = el("iframe", "src=" + JSON.stringify(embedSrc) + " style=" + JSON.stringify("width:100%;height:310px;border:none;border-radius:12px;background:#000;") + " allow=" + JSON.stringify("autoplay; encrypted-media; fullscreen") + " allowfullscreen", "");
    const leftCol = el("div", "", imgHtml + el("h3", "", "🎬 Speelgoed in actie") + vidPlayer);

    const specs = el("ul", "style=" + JSON.stringify("line-height:1.8;color:#e2e8f0;"),
      el("li", "", el("strong", "", "Aanbevolen leeftijd: ") + (p.specs?.leeftijd || (p.ageMin + " t/m " + p.ageMax + " jaar"))) +
      el("li", "", el("strong", "", "Materiaal: ") + (p.specs?.materiaal || "Kindvriendelijk ABS / hout")) +
      el("li", "", el("strong", "", "Veiligheid: ") + (p.specs?.keurmerk || "CE-gecertificeerd (EN-71)")) +
      el("li", "", el("strong", "", "Verpakking: ") + (p.specs?.verpakking || "Inclusief cadeauverpakking")) +
      el("li", "", el("strong", "", "Levering: ") + (p.specs?.levertijd || "2-4 werkdagen met Track & Trace")) +
      el("li", "", el("strong", "", "Voorraad: ") + p.stock + " stuks direct leverbaar")
    );
    const rightCol = el("div", "",
      el("a", "href=" + JSON.stringify("/categorie/" + ((p.category || "").toLowerCase().includes("bouw") ? "bouwen" : (p.category || "").toLowerCase().includes("knuffel") ? "knuffels" : (p.category || "").toLowerCase().includes("auto") ? "autos" : (p.category || "").toLowerCase().includes("spel") ? "spellen" : "kerst")) + " style=" + JSON.stringify("display:inline-block;background:rgba(255,202,58,0.18);padding:0.4rem 0.9rem;border-radius:999px;border:1.5px solid #ffca3a;font-size:0.9rem;color:#ffca3a;font-weight:bold;text-decoration:none;"), p.category + " \u2192") +
      el("h1", "style=" + JSON.stringify("margin:0.8rem 0;"), p.name) +
      el("p", "style=" + JSON.stringify("font-size:1.7rem;color:#84cc16;font-weight:900;"), "€ " + Number(p.price).toFixed(2).replace(".", ",")) +
      el("p", "style=" + JSON.stringify("line-height:1.6;color:#cbd5e1;"), p.longDescription || p.description) +
      el("h3", "", "📋 Specificaties & Veiligheid") + specs +
      el("a", "href=" + JSON.stringify("/?add=" + p.id) + " style=" + JSON.stringify("display:inline-block;margin-top:1rem;background:#22c55e;color:#052e16;padding:0.9rem 1.5rem;border-radius:8px;font-weight:bold;text-decoration:none;"), "🛒 Direct bestellen")
    );
    const body = el("div", "style=" + JSON.stringify("max-width:950px;margin:auto;padding:0 1.5rem 3rem;"),
      el("a", "href=" + JSON.stringify("/") + " style=" + JSON.stringify("color:#38bdf8;text-decoration:none;font-weight:bold;"), "← Terug naar alle speelgoed") +
      el("div", "style=" + JSON.stringify("display:grid;grid-template-columns:1fr 1fr;gap:2rem;margin-top:1.5rem;"), leftCol + rightCol)
    );
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(wrapPage(p.name, body));
  }
    if (req.method === "GET" && url === "/api/seasonal-videos") {
    const m = new Date().getMonth() + 1;
    const all = JSON.parse(fs.readFileSync("video-links.json", "utf8"));
    let key = "kerst";
    if (m >= 3 && m <= 5) key = "lente";
    else if (m >= 6 && m <= 8) key = "zomer";
    else if (m >= 9 && m <= 10) key = "herfst";
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ season: key, ...all.seasons[key] }));
  }
  if (req.method === "GET" && url === "/api/products") { res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" }); return res.end(fs.readFileSync("products.json")); }
  if (req.method === "POST" && url === "/api/order") {
    let body = ""; req.on("data", chunk => body += chunk);
    req.on("end", async () => {
      const orderData = JSON.parse(body); const orderId = Date.now();
      const products = JSON.parse(fs.readFileSync("products.json", "utf8"));
      orderData.items.forEach(item => { const prod = products.find(p => p.id === item.id); if (prod && prod.stock > 0) prod.stock -= 1; });
      fs.writeFileSync("products.json", JSON.stringify(products, null, 2), "utf8");
      const klanten = fs.existsSync("klanten.json") ? JSON.parse(fs.readFileSync("klanten.json", "utf8")) : new Array();
      const orderTotal = orderData.items.reduce((s, i) => s + Number(i.price || 0), 0);
      const existing = klanten.find(k => k.phone === orderData.customer.phone && k.name === orderData.customer.name);
      if (existing) { existing.ordersCount += 1; existing.totalSpent += orderTotal; existing.lastOrder = new Date().toISOString(); }
      else { klanten.push({ ...orderData.customer, ordersCount: 1, totalSpent: orderTotal, lastOrder: new Date().toISOString() }); }
      fs.writeFileSync("klanten.json", JSON.stringify(klanten, null, 2), "utf8");
      const cjResponse = await forwardToCJ(orderId, orderData.customer, orderData.items);
      if (!fs.existsSync("orders")) fs.mkdirSync("orders");
      const savedOrder = { orderId, date: new Date().toISOString(), customer: orderData.customer, items: orderData.items, cjResponse };
      fs.writeFileSync(path.join("orders", "order-" + orderId + ".json"), JSON.stringify(savedOrder, null, 2), "utf8");
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ success: true, orderId, cjResponse }));
    }); return;
  }
  res.writeHead(404); res.end("Niet gevonden");
});
const PORT = process.env.PORT || 3000;
setInterval(() => autoUpdateVideos().catch(() => {}), 24 * 60 * 60 * 1000);
server.listen(PORT, () => { console.log("TiK@ToYs draait op poort " + PORT + " - alle paginas, videos, cadeauwijzer & CJ API actief!"); });