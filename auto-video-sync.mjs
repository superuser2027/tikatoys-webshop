import fs from "fs";

const YT = ["https://www.youtube", ".com"].join("");
const SAFE_ANIMATION_IDS = ["aqz-KE-bpKQ", "LXb3EKWsInQ", "YE7VzlLtp-4", "xQ6xgDI7Whc"];
const BLOCKED_WORDS = ["sleep", "delta", "meditation", "relaxing", "asmr", "rain", "study", "hours", "music"];

async function isGoodToyOrAnimVideo(id) {
  try {
    const checkUrl = YT + "/oembed?url=" + encodeURIComponent(YT + "/watch?v=" + id) + "&format=json";
    const res = await fetch(checkUrl);
    if (!res.ok) return false;
    const data = await res.json();
    const title = (data.title || "").toLowerCase();
    if (BLOCKED_WORDS.some(w => title.includes(w))) return false;
    return true;
  } catch {
    return false;
  }
}

async function searchVerifiedIds(query, fallbackList, count = 5) {
  try {
    const res = await fetch(YT + "/results?search_query=" + encodeURIComponent(query), {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }
    });
    const html = await res.text();
    const rawIds = Array.from(new Set(Array.from(html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)).map(m => m[1])));
    const verified = [];
    for (const id of rawIds) {
      if (verified.length >= count) break;
      if (await isGoodToyOrAnimVideo(id)) verified.push(id);
    }
    return verified.length ? verified : fallbackList;
  } catch {
    return fallbackList;
  }
}

export async function autoUpdateVideos() {
  console.log("Zoeken naar vrolijke animatie-, kerst- en speelgoedfilmpjes...");

  const heroAnimIds = await searchVerifiedIds("christmas santa toys 3d animation kids cartoon", SAFE_ANIMATION_IDS, 5);
  const shortKerstAnim = await searchVerifiedIds("christmas toys santa animation #shorts", SAFE_ANIMATION_IDS, 5);
  const shortLegoAnim = await searchVerifiedIds("lego stop motion animation toys #shorts", SAFE_ANIMATION_IDS, 5);
  const shortPlushAnim = await searchVerifiedIds("cute plush toys animation unboxing #shorts", SAFE_ANIMATION_IDS, 5);
  const shortCarAnim = await searchVerifiedIds("hot wheels rc car toy stunt animation #shorts", SAFE_ANIMATION_IDS, 5);
  const shortRobotAnim = await searchVerifiedIds("cute robot toy animation kids #shorts", SAFE_ANIMATION_IDS, 5);
  const shortGameAnim = await searchVerifiedIds("kids board game toys animation #shorts", SAFE_ANIMATION_IDS, 5);

  const topics = {
    kerst: heroAnimIds,
    trein: await searchVerifiedIds("christmas toy train animation kids", heroAnimIds, 4),
    dino: await searchVerifiedIds("dinosaur toys 3d animation kids", shortRobotAnim, 4),
    robot: shortRobotAnim,
    bouwen: shortLegoAnim,
    knuffels: shortPlushAnim,
    autos: shortCarAnim,
    spellen: shortGameAnim
  };

  const toWatch = (id) => YT + "/watch?v=" + id;
  const toShort = (id) => YT + "/shorts/" + id;

  const videoConfig = {
    updatedAt: new Date().toISOString(),
    heroPlaylist: heroAnimIds,
    heroVideo: toWatch(heroAnimIds[0]),
    reelPlaylists: [
      shortKerstAnim,
      shortLegoAnim,
      shortPlushAnim,
      shortCarAnim,
      shortRobotAnim,
      shortGameAnim
    ],
    reels: [
      toShort(shortKerstAnim[0]),
      toShort(shortLegoAnim[0]),
      toShort(shortPlushAnim[0]),
      toShort(shortCarAnim[0]),
      toShort(shortRobotAnim[0]),
      toShort(shortGameAnim[0])
    ],
    categorieVideos: Object.fromEntries(
      Object.entries(topics).map(([k, ids]) => [k, ids.map(toWatch)])
    )
  };

  fs.writeFileSync("video-links.json", JSON.stringify(videoConfig, null, 2), "utf8");

  if (fs.existsSync("products.json")) {
    let products = JSON.parse(fs.readFileSync("products.json", "utf8"));
    products = products.map((p, idx) => {
      const text = ((p.name || "") + " " + (p.description || "") + " " + (p.category || "")).toLowerCase();
      let pool = topics.kerst;
      if (text.includes("trein") || text.includes("train")) pool = topics.trein;
      else if (text.includes("dino")) pool = topics.dino;
      else if (text.includes("robot") || text.includes("tech")) pool = topics.robot;
      else if (p.isChristmas || text.includes("kerst")) pool = topics.kerst;
      else if (text.includes("blok") || text.includes("bouw") || text.includes("tegel")) pool = topics.bouwen;
      else if (text.includes("knuffel") || text.includes("beer") || text.includes("pop")) pool = topics.knuffels;
      else if (text.includes("auto") || text.includes("race") || text.includes("rc")) pool = topics.autos;
      else if (text.includes("spel") || text.includes("puzzel")) pool = topics.spellen;

      const chosenId = pool[idx % pool.length];
      return { ...p, videoUrl: toWatch(chosenId) };
    });
    fs.writeFileSync("products.json", JSON.stringify(products, null, 2), "utf8");
  }

  console.log("Klaar! Alle slaapmuziek is verwijderd en vervangen door animatie- & speelgoedfilmpjes.");
}

autoUpdateVideos();
