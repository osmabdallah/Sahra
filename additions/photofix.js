/* 10.6 (Osman: "the pictures don't show properly", then "still not showing, now it just shows a blank screen"): the photo clues and
   icons were never copied into this repo. Flags are back in photos/flags/ (flag-icons, MIT). Trivia Night has three kinds of picture clue:
     - text clues with a photos/<name>.jpg (landmarks, countries, stadiums, Egypt...), shown as an <img>;
     - photo categories (cars, actors, footballers, people), photos/<key>.jpg, each with its Wikipedia title;
     - logo and food clues ("pack:" refs), loaded in the background and shown blank until they arrive (that was the blank screen).
   pfResolve(name) finds a picture that loads, in order:
     1. the same file on the original Sahra site (PHOTO_ORIGIN), the picture the clue was written for;
     2. the lead picture of the matching Wikipedia article (the clue's own Wikipedia title, else the answer); not for the x18 category;
     3. a plain "Picture not available" card, never a broken or blank picture.
   Drop the real file into photos/ with the same name and that one is used first. */
const PHOTO_ORIGIN = "https://sahra.omarelabd318.workers.dev";
const PF = {ans:null, wiki:{}, res:{}};
const pfName = src => { const m = String(src || "").match(/(?:^|\/)photos\/([A-Za-z0-9_.\-]+\.(?:jpe?g|png|webp|gif))(?:[?#]|$)/i); return m ? m[1] : null; };
function pfAnswers(){ if(PF.ans) return PF.ans; PF.ans = {};
  try{ for(const [cat, v] of Object.entries(DATA)){ const c = catById(cat) || {}, rows = Array.isArray(v) ? v : Object.values(v).flat();
    for(const q of rows){ if(!Array.isArray(q)) continue;
      if(c.type === "photo"){ PF.ans[norm(q[0]) + ".jpg"] = {cat, a:String(q[0]), wiki:q[1] ? String(q[1]).replace(/_/g, " ") : ""}; continue; }
      for(const x of q) if(typeof x === "string"){ const pk = x.match(/^pack:[^:]+:(.+)$/), n = pk ? pk[1] + ".jpg" : pfName(x);
        if(n && !PF.ans[n]) PF.ans[n] = {cat, a:String(q[1] || "")}; } } } }catch(e){}
  return PF.ans; }
function pfTitles(name){ const r = pfAnswers()[name]; if(!r || r.cat === "x18") return [];
  const a = r.a.replace(/\s+/g, " ").trim(), main = a.replace(/\s*\(.*?\)\s*/g, " ").trim(), par = [...a.matchAll(/\((.*?)\)/g)].map(m => m[1]);
  const out = r.wiki ? [r.wiki] : [], parFirst = /^(country|egp|cairo)-/.test(name);
  for(let c of (parFirst ? [...par, main] : [main, ...par])){ c = c.replace(/^(the|thought to be)\s+/i, "").replace(/[ .]+$/, "");
    for(const x of [c, c.split(/,| \/ | or /)[0].trim()]) if(x && !out.includes(x)) out.push(x); }
  return out; }
/* 10.21: an article's lead picture can be a flag, a map or a logo: on "Which country?" the flag gives the answer away and isn't the landmark in the clue. Only logo clues want one. */
const PF_GIVEAWAY = /^(\d+px-)?(flag|map|coat_of_arms|emblem)_of_|(_logo|_map)(?![a-z])/i;
const pfLogo = name => (pfAnswers()[name] || {}).cat === "logo";
async function pfWiki(name){ for(const t of pfTitles(name)){ try{
    const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, "_"))}?redirect=true`);
    if(!r.ok) continue; const j = await r.json(); if(j.type === "disambiguation") continue;
    const u = (j.thumbnail || {}).source || (j.originalimage || {}).source; if(!u) continue;
    if(!pfLogo(name) && PF_GIVEAWAY.test(decodeURIComponent(u.split(/[?#]/)[0]).split("/").pop())) continue;
    /* 10.21: 960 is one of Wikipedia's standard widths (it limits others, like the 800 used before); a smaller original keeps the size it came in */
    const w = +(j.originalimage || {}).width || 0, big = w > 960 ? u.replace(/\/\d+px-/, "/960px-") : u;
    return big !== u && await pfLoads(big) ? big : u; }catch(e){} } return null; }
const pfLoads = u => new Promise(ok => { if(!u){ ok(false); return; } const im = new Image(); im.onload = () => ok(im.naturalWidth > 1); im.onerror = () => ok(false); im.src = u; });
const PF_NONE = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" rx="18" fill="#1b1f3a"/><g fill="none" stroke="#8a90c0" stroke-width="8" stroke-linejoin="round"><rect x="150" y="70" width="100" height="76" rx="8"/><path d="M158 138l26-30 20 20 14-14 24 24"/></g><circle cx="226" cy="92" r="8" fill="#8a90c0"/><text x="200" y="196" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#c9cdf0">Picture not available</text><text x="200" y="224" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#8a90c0">Read the clue out, or swap it</text></svg>`);
/* The working address for one file, found once per visit and shared by every clue that shows it. */
function pfResolve(name){ return PF.res[name] || (PF.res[name] = (async () => {
  const o = `${PHOTO_ORIGIN}/photos/${name}`; if(await pfLoads(o)) return o;
  const w = await pfWiki(name); if(w && await pfLoads(w)) return w;
  return PF_NONE; })()); }
/* Any <img> showing a photos/ file that fails gets the resolved address. If that one fails too, the card. */
window.addEventListener("error", async e => { const img = e.target; if(!(img instanceof HTMLImageElement)) return;
  const cur = img.getAttribute("src") || "", name = pfName(cur); if(!name || /\/flags\//.test(cur)) return;
  const u = await pfResolve(name); if(img.getAttribute("src") !== cur) return; img.src = u === img.src ? PF_NONE : u; }, true);
