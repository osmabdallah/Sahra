/* 10.0: Top Ten Clash, Tenable for two teams. The TV shows a top-ten list (the same 100 Tenable and 100 TenaBall lists, TEN in build.js) with ten
   hidden slots. The teams take turns naming one answer each; a right answer is 1 point and shows in that team's colour, a wrong one is a strike.
   A team with no strikes left sits out the rest of the list; the list ends when all ten are found or both teams are out, then the rest are shown.
   The team that starts swaps every list. Tapping a hidden slot counts it for the team whose turn it is (an answer said out loud that the checker
   missed). Undo steps back one move. Matching is Tenable's own checker (TER), so other names and close spellings count.
   10.1 (Osman: "a skip button in case people have no idea"): Skip passes the turn with no strike. If every team still in skips in a row, nobody
   knows any more, so the list ends and the rest can be shown.
   Setup is saved in sh_tcCfg, lists played in sh_tcSeen.
   To remove: delete this file, the #tco section and the 10.0 Clash CSS, the Clash button and tcLeave() in showHome. */
const TC = {cfg:null, phase:"setup", st:null, hist:[], msg:null, rev:null};
const TC_DEF = {teams:["Red", "Blue"], lists:5, strikes:3, ed:"n", topics:TC_TOPICS.map(t => t[0])};
TC.cfg = Object.assign({}, TC_DEF, store.get("sh_tcCfg", {}));
if(!Array.isArray(TC.cfg.teams) || TC.cfg.teams.length !== 2) TC.cfg.teams = TC_DEF.teams.slice();
/* 10.6: topics replace the General / Football / Mix choice. A saved Football-only setup becomes the Football topic. */
if(!Array.isArray(TC.cfg.topics)){ TC.cfg.topics = TC.cfg.ed === "f" ? ["fb"] : TC_DEF.topics.slice(); }
TC.cfg.topics = TC.cfg.topics.filter(k => TC_TOPICS.some(t => t[0] === k)); if(!TC.cfg.topics.length) TC.cfg.topics = TC_DEF.topics.slice();
const tcSave = () => store.set("sh_tcCfg", TC.cfg);
const tcSnd = k => { try{ Snd[k](); }catch(e){} };
const tcTeam = k => esc(TC.cfg.teams[k]);

/* 10.6: lists come from every edition, filtered by the topics picked in setup. Lists played on this device (sh_tcSeen.all) come last, until all are played. */
const tcPool = () => { const on = new Set(TC.cfg.topics); return ["n", "f"].flatMap(ed => teLists(ed).map((L, i) => Object.assign(L, {tp:tcTopicOf(TEN[ed][i], ed)}))).concat(tcAnyLists()).filter(L => on.has(L.tp)); };
/* 10.13 (Osman: "doesn't need to be top 10, can also be name 10 people who have a Hollywood star ... name 10 characters that were on this show"):
   "Name ten" lists (TC_ANY, in clash-lists.js) hold a bank of right answers, often far more than ten. The board has ten slots that fill in the order
   answers are named, and the list is won when ten are found. Tapping an empty slot counts the answer typed in the box (or one said out loud) even when
   it's not in the bank, because no bank holds every right answer. Show the rest fills the empty slots from the top of the bank. */
const tcAnyLists = () => TC_ANY.map((L, i) => ({ed:"a", id:"AN#" + tePad(i + 1), key:L.t, t:L.t, d:L.d, src:L.src, as:L.as, tp:L.tp, any:L.any,
  items:L.a.map(x => { const [a, ...alt] = x.split("|"); return {a, v:"", alt}; })}));
const tcGoal = L => L.any || L.items.length;
const tcGot = s => s.lists[s.li].any ? s.order.filter(x => x.o >= 0).length : s.own.filter(o => o === 0 || o === 1).length;   // found by the teams, not shown by Show the rest
const tcFull = s => tcGot(s) >= tcGoal(s.lists[s.li]);
function tcPick(avoid){ const seen = store.get("sh_tcSeen", {}), s = new Set(seen.all || []), pool = tcPool();
  let fresh = pool.filter(L => !s.has(L.key) && !avoid.has(L.key)); if(!fresh.length){ s.clear(); fresh = pool.filter(L => !avoid.has(L.key)); } if(!fresh.length) fresh = pool;
  const L = fresh[Math.floor(Math.random() * fresh.length)]; s.add(L.key); seen.all = [...s]; store.set("sh_tcSeen", seen); return L; }
function tcDeal(n){ const out = [], keys = new Set(); for(let i = 0; i < n; i++){ const L = tcPick(keys); keys.add(L.key); out.push(L); } return out; }
/* 10.6 (Osman: "a button to skip the whole question ... swap the whole category and put another question that would be more relatable"):
   Swap list puts a new list in place of this one. Points already scored on it are taken back, and the same team starts the new list. */
function tcSwap(){ const s = TC.st; if(!s || s.done) return; clearInterval(TC.rev); TC.rev = null; const keys = new Set(s.lists.map(L => L.key));
  s.scores = s.scores.map((v, k) => v - s.got[k]); const old = s.lists[s.li].t; s.lists[s.li] = tcPick(keys); TC.hist = []; tcSnd("flip");
  tcList(); TC.msg = {k:"info", t:`Swapped out "${old}". Here's a new list.`}; tcRender(); }
const tcTurn = (L, found) => { const t = TER.Turn({items:L.items, lives:0, norm:ansNorm, lev}); if(found) t.found = found.slice(); return t; };

/* ---------- the flow ---------- */
function tcStart(){ TC.cfg.teams = TC.cfg.teams.map((n, i) => String(n).trim() || ["Red", "Blue"][i]); tcSave(); stopSiu(); try{ Snd.unlock(); }catch(e){}
  TC.st = {lists:tcDeal(TC.cfg.lists), li:0, scores:[0, 0]}; TC.hist = []; tcList(); }
function tcList(){ const s = TC.st, L = s.lists[s.li]; s.t = tcTurn(L); s.own = L.items.map(() => null); s.order = []; s.strikes = [0, 0]; s.turn = s.li % 2; s.done = false; s.got = [0, 0]; s.skips = 0;
  TC.phase = "play"; TC.msg = null; TC.rev = null; tcRender(); }
const tcOut = k => TC.st.strikes[k] >= TC.cfg.strikes;
const tcSnap = () => { const s = TC.st; TC.hist.push(JSON.stringify(Object.assign({}, s, {t:undefined, found:s.t.found, wrong:s.t.wrong}))); if(TC.hist.length > 80) TC.hist.shift(); };
function tcUndo(){ const j = TC.hist.pop(); if(!j) return; const o = JSON.parse(j); o.t = tcTurn(o.lists[o.li], o.found); o.t.wrong = o.wrong || []; delete o.found; delete o.wrong; clearInterval(TC.rev); TC.rev = null; TC.st = o; TC.phase = "play"; TC.msg = null; tcRender(); }
function tcPass(){ const s = TC.st, o = 1 - s.turn; if(!tcOut(o)) s.turn = o; else if(tcOut(s.turn)) tcEnd(); }
function tcEnd(){ const s = TC.st; s.done = true; tcSnd("chime"); }
function tcGuess(text){ const s = TC.st; if(s.done) return; const raw = String(text || "").trim(); if(!raw) return;
  if(s.lists[s.li].any){ const h = s.t.match(raw), fr = (h || []).filter(i => !s.t.found[i]);   // 10.13: a surname shared by two answers ("Geller") asks for more
    if(s.t.lastMin > 0 && new Set(fr.map(i => ansNorm(s.t.items[i].a))).size > 1){ TC.msg = {k:"info", t:`"${raw}" fits more than one answer. Say more.`}; tcRender(); return; } }
  const r = s.t.guess(raw);
  if(r.k === "right"){ tcHit(r.i, raw); return; }
  if(r.k === "dup"){ TC.msg = {k:"info", t:`"${raw}" is already on the board.`}; tcRender(); return; }
  if(r.k === "vague"){ TC.msg = {k:"info", t:`"${raw}" fits more than one answer. Say more.`}; tcRender(); return; }
  if(r.k === "make"){ TC.msg = {k:"info", t:`${r.t} what? Name the model too.`}; tcRender(); return; }
  if(r.k === "empty") return;
  tcMiss(raw); }
function tcHit(idx, raw, own){ const s = TC.st, k = s.turn, any = s.lists[s.li].any; tcSnap(); s.skips = 0;
  if(any){ const i = idx[0]; if(i >= 0 && !s.t.found[i]) s.t.give(i); if(i >= 0) s.own[i] = k; s.order.push({i, a:i >= 0 ? s.t.items[i].a : own, o:k}); idx = [s.order.length - 1]; }
  else idx.forEach(i => { if(!s.t.found[i]) s.t.give(i); s.own[i] = k; });
  s.scores[k] += idx.length; s.got[k] += idx.length; tcSnd("rise"); TC.flash = idx;
  TC.msg = {k:"ok", t:`${raw ? `"${raw}": ` : ""}#${idx[0] + 1} ${any ? s.order[idx[0]].a : s.t.items[idx[0]].a}. +${idx.length} for ${TC.cfg.teams[k]}`};
  if(tcFull(s)) tcEnd(); else tcPass(); tcRender(); }
/* 10.13: an empty slot tapped on a "Name ten" list counts the typed answer (matched to the bank when it can be), or "Counted" when the box is empty */
function tcCountTyped(){ const s = TC.st, inp = $("#tcIn"), raw = inp ? inp.value.trim() : ""; if(inp) inp.value = "";
  const h = raw ? (s.t.match(raw) || []).filter(i => !s.t.found[i]) : [];
  if(raw && !h.length && (s.t.match(raw) || []).length){ TC.msg = {k:"info", t:`"${raw}" is already on the board.`}; tcRender(); return; }
  tcHit([h.length ? h[0] : -1], raw, raw || "Counted"); }
function tcMiss(raw){ const s = TC.st, k = s.turn; tcSnap(); s.skips = 0; s.strikes[k]++; tcSnd("buzz");
  TC.msg = {k:"bad", t:`${raw ? `"${raw}" isn't on the list.` : `Wrong. A strike for ${TC.cfg.teams[k]}.`}${tcOut(k) ? ` ${TC.cfg.teams[k]} are out for this list.` : ""}`};
  tcPass(); if(!s.done && tcOut(0) && tcOut(1)) tcEnd(); tcRender(); }
function tcSkip(){ const s = TC.st, k = s.turn; if(s.done) return; tcSnap(); s.skips = (s.skips || 0) + 1; tcSnd("tap");
  const live = [0, 1].filter(t => !tcOut(t)).length;
  if(s.skips >= live){ TC.msg = {k:"info", t:"Nobody knows any more. The list is over."}; tcEnd(); }
  else { TC.msg = {k:"info", t:`${TC.cfg.teams[k]} skip. No strike.`}; tcPass(); }
  tcRender(); }
function tcRevealRest(){ const s = TC.st, any = s.lists[s.li].any; clearInterval(TC.rev); TC.rev = setInterval(() => { const i = s.t.found.findIndex(f => !f);
  if(any && i >= 0 && TC.phase === "play" && s.order.length < tcGoal(s.lists[s.li])){ s.t.found[i] = true; s.order.push({i, a:s.t.items[i].a, o:-1}); tcSnd("flip"); tcRender(); return; }
  if(any || i < 0 || TC.phase !== "play"){ clearInterval(TC.rev); TC.rev = null; tcRender(); return; } s.t.found[i] = true; s.own[i] = -1; tcSnd("flip"); tcRender(); }, 550); tcRender(); }
function tcNext(){ const s = TC.st; clearInterval(TC.rev); TC.hist = []; if(s.li + 1 >= s.lists.length){ TC.phase = "over"; confetti(); playWinSiu(); tcRender(); return; } s.li++; tcList(); }

/* ---------- screens ---------- */
function tcEnter(){ if(S.mode === "clash") return; S.mode = "clash"; document.body.classList.add("tcmode"); }
function tcLeave(){ if(S.mode !== "clash") return; clearInterval(TC.rev); stopSiu(); try{ stopConfetti(); }catch(e){} TC.phase = "setup"; S.mode = null; document.body.classList.remove("tcmode"); $("#tco").hidden = true; }
function tcShow(){ tcEnter(); ["#titleScreen", "#setup", "#game", "#scores"].forEach(s => { const e = $(s); if(e) e.hidden = true; });
  TC.phase = "setup"; $("#tco").hidden = false; tcRender(); window.scrollTo(0, 0); }
const tcSeg = (key, opts, cur) => `<div class="tcseg">${opts.map(([v, t]) => `<button data-tcs="${key}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${t}</button>`).join("")}</div>`;
function tcSetup(){ const c = TC.cfg, tcCount = {}; ["n", "f"].forEach(ed => TEN[ed].forEach(L => { const k = tcTopicOf(L, ed); tcCount[k] = (tcCount[k] || 0) + 1; })); TC_ANY.forEach(L => { tcCount[L.tp] = (tcCount[L.tp] || 0) + 1; });
  return `<div class="tcsetup"><h1 class="tclogo"><span class="k0">Top Ten</span> <span class="k1">Clash</span></h1>
    <p class="tclead">Two teams, one top-ten list. Take turns naming an answer: each right one is a point, each miss is a strike. Most points after the last list wins.</p>
    <div class="tcpanels"><div class="tcpanel"><h3>Teams</h3>${c.teams.map((t, i) => `<input class="tcin k${i}" data-tct="${i}" value="${esc(t)}" maxlength="24" aria-label="Team ${i + 1} name">`).join("")}</div>
    <div class="tcpanel"><h3>Lists per game</h3>${tcSeg("lists", [[3, "3"], [5, "5"], [7, "7"], [10, "10"]], c.lists)}
      <h3>Strikes per team, per list</h3>${tcSeg("strikes", [[1, "1"], [2, "2"], [3, "3"]], c.strikes)}</div>
    <div class="tcpanel tctopics"><h3>Topics</h3><p class="tchint">Pick what your group knows. Lists only come from these.</p>
      <div class="tcseg">${TC_TOPICS.map(([k, t]) => `<button data-tctp="${k}" aria-pressed="${c.topics.includes(k)}">${t} <small>${tcCount[k] || 0}</small></button>`).join("")}</div>
      <div class="tcseg tcall"><button data-tctp="*">All topics</button><button data-tctp="-">No football</button></div></div></div>
    <div class="tcbar"><button class="tcb ghost" data-tca="home">Main menu</button><button class="tcb go" data-tca="start">Start</button></div>
    <p class="tcnote">${tcPool().length} lists in your topics, ${TEN.n.length + TEN.f.length + TC_ANY.length} in all. Don't know a list? Press Swap list during the game.</p></div>`; }
function tcSlot(i){ const s = TC.st, any = s.lists[s.li].any, it = any ? s.order[i] : s.t.items[i], f = any ? !!it : s.t.found[i], o = any ? f && it.o : s.own[i], nw = TC.flash && TC.flash.includes(i);
  return f ? `<div class="tcs on ${o === 0 ? "k0" : o === 1 ? "k1" : "rv"}${nw ? " new" : ""}"><i>${i + 1}</i><span>${esc(it.a)}</span>${o === 0 || o === 1 ? `<small>${tcTeam(o)}</small>` : ""}</div>`
    : `<button class="tcs" data-tcg="${i}" ${s.done ? "disabled" : ""} title="${s.lists[s.li].any ? "Count the answer in the box (or one said out loud) for the team whose turn it is" : "Count this one for the team whose turn it is"}"><i>${i + 1}</i></button>`; }
function tcSide(k){ const s = TC.st, out = tcOut(k);
  return `<div class="tcside k${k}${s.turn === k && !s.done ? " now" : ""}${out ? " out" : ""}"><span>${tcTeam(k)}</span><b>${s.scores[k]}</b>
    <div class="tcx">${Array.from({length:TC.cfg.strikes}, (_, i) => `<i class="${i < s.strikes[k] ? "on" : ""}">✕</i>`).join("")}</div>${out && !s.done ? `<small>Out this list</small>` : s.turn === k && !s.done ? `<small>Your turn</small>` : ""}</div>`; }
function tcPlay(){ const s = TC.st, L = s.lists[s.li], n = tcGoal(L), half = Math.ceil(n / 2), full = tcFull(s);
  let grid = ""; for(let i = 0; i < n; i++) grid += tcSlot(i);
  const ask = s.done ? `<p class="tcstep">${full ? "All ten found!" : "List over."} ${tcTeam(0)} +${s.got[0]}, ${tcTeam(1)} +${s.got[1]}</p>
      <div class="tcbar">${full || (L.any ? s.order.length >= n : s.t.found.every(Boolean)) ? "" : `<button class="tcb" data-tca="rest" ${TC.rev ? "disabled" : ""}>Show the rest</button>`}<button class="tcb go" data-tca="next">${s.li + 1 >= s.lists.length ? "Final scores" : "Next list"}</button></div>`
    : `<div class="tcask k${s.turn}"><input id="tcIn" class="tcin" autocomplete="off" placeholder="${esc(ownerOf(TC.cfg.teams[s.turn]))} answer"><button class="tcb go" data-tca="guess">Check</button><button class="tcb bad" data-tca="miss">Wrong</button><button class="tcb" data-tca="skip" title="Pass the turn with no strike. If both teams skip in a row, the list ends.">Skip</button><button class="tcb swap" data-tca="swap" title="Nobody knows this one? Put a new list in its place. Points on this list are taken back.">Swap list</button></div>`;
  return `<div class="tchead"><small>List ${s.li + 1} of ${s.lists.length} · ${esc(L.id)}</small><h2>${esc(L.t)}</h2>${L.d ? `<p>${esc(L.d)}</p>` : ""}</div>
    <div class="tcarena">${tcSide(0)}<div class="tcgrid" style="--rows:${half}">${grid}</div>${tcSide(1)}</div>
    ${ask}${TC.msg ? `<p class="tcmsg ${TC.msg.k}">${esc(TC.msg.t)}</p>` : `<p class="tcmsg"></p>`}
    <div class="tcfoot">${TC.hist.length ? `<button class="tcb ghost small" data-tca="undo">Undo</button>` : ""}${L.src ? `<small>Source: ${esc(L.src)}</small>` : ""}</div>`; }
function tcOver(){ const s = TC.st, w = s.scores[0] === s.scores[1] ? -1 : s.scores[0] > s.scores[1] ? 0 : 1;
  return `<div class="tcover"><small>Final scores</small><h2 class="${w >= 0 ? "k" + w : ""}">${w < 0 ? "It's a tie!" : tcTeam(w) + " win!"}</h2>
    <div class="tcarena end">${tcSide(0)}${tcSide(1)}</div>
    <div class="tcbar"><button class="tcb go" data-tca="again">Play again</button><button class="tcb" data-tca="setup">New setup</button><button class="tcb ghost" data-tca="home">Main menu</button></div></div>`; }
function tcRender(){ const b = $("#tcBody"); if(!b) return; b.innerHTML = TC.phase === "setup" ? tcSetup() : TC.phase === "over" ? tcOver() : tcPlay(); TC.flash = null;
  const i = $("#tcIn"); if(i && matchMedia("(hover:hover) and (pointer:fine)").matches) i.focus({preventScroll:true}); }
$("#tco").addEventListener("click", e => {
  const tp = e.target.closest("[data-tctp]"); if(tp){ const k = tp.dataset.tctp, all = TC_TOPICS.map(t => t[0]);
    if(k === "*") TC.cfg.topics = all; else if(k === "-") TC.cfg.topics = all.filter(x => x !== "fb");
    else { const on = new Set(TC.cfg.topics); on.has(k) ? on.delete(k) : on.add(k); if(on.size) TC.cfg.topics = all.filter(x => on.has(x)); }
    tcSave(); tcRender(); return; }
  const set = e.target.closest("[data-tcs]"); if(set){ const k = set.dataset.tcs, v = set.dataset.v; TC.cfg[k] = k === "ed" ? v : +v; tcSave(); tcRender(); return; }
  const g = e.target.closest("[data-tcg]"); if(g && !g.disabled && TC.st && !TC.st.done){ if(TC.st.lists[TC.st.li].any) tcCountTyped(); else tcHit([+g.dataset.tcg], ""); return; }
  if(e.target.closest("#tcHome")){ leaveAsk(TC.phase === "play", "Top Ten Clash"); return; }
  const a = e.target.closest("[data-tca]"); if(!a || a.disabled) return; const k = a.dataset.tca;
  if(k === "start" || k === "again"){ stopSiu(); try{ stopConfetti(); }catch(e){} tcStart(); }
  else if(k === "home") $("#tcHome").click();
  else if(k === "setup"){ stopSiu(); try{ stopConfetti(); }catch(e){} TC.phase = "setup"; tcRender(); }
  else if(k === "guess"){ const i = $("#tcIn"); if(i){ const v = i.value; i.value = ""; tcGuess(v); } }
  else if(k === "miss"){ if(!TC.st.done) tcMiss(""); }
  else if(k === "skip") tcSkip();
  else if(k === "swap") tcSwap();
  else if(k === "rest") tcRevealRest();
  else if(k === "next") tcNext();
  else if(k === "undo") tcUndo(); });
$("#tco").addEventListener("input", e => { const t = e.target.closest("[data-tct]"); if(t){ TC.cfg.teams[+t.dataset.tct] = t.value; tcSave(); } });
$("#tco").addEventListener("keydown", e => { if(e.key === "Enter" && e.target.id === "tcIn"){ e.preventDefault(); const v = e.target.value; e.target.value = ""; tcGuess(v); } });
$("#modeTc").onclick = tcShow;
