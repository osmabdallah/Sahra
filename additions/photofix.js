/* 10.6 (Osman: "the pictures don't show properly"): the photo clues, flags and icons were never copied into this repo
   (photos/ had about 380 Trivia Night pictures in the original Sahra). Flags are back in photos/flags/ (flag-icons, MIT).
   For any picture under photos/ that still fails to load, this tries, in order:
     1. the same file on the original Sahra site (PHOTO_ORIGIN), so the clue shows the picture it was written for;
     2. the lead picture of the matching Wikipedia article (the answer, or the landmark in brackets), not for the x18 category;
     3. a plain "Picture not available" card, so the board never shows a broken-image icon.
   Drop a file into photos/ with the same name and that one is used first. */
const PHOTO_ORIGIN = "https://sahra.omarelabd318.workers.dev";
const PF = {ans:null, wiki:{}, tries:new WeakMap()};
const pfName = src => { const m = String(src || "").match(/(?:^|\/)photos\/([A-Za-z0-9_.\-]+\.(?:jpe?g|png|webp|gif))(?:[?#]|$)/i); return m ? m[1] : null; };
function pfAnswers(){ if(PF.ans) return PF.ans; PF.ans = {};
  try{ for(const [cat, v] of Object.entries(DATA)){ const rows = Array.isArray(v) ? v : Object.values(v).flat();
    for(const q of rows) if(Array.isArray(q)) for(const x of q) if(typeof x === "string"){ const n = pfName(x); if(n && !PF.ans[n]) PF.ans[n] = {cat, a:String(q[1] || "")}; } } }catch(e){}
  return PF.ans; }
function pfTitles(name){ const r = pfAnswers()[name]; if(!r || r.cat === "x18") return [];
  const a = r.a.replace(/\s+/g, " ").trim(), main = a.replace(/\s*\(.*?\)\s*/g, " ").trim(), par = [...a.matchAll(/\((.*?)\)/g)].map(m => m[1]);
  const parFirst = /^(country|egp|cairo)-/.test(name), out = [];
  for(let c of (parFirst ? [...par, main] : [main, ...par])){ c = c.replace(/^(the|thought to be)\s+/i, "").replace(/[ .]+$/, "");
    for(const x of [c, c.split(/,| \/ | or /)[0].trim()]) if(x && !out.includes(x)) out.push(x); }
  return out; }
async function pfWiki(name){ if(name in PF.wiki) return PF.wiki[name];
  return PF.wiki[name] = (async () => { for(const t of pfTitles(name)){ try{
      const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, "_"))}?redirect=true`);
      if(!r.ok) continue; const j = await r.json(); if(j.type === "disambiguation") continue;
      let u = (j.thumbnail || {}).source || (j.originalimage || {}).source; if(!u || /\.svg(\.png)?$/i.test(u) && !/px-/.test(u)) continue;
      return u.replace(/\/\d+px-/, "/800px-"); }catch(e){} } return null; })(); }
const PF_NONE = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" rx="18" fill="#1b1f3a"/><g fill="none" stroke="#8a90c0" stroke-width="8" stroke-linejoin="round"><rect x="150" y="70" width="100" height="76" rx="8"/><path d="M158 138l26-30 20 20 14-14 24 24"/></g><circle cx="226" cy="92" r="8" fill="#8a90c0"/><text x="200" y="196" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#c9cdf0">Picture not available</text><text x="200" y="224" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#8a90c0">Read the clue out, or swap it</text></svg>`);
window.addEventListener("error", async e => { const img = e.target; if(!(img instanceof HTMLImageElement)) return;
  const cur = img.getAttribute("src") || "", name = pfName(cur) || (img.dataset.pf || null); if(!name || /\/flags\//.test(cur)) return;
  const step = PF.tries.get(img) || 0; PF.tries.set(img, step + 1); img.dataset.pf = name;
  if(step === 0 && !cur.startsWith(PHOTO_ORIGIN)){ img.src = `${PHOTO_ORIGIN}/photos/${name}`; return; }
  if(step <= 1){ const u = await pfWiki(name); if(u){ PF.tries.set(img, 2); img.src = u; return; } }
  PF.tries.set(img, 3); img.src = PF_NONE; }, true);
