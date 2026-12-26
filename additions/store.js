/* 10.5 (Osman: "Can you create an additional App Store interface"): the Game Store. A second way into the games, laid out like an app store:
   Today (game of the day and collections), Games (ranked list and shelves), Search, and a page per game with its screenshots, facts,
   how to play and what's new. Play on any page opens that game's setup, the same as picking it on the home screen.
   Opened by the "Game Store" button on the home screen. Screenshots live in store/ (real captures of each game).
   Names, who-it's-for, phone notes and content counts are read from the home buttons and MODE_STATS, so renames carry over.
   "Your plays" counts games started on this device (localStorage sh_plays). How to play reuses the tips in TOURS (tour.js).
   To remove: delete this file, store/, the 10.5 Store CSS and the store lines in apply.py. */
const SG = [
  {id:"modeJn", key:"jn", tour:"trivia", cat:"Trivia", sub:"Pick your teams. Pick your categories. Pick your poison.",
   ic:{bg:"linear-gradient(150deg,#2240e0,#0a1680)", ink:"#ffd21a", t:"500", font:'Anton,Impact,sans-serif', sz:.4},
   news:[["10.21", "Lock in marks answers better: a letter is enough on A, B, C clues, and a wrong number no longer passes."], ["10.20", "Lock in an answer, then Reveal answer shows it and marks it."], ["10.18", "Play it in a party: every phone runs the game."], ["10.3", "A first-time guide walks new players through setup and the board."], ["10.2", "New name, and the last clue is now the Final Question."]]},
  {id:"modeHot", key:"hot", tour:"hs", cat:"Trivia", ic:{bg:"radial-gradient(circle at 50% 40%,#13704a,#0c4a2c 60%,#062616)", ink:"#f6ecd0", t:"×2", font:'"Abril Fatface",Georgia,serif', sz:.44, chip:"#ef6a5b"},
   news:[["10.18", "Play it in a party: pick cards and bank from any phone."], ["10.3", "A first-time guide explains the pot, banking and the risk."]]},
  {id:"modeTc", key:"tc", tour:"tc", cat:"Party", isNew:1, ic:{bg:"linear-gradient(135deg,#d7263d 0 50%,#1f5fd6 50%)", ink:"#fff", t:"10", font:'Anton,Impact,sans-serif', sz:.5, sh:".05em .05em 0 #000"},
   news:[["10.13", "66 new Name ten lists: Friends characters, Beatles songs, pasta shapes and more."], ["10.6", "Pick your topics, and swap out a list nobody knows."], ["10.1", "Skip passes the turn with no strike. If every team skips, the list ends."], ["10.0", "New game: two teams race down the same top-ten list."]]},
  {id:"modeCr", key:"cr", tour:"cr", cat:"Party", isNew:1, ic:{bg:"radial-gradient(ellipse at 50% 0%,#6b2483,#2a0f3d 75%)", ink:"#2a0f3d", t:"38", font:'"Bebas Neue",Impact,sans-serif', sz:.4, chip:"#ff8a1f"},
   news:[["10.18", "In a party, teams buzz in and answer on their phones."], ["10.1", "The host talks, every round opens with a 3, 2, 1 countdown, and Survey says... gets a drumroll."], ["10.0", "New game: guess what the crowd said, face-offs, steals and all."]]},
  {id:"modeWc", key:"wc", tour:"wc", cat:"Trivia", isNew:1, ic:{bg:"linear-gradient(180deg,#0b2a30 0 24%,#ffc928 24% 76%,#0b2a30 76%)", ink:"#0b2a30", t:"1.2×", font:'"Big Shoulders Display",Impact,sans-serif', sz:.4},
   news:[["10.17", "New game: guess the number in secret, and score how many times off you were."]]},
  {id:"modeQz", key:"qz", tour:"qz", cat:"Trivia", isNew:1, ic:{bg:"repeating-linear-gradient(0deg,transparent 0 22%,rgba(255,255,255,.4) 22% 25%),#b23a22", ink:"#fff", t:"1st", font:'"Barlow Condensed",Impact,sans-serif', sz:.5, sh:"0 0 .15em #6b1d0e"},
   news:[["10.23", "New game: everyone answers on their own phone, and the fastest right answers score most."]]},
  {id:"modeBid", key:"bid", tour:"bid", cat:"Strategy", ic:{bg:"radial-gradient(circle at 50% 40%,#1a1d24,#07090c 70%)", ink:"#ffd21a", t:"$", font:'"Share Tech Mono",monospace', sz:.6, sh:"0 0 .12em #ffb300"},
   news:[["10.21", "Fixed on phones: the clue opens after SOLD! again."], ["10.18", "Play it in a party: bid from any phone."], ["10.3", "A first-time guide explains tiers, bids and the rules."]]},
];
const ST = {tab:"today", game:null, q:"", plays:store.get("sh_plays", {})};
const stBtn = id => document.getElementById(id);
const stName = g => (stBtn(g.id) ? stBtn(g.id).textContent.trim() : g.id);
const stTag = g => g.sub || (typeof TT !== "undefined" && TT[g.id] && TT[g.id].tag) || "";
function stIcon(g, size){ const i = g.ic;
  return `<span class="sticon" style="--s:${size}px;background:${i.bg};" aria-hidden="true">${i.chip ? `<i style="background:${i.chip}"></i>` : ""}<b style="color:${i.ink};font-family:${esc(i.font)};font-size:${Math.round(size * i.sz)}px;${i.sh ? `text-shadow:${i.sh};` : ""}">${esc(i.t)}</b></span>`; }
function stFacts(g){ const b = stBtn(g.id) || {dataset:{}}, who = b.dataset.who || "", ph = b.dataset.phones || "";
  const rng = re => { const m = who.match(re); return m ? (m[2] ? `${m[1]}–${m[2]}` : m[1]) : "–"; };
  let cnt = ""; try { cnt = MODE_STATS[g.id] ? MODE_STATS[g.id]() : ""; } catch(e){}
  const c = (cnt.split(" · ")[0] || "").match(/^([\d,]+)\s+(.*)$/);
  return {players: rng(/best with (\d+)(?: to (\d+))? players/), teams: rng(/(\d+)(?: to (\d+))? teams/), solo: /solo/i.test(who),
    phones: /^Phones required/.test(ph) ? "Needed" : /optional/i.test(ph) ? "Optional" : "None", phoneNote: ph,
    count: c ? c[1] : "", countLabel: c ? c[2] : "", countAll: cnt, who}; }
function stPlays(g){ return ST.plays[g.id] || 0; }
function stPlayBtn(g, cls){ return `<button class="stget ${cls || ""}" data-play="${g.id}" aria-label="Play ${esc(stName(g))}">Play</button>`; }
function stRow(g, n){ return `<div class="strow" data-open="${g.id}" tabindex="0" role="button" aria-label="${esc(stName(g))}">${stIcon(g, 64)}${n ? `<span class="strank">${n}</span>` : ""}
  <span class="strtxt"><b>${esc(stName(g))}</b><small>${esc(stTag(g))}</small></span>${stPlayBtn(g)}</div>`; }
function stDayGame(){ const d = new Date(), n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); return SG[n % SG.length]; }
function stHead(title, eyebrow){ return `<header class="sthead">${eyebrow ? `<small>${esc(eyebrow)}</small>` : ""}<h1>${esc(title)}</h1></header>`; }

function stToday(){ const g = stDayGame(), f = stFacts(g), date = new Date().toLocaleDateString("en-GB", {weekday:"long", day:"numeric", month:"long"});
  const noPh = SG.filter(x => ["tc", "cr", "hot"].includes(x.key)), fresh = SG.filter(x => x.isNew);
  return stHead("Today", date)
  + `<article class="stcard sthero" data-open="${g.id}" tabindex="0" role="button" style="background-image:linear-gradient(0deg,rgba(0,0,0,.96),rgba(0,0,0,.88) 34%,rgba(0,0,0,.25) 62%,transparent 80%),url(store/${g.key}-2.jpg);background-position:center 20%">
      <div class="stcardtop"><small>Game of the day</small><h2>${esc(stName(g))}</h2><p>${esc(stTag(g))}</p></div>
      <div class="stcardbar">${stIcon(g, 48)}<span class="strtxt"><b>${esc(stName(g))}</b><small>${esc(g.cat)} · ${esc(f.players)} players</small></span>${stPlayBtn(g, "light")}</div></article>`
  + `<article class="stcard stlist"><div class="stcardtop dark"><small>Tonight's pick</small><h2>No phones? No problem.</h2><p>These run on one screen. Just gather the group.</p></div>
      ${noPh.map(x => stRow(x)).join("")}</article>`
  + (fresh.length ? `<article class="stcard stnew"><div class="stcardtop dark"><small>New in Sahra</small><h2>${["", "A new way", "Two new ways", "Three new ways"][fresh.length] || "New ways"} to play</h2><p>Team against team, answer against answer.</p></div>
      <div class="stduo">${fresh.map(x => `<div class="stduoi" data-open="${x.id}" tabindex="0" role="button"><img src="store/${x.key}-0.jpg" alt="" loading="lazy">
      <div class="stduob">${stIcon(x, 40)}<span class="strtxt"><b>${esc(stName(x))}</b><small>${esc(x.cat)}</small></span>${stPlayBtn(x)}</div></div>`).join("")}</div></article>` : ""); }

function stGames(){ const cats = [...new Set(SG.map(g => g.cat))];
  return stHead("Games", "Sahra")
  + `<section class="stshelf"><div class="stsh"><h3>Top games</h3></div><div class="stranked">${SG.map((g, i) => stRow(g, i + 1)).join("")}</div></section>`
  + `<section class="stshelf"><div class="stsh"><h3>Made for the big screen</h3><small>What everyone sees on the TV</small></div>
     <div class="sthscroll">${SG.map(g => `<div class="sttile" data-open="${g.id}" tabindex="0" role="button"><img src="store/${g.key}-2.jpg" alt="${esc(stName(g))} on the TV" loading="lazy">
     <div class="stduob">${stIcon(g, 40)}<span class="strtxt"><b>${esc(stName(g))}</b><small>${esc(g.cat)}</small></span>${stPlayBtn(g)}</div></div>`).join("")}</div></section>`
  + cats.map(c => `<section class="stshelf"><div class="stsh"><h3>${esc(c)}</h3></div><div class="stranked">${SG.filter(g => g.cat === c).map(g => stRow(g)).join("")}</div></section>`).join(""); }

function stSearch(){ const q = ST.q.trim().toLowerCase();
  const hits = !q ? [] : SG.filter(g => { const f = stFacts(g), b = stBtn(g.id) || {dataset:{}};
    return [stName(g), stTag(g), g.cat, b.dataset.tip, f.who, f.phoneNote, f.countAll].join(" ").toLowerCase().includes(q); });
  return stHead("Search")
  + `<div class="stsearch"><input id="stQ" type="search" placeholder="Games, categories and more" value="${esc(ST.q)}" autocomplete="off" aria-label="Search games"></div>`
  + (!q ? `<div class="stsugg"><h3>Discover</h3>${["Trivia", "Party", "Teams", "Phones", "Solo"].map(s => `<button data-q="${s}">⌕ ${s}</button>`).join("")}</div>`
     : hits.length ? `<div class="stranked">${hits.map(g => stRow(g)).join("")}</div>` : `<p class="stnone">No games match “${esc(ST.q)}”.</p>`); }

function stDetail(g){ const f = stFacts(g), b = stBtn(g.id) || {dataset:{}}, tour = (TOURS[g.tour + "-setup"] || []), how = tour.concat(TOURS[g.tour + "-play"] || []).filter(s => s.el);
  const intro = tour.find(s => !s.el), n = stPlays(g), ver = ($("#verBtn") || {}).textContent || "";
  const info = [[f.count || "–", f.countLabel || "content", "Content"], [f.players, "players", "Best with"], [f.teams, f.solo ? "teams or solo" : "teams", "Teams"],
    [f.phones, "phones", "Phones"], [g.cat, "", "Category"], [String(n), n === 1 ? "game" : "games", "Your plays"]];
  return `<div class="stdnav"><button class="stback" data-back>‹ ${ST.tab === "today" ? "Today" : ST.tab === "search" ? "Search" : "Games"}</button></div>
  <div class="stdhead">${stIcon(g, 128)}<div class="strtxt"><h1>${esc(stName(g))}</h1><small>${esc(stTag(g))}</small>${stPlayBtn(g, "big")}</div></div>
  <div class="stinfo">${info.map(([v, l, h]) => `<div><small>${esc(h)}</small><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>
  <div class="stshots">${[0, 1, 2].map(i => `<img src="store/${g.key}-${i}.jpg" alt="${esc(stName(g))}: ${["title screen", "setup", "playing on the TV"][i]}" loading="lazy">`).join("")}</div>
  <section class="stsec"><p class="stdesc">${esc(b.dataset.tip || "")}</p>${intro ? `<p class="stdesc dim">${esc(intro.d)}</p>` : ""}</section>
  ${how.length ? `<section class="stsec"><h3>How to play</h3><ol class="sthow">${how.map(s => `<li><b>${esc(s.t)}</b><span>${esc(s.d)}</span></li>`).join("")}</ol></section>` : ""}
  <section class="stsec"><h3>What's new</h3><small class="stver">Sahra ${esc(ver)}</small>${g.news.map(([v, t]) => `<p class="stnews"><b>${esc(v)}</b>${esc(t)}</p>`).join("")}</section>
  <section class="stsec"><h3>Information</h3><dl class="stdl">
    <div><dt>Category</dt><dd>${esc(g.cat)}</dd></div><div><dt>Players</dt><dd>${esc(f.who)}</dd></div><div><dt>Phones</dt><dd>${esc(f.phoneNote)}</dd></div>
    ${f.countAll ? `<div><dt>Content</dt><dd>${esc(f.countAll)}</dd></div>` : ""}<div><dt>Price</dt><dd>Free</dd></div></dl></section>`; }

function stRender(){ const v = $("#storeView"); if(!v) return; const main = $("#stMain"), det = $("#stDetail");
  v.querySelectorAll(".sttab").forEach(t => t.setAttribute("aria-current", t.dataset.tab === ST.tab ? "page" : "false"));
  if(ST.game){ det.innerHTML = stDetail(SG.find(g => g.id === ST.game)); det.hidden = false; main.hidden = true; det.scrollTop = 0; return; }
  det.hidden = true; main.hidden = false;
  main.innerHTML = ST.tab === "games" ? stGames() : ST.tab === "search" ? stSearch() : stToday();
  if(ST.tab === "search"){ const q = $("#stQ"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
function stOpen(tab){ ST.tab = tab || ST.tab; ST.game = null; const v = $("#storeView"); v.hidden = false; document.body.classList.add("stopen"); stRender(); $("#stMain").scrollTop = 0; v.querySelector(".sttab[aria-current=page]").focus({preventScroll:true}); }
function stClose(){ const v = $("#storeView"); if(!v || v.hidden) return; v.hidden = true; document.body.classList.remove("stopen"); const b = $("#storeBtn"); if(b) b.focus({preventScroll:true}); }
function stPlay(id){ const b = stBtn(id); stClose(); if(b && b._go) b._go.call(b); }
function stCount(id){ ST.plays[id] = (ST.plays[id] || 0) + 1; store.set("sh_plays", ST.plays); }

(function stInit(){ const v = document.createElement("section"); v.id = "storeView"; v.hidden = true; v.setAttribute("aria-label", "Game Store");
  v.innerHTML = `<nav class="sttabs" aria-label="Game Store"><div class="stbrand">Sahra <span>Store</span></div>
    <button class="sttab" data-tab="today"><i aria-hidden="true">▤</i>Today</button><button class="sttab" data-tab="games"><i aria-hidden="true">◆</i>Games</button>
    <button class="sttab" data-tab="search"><i aria-hidden="true">⌕</i>Search</button><button class="sttab stexit" data-exit><i aria-hidden="true">⌂</i>Home</button></nav>
    <main id="stMain"></main><main id="stDetail" hidden></main>`;
  document.body.appendChild(v);
  v.addEventListener("click", e => { const t = e.target;
    const p = t.closest("[data-play]"); if(p){ e.stopPropagation(); stPlay(p.dataset.play); return; }
    if(t.closest("[data-exit]")){ stClose(); return; }
    if(t.closest("[data-back]")){ ST.game = null; stRender(); return; }
    const tab = t.closest("[data-tab]"); if(tab){ ST.tab = tab.dataset.tab; ST.game = null; stRender(); $("#stMain").scrollTop = 0; return; }
    const q = t.closest("[data-q]"); if(q){ ST.q = q.dataset.q; stRender(); return; }
    const o = t.closest("[data-open]"); if(o){ ST.game = o.dataset.open; stRender(); const bk = v.querySelector("[data-back]"); if(bk) bk.focus({preventScroll:true}); } });
  v.addEventListener("keydown", e => { if(e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); if(ST.game){ ST.game = null; stRender(); } else stClose(); return; }
    if((e.key === "Enter" || e.key === " ") && e.target.matches("[data-open][role=button]")){ e.preventDefault(); e.target.click(); } });
  v.addEventListener("input", e => { if(e.target.id === "stQ"){ ST.q = e.target.value; stRender(); } });
  const sb = $("#storeBtn"); if(sb) sb.onclick = () => stOpen("today");
  /* count a play however the game was started (home screen or store). Title setup gives each mode button its _go after this file runs, so wrap on load. */
  addEventListener("load", () => SG.forEach(g => { const b = stBtn(g.id); if(!b || !b._go || b._go._st) return; const go = b._go;
    b._go = function(){ stCount(g.id); return go.apply(this, arguments); }; b._go._st = 1; }));
})();
