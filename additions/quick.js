/* 10.23 (Osman: "a kahoot style game where you can choose the category and then you have a bunch of people and whoever chooses the right one first
   gets more points and if you choose wrong you get no points"): Quickfire. Everyone plays for themselves on their own phone.
   - A question shows alone for a few seconds (qzRead), then its four answers open on every screen at once and the clock runs.
   - A right answer is worth 1000 points on the spot, falling evenly to 500 as the clock runs out (qzPts). Wrong, or no answer, is 0. One tap, no changes.
   - The time that counts is measured on the player's own phone from the moment the answers opened there, so a slow connection costs nothing.
   - The round ends when everyone who is connected has answered, or when time is up.
   Party: every phone in the party is a player, with or without a team, and there is no limit of one phone per team. Answers go only to the TV
   (qzHostAnswer), which tells the others that someone is in (op "in") and sends every answer in one action at the end (op "all"), the same
   way Who Is Closest? keeps guesses secret. The TV also keeps the list of players (op "who"). Nothing here may change the shared game from a
   timer that depends on the device: timers only open the answers and move the clock; the end of a round is always an action.
   Without a party it's a solo game on this device.
   Questions: additions/quick-data.js, and flags from the game's own list. Setup is saved in sh_qzCfg, questions played in sh_qzSeen.
   To remove: delete this file, quick-data.js, the #qzo section, the 10.23 CSS, the button, qzLeave() in showHome and the "qz" lines in party.js. */
const QZ_MAX = 1000, QZ_MIN = 500, QZ_GRACE = 900;   // QZ_GRACE: how long the TV waits after time is up for answers still on their way
const QZ = {cfg:null, phase:"setup", st:null, who:[], tick:null, openAt:0, mine:null, fresh:false, held:{key:"", a:{}}};
QZ.cfg = Object.assign({cat:"mix", n:10, secs:15, host:false}, store.get("sh_qzCfg", {}));
if(QZ.cfg.cat !== "mix" && !QZ_CATS.some(c => c[0] === QZ.cfg.cat)) QZ.cfg.cat = "mix";
const qzSave = () => store.set("sh_qzCfg", QZ.cfg);
const qzSnd = k => { try{ Snd[k](); }catch(e){} };
const qzParty = () => PT.on;
const qzMe = () => !qzParty() ? "me" : PT.host ? (QZ.cfg.host ? "tv" : null) : PT.me && PT.me.id;   // who this device plays as; null: it only shows the game
const qzCatName = k => k === "mix" ? "Everything" : (QZ_CATS.find(c => c[0] === k) || ["", ""])[1];
const qzPts = ms => Math.round(QZ_MAX - (QZ_MAX - QZ_MIN) * Math.min(1, Math.max(0, ms) / (QZ.st.secs * 1000)));
const qzSec = ms => (ms / 1000).toFixed(1) + " s";
const QZ_L = ["A", "B", "C", "D"];

/* ---------- questions ---------- */
const QZ_FLAGS = () => ["100", "200", "300"].map(l => DATA.flag[l].filter(id => F[id] && FLAGCODE[id]));   // the well-known two thirds
function qzMix(a){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function qzPick(cat){ const seen = new Set(store.get("sh_qzSeen", [])), used = QZ.st.used, flags = cat === "flag" ? QZ_FLAGS() : null;
  const all = flags ? flags.flat().map(id => "flag:" + id) : QZQ.filter(q => q[0] === cat).map(q => q[1]), pool = all.filter(k => !used.includes(k));
  let fresh = pool.filter(k => !seen.has(k)); if(!fresh.length){ all.forEach(k => seen.delete(k)); fresh = pool.length ? pool : all; }
  const key = fresh[Math.floor(Math.random() * fresh.length)]; seen.add(key); used.push(key); store.set("sh_qzSeen", [...seen]);
  let text, right, wrong, img = null;
  if(flags){ img = key.slice(5); text = "Whose flag is this?"; right = F[img][0]; wrong = qzMix(flags.find(l => l.includes(img)).filter(id => id !== img)).slice(0, 3).map(id => F[id][0]); }
  else { const q = QZQ.find(x => x[1] === key); text = q[1]; right = q[2]; wrong = q.slice(3); }
  const opts = qzMix([right, ...wrong]); return {cat, text, img, opts, right:opts.indexOf(right)}; }

/* ---------- the flow ---------- */
function qzStart(){ if(qzParty() && !QZ.who.length) return; stopSiu(); try{ stopConfetti(); Snd.unlock(); }catch(e){}
  QZ.st = {n:QZ.cfg.n, secs:QZ.cfg.secs, cat:QZ.cfg.cat, r:-1, used:[], p:{}, in:{}, stage:"", last:null}; QZ.phase = "play"; qzPlayers(); qzAsk(); }
function qzPlayers(){ if(!QZ.st) return; const l = qzParty() ? QZ.who : [["me", "You"]]; l.forEach(([id, name]) => { const p = QZ.st.p[id]; if(p) p.name = name; else QZ.st.p[id] = {name, score:0, was:0, right:0, best:null}; }); }
function qzAsk(){ const s = QZ.st; clearInterval(QZ.tick); s.r++; s.in = {}; s.last = null; QZ.mine = null;
  let cat = s.cat; if(cat === "mix"){ const c = QZ_CATS.map(x => x[0]).filter(k => !s.q || k !== s.q.cat); cat = c[Math.floor(Math.random() * c.length)]; }
  s.q = qzPick(cat); s.stage = "read"; s.read = Math.min(5000, 2200 + s.q.text.length * 35); QZ.fresh = true; qzSnd("blip"); qzRender(); window.scrollTo(0, 0);
  const r = s.r; setTimeout(() => { if(QZ.st === s && s.r === r && s.stage === "read") qzOpen(); }, s.read); }
function qzOpen(){ const s = QZ.st; s.stage = "ask"; QZ.openAt = Date.now(); QZ.fresh = true; qzRender(); let sec = s.secs;
  QZ.tick = setInterval(() => { const left = s.secs * 1000 - (Date.now() - QZ.openAt), n = Math.max(0, Math.ceil(left / 1000)); qzClock(left);
    if(n !== sec){ sec = n; if(n > 0 && n <= 5) qzSnd("tick"); }
    if(left <= 0){ clearInterval(QZ.tick); if(!qzParty()) qzFinish({}); else qzPatch(); } }, 100); }
const qzOver = () => Date.now() - QZ.openAt >= QZ.st.secs * 1000;
function qzClock(left){ const b = $("#qzo .qzrun"), t = $("#qzo .qzsec"), f = Math.max(0, Math.min(1, left / (QZ.st.secs * 1000))); if(b) b.style.transform = `scaleX(${f})`; if(t) t.textContent = Math.max(0, Math.ceil(left / 1000)); }
/* a tap on an answer, on this device */
function qzTap(v){ const s = QZ.st, me = qzMe(); if(!s || QZ.phase !== "play" || s.stage !== "ask" || !me || QZ.mine || s.in[me] || qzOver()) return;
  const ms = Date.now() - QZ.openAt; if(!qzParty()){ qzFinish({me:[v, ms]}); return; }
  QZ.mine = {v, ms, at:Date.now()}; qzPatch(); ptDo({k:"qz", r:s.r, v, ms}); }
function qzFinish(ans){ const s = QZ.st; if(!s || QZ.phase !== "play" || (s.stage !== "ask" && s.stage !== "read")) return; clearInterval(QZ.tick); s.stage = "show"; const pts = {}, fast = [];
  Object.values(s.p).forEach(p => p.was = p.score);
  Object.keys(ans).forEach(id => { const p = s.p[id], [v, ms] = ans[id]; if(!p) return; const ok = v === s.q.right; pts[id] = ok ? qzPts(ms) : 0; if(!ok) return;
    p.score += pts[id]; p.right++; if(p.best == null || ms < p.best) p.best = ms; fast.push([id, ms]); });
  s.last = {ans, pts, fast:fast.sort((a, b) => a[1] - b[1])}; QZ.fresh = true; qzSnd(fast.length ? "rise" : "fall"); qzRender(); window.scrollTo(0, 0); }
function qzNext(){ const s = QZ.st; if(!s || QZ.phase !== "play" || s.stage !== "show") return;
  if(s.r + 1 >= s.n){ QZ.phase = "over"; QZ.fresh = true; confetti(); playWinSiu(); qzRender(); window.scrollTo(0, 0); } else qzAsk(); }
const qzRank = () => { const p = QZ.st.p; return Object.keys(p).map((id, i) => [id, i]).sort((a, b) => p[b[0]].score - p[a[0]].score || a[1] - b[1]).map(x => x[0]); };
const qzPlace = id => { const p = QZ.st.p; return 1 + Object.values(p).filter(x => x.score > p[id].score).length; };
const qzOrd = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");

/* ---------- the party: what the TV does, and the actions every device plays ---------- */
function qzHeld(){ const s = QZ.st, key = PT.code + "|" + (s ? s.r + "|" + s.q.text + "|" + (s.q.img || "") : ""); if(QZ.held.key === key) return QZ.held.a;
  QZ.held = {key, a:{}}; try{ const h = JSON.parse(sessionStorage.getItem("sh_ptQz")); if(h && h.key === key) QZ.held = h; }catch(e){} return QZ.held.a; }   // kept over a reload of the TV
function qzHostAnswer(id, op){ const s = QZ.st; if(!PT.host || !PTX.live || QZ.phase !== "play" || !s) return; qzSync(); const v = +op.v, ms = +op.ms;
  if(+op.r !== s.r || (s.stage !== "ask" && s.stage !== "read") || !s.p[id] || s.in[id] || !(v >= 0 && v < 4 && v % 1 === 0) || !(ms >= 0)) return;
  qzHeld()[id] = [v, Math.min(ms, s.secs * 1000)]; try{ sessionStorage.setItem("sh_ptQz", JSON.stringify(QZ.held)); }catch(e){}
  ptSeq({k:"qz", a:"in", id}); qzCheck(); }
function qzCheck(){ const s = QZ.st; if(!s || QZ.phase !== "play" || s.stage !== "ask") return;
  if((QZ.who.length && QZ.who.every(([id]) => s.in[id])) || Date.now() - QZ.openAt >= s.secs * 1000 + QZ_GRACE) ptSeq({k:"qz", a:"all", ans:Object.assign({}, qzHeld())}); }
/* the TV's list of players: every connected phone, and the TV itself if that's switched on. Two people with one name get a number */
function qzSync(){ if(PT.backAt && ptNow() - PT.backAt < 5000) return;   // the TV just reloaded: let the phones say hello before anyone counts as gone
  const names = {}, list = [...(QZ.cfg.host ? [["tv", "This screen"]] : []), ...ptLive().map(c => [c.id, c.name])].map(([id, n]) => { const k = n.toLowerCase(); names[k] = (names[k] || 0) + 1; return [id, names[k] > 1 ? `${n} ${names[k]}` : n]; });
  if(JSON.stringify(list) !== JSON.stringify(QZ.who)) ptSeq({k:"qz", a:"who", list}); }
function qzOp(op){ const s = QZ.st;
  if(op.a === "who"){ QZ.who = op.list || []; qzPlayers(); if(QZ.phase === "play") qzPatch(); else if(QZ.phase === "setup") qzRender(); }
  else if(op.a === "in"){ if(s && s.p[op.id]){ s.in[op.id] = true; qzPatch(); } }
  else if(op.a === "all") qzFinish(op.ans || {}); }
/* a few times a second on every party device (paint in party.js) */
function qzBeat(){ if(!PTX.live) return; if(PT.host){ qzSync(); qzCheck(); return; }
  const s = QZ.st, m = QZ.mine; if(s && m && s.stage === "ask" && !s.in[qzMe()] && Date.now() - m.at > 1200){ m.at = Date.now(); ptDo({k:"qz", r:s.r, v:m.v, ms:m.ms}); } }   // the relay can lose a message

/* ---------- screens ---------- */
function qzEnter(){ if(S.mode === "quick") return; S.mode = "quick"; document.body.classList.add("qzmode"); }
function qzLeave(){ if(S.mode !== "quick") return; clearInterval(QZ.tick); stopSiu(); try{ stopConfetti(); }catch(e){} QZ.phase = "setup"; QZ.st = null; S.mode = null; document.body.classList.remove("qzmode"); $("#qzo").hidden = true; }
function qzShow(){ qzEnter(); ["#titleScreen", "#setup", "#game", "#scores"].forEach(s => { const e = $(s); if(e) e.hidden = true; });
  QZ.phase = "setup"; $("#qzo").hidden = false; qzRender(); window.scrollTo(0, 0); }
const qzSeg = (k, list, unit) => `<div class="qzseg">${list.map(v => `<button id="qz-${k}-${v}" data-qzs="${k}" data-v="${v}" aria-pressed="${QZ.cfg[k] === v}">${v}${unit}</button>`).join("")}</div>`;
function qzSetup(){ const c = QZ.cfg, n = {flag:QZ_FLAGS().flat().length}; QZQ.forEach(q => n[q[0]] = (n[q[0]] || 0) + 1);
  const tiles = [["mix", "Everything"], ...QZ_CATS].map(([k, t]) => `<button id="qz-cat-${k}" data-qzs="cat" data-v="${k}" aria-pressed="${c.cat === k}">${esc(t)}<small>${k === "mix" ? "All categories mixed" : n[k] + (k === "flag" ? " flags" : " questions")}</small></button>`).join("");
  const who = qzParty() ? `<div class="qzpanel qzwho"><h3>Players <small>${QZ.who.length}</small></h3>${QZ.who.length ? `<ul>${QZ.who.map(([, nm]) => `<li>${esc(nm)}</li>`).join("")}</ul>` : `<p>Waiting for the first phone. Join with the code <b>${esc(PT.code)}</b>.</p>`}
      <button class="qzsw" id="qz-host" data-qzs="host" aria-pressed="${!!c.host}"><i aria-hidden="true"></i><span>The screen that started the party plays too</span></button></div>`
    : `<div class="qzpanel qzwho"><h3>Players</h3><p>Everyone plays on their own phone. Create a party, and people join by scanning a code. There's no limit on players.</p></div>`;
  return `<div class="qzsetup"><h1 class="qzlogo">Quickfire</h1><p class="qzlead">Four answers, one tap. The faster you're right, the more you score. Get it wrong and you score nothing.</p>
    <h3 class="qzh">Choose a category</h3><div class="qzcats">${tiles}</div>
    <div class="qzpanels"><div class="qzpanel"><h3>Questions</h3>${qzSeg("n", [5, 10, 15, 20], "")}<h3>Time to answer</h3>${qzSeg("secs", [10, 15, 20, 30], " s")}</div>${who}</div></div>`; }
const qzTag = () => { const s = QZ.st; return `<div class="qztag"><span>Question ${s.r + 1} of ${s.n}</span><span>${esc(qzCatName(s.q.cat))}</span></div>`; };
const qzQ = () => { const q = QZ.st.q; return `<h2>${esc(q.text)}</h2>${q.img ? `<div class="qzflag">${flagSVG(q.img)}</div>` : ""}`; };
function qzPlay(){ const s = QZ.st, me = qzMe(), f = QZ.fresh ? " fresh" : "";
  if(s.stage === "read") return `<div class="qzplay read${f}">${qzTag()}${qzQ()}<div class="qzready"><i style="animation-duration:${s.read}ms"></i></div><p class="qznote">Get ready...</p></div>`;
  if(s.stage === "ask"){ const t = me ? "button" : "div";
    return `<div class="qzplay ask${f}">${qzTag()}${qzQ()}<div class="qzclock"><span class="qzbar"><i class="qzrun"></i></span><b class="qzsec">${s.secs}</b></div>
      <div class="qzopts">${s.q.opts.map((o, i) => `<${t} class="qzopt o${i}" data-qzo="${i}"><b>${QZ_L[i]}</b><span>${esc(o)}</span></${t}>`).join("")}</div>
      <p class="qznote" role="status"></p><ul class="qzin"></ul></div>`; }
  const l = s.last, cnt = [0, 1, 2, 3].map(i => Object.values(l.ans).filter(a => a[0] === i).length), my = me && s.p[me] ? l.ans[me] : null;
  const opts = `<div class="qzopts">${s.q.opts.map((o, i) => `<div class="qzopt o${i}${i === s.q.right ? " right" : " wrong"}${my && my[0] === i ? " my" : ""}"><b>${i === s.q.right ? "✓" : QZ_L[i]}</b><span>${esc(o)}</span>${qzParty() ? `<em>${cnt[i]}</em>` : ""}</div>`).join("")}</div>`;
  let mine = ""; if(me && s.p[me]){ const ok = my && my[0] === s.q.right, r = qzRank(), pl = qzPlace(me), up = r.filter(id => s.p[id].score > s.p[me].score).pop();
    mine = `<div class="qzmine ${ok ? "ok" : "no"}"><b>${ok ? `Correct! +${l.pts[me]}` : my ? "Wrong, no points" : "No answer, no points"}</b><span>${ok ? `You took ${qzSec(my[1])}. ` : ""}${!qzParty() ? `${s.p[me].score} points so far.` : up ? `You're ${qzOrd(pl)}, ${s.p[up].score - s.p[me].score} behind ${esc(s.p[up].name)}.` : s.p[me].score ? r.filter(id => qzPlace(id) === 1).length > 1 ? "You're tied for first." : "You're in the lead." : ""}</span></div>`; }
  const fast = l.fast[0], note = qzParty() ? fast ? `Fastest: ${esc(s.p[fast[0]].name)}, ${qzSec(fast[1])}` : "Nobody got it." : "";
  return `<div class="qzplay show${f}">${qzTag()}${mine}${qzQ()}${opts}${note ? `<p class="qznote">${note}</p>` : ""}${qzParty() ? qzLanes() : ""}</div>`; }
/* the scores as lanes on a running track */
function qzLanes(){ const s = QZ.st, r = qzRank(), top = Math.max(1, s.p[r[0]] ? s.p[r[0]].score : 1), me = qzMe(), w = v => (v / top * 100).toFixed(1) + "%";
  return `<ol class="qzlanes">${r.map(id => { const p = s.p[id], g = s.last && s.last.pts[id]; return `<li class="${id === me ? "me" : ""}"><b>${qzPlace(id)}</b><span class="nm">${esc(p.name)}</span><span class="tr"><i style="width:${w(p.score)};--was:${w(p.was)}"></i></span><span class="pt">${p.score}${g ? `<small>+${g}</small>` : ""}</span></li>`; }).join("")}</ol>${r.length > 5 ? `<p class="qzmore">Everyone's place is on their own phone.</p>` : ""}`; }
function qzEnd(){ const s = QZ.st, r = qzRank(), me = qzMe(), win = r.filter(id => qzPlace(id) === 1), st = p => `${p.right} of ${s.n} right${p.best != null ? `, fastest ${qzSec(p.best)}` : ""}`;
  if(!qzParty()) return `<div class="qzover"><small>${esc(qzCatName(s.cat))}</small><h2>${s.p.me.score} points</h2><p>${st(s.p.me)}. A perfect score is ${s.n * QZ_MAX}.</p></div>`;
  const pod = [1, 0, 2].map(i => r[i] ? `<li class="p${i + 1}"><span>${esc(s.p[r[i]].name)}</span><b>${s.p[r[i]].score}</b><i>${qzPlace(r[i])}</i></li>` : "").join("");
  return `<div class="qzover"><small>Final scores</small><h2>${win.length > 1 ? "It's a tie!" : esc(s.p[win[0]].name) + " wins!"}</h2><ol class="qzpod">${pod}</ol>
    <ol class="qzfin">${r.map(id => `<li class="${id === me ? "me" : ""}"><b>${qzPlace(id)}</b><span>${esc(s.p[id].name)}<small>${st(s.p[id])}</small></span><em>${s.p[id].score}</em></li>`).join("")}</ol></div>`; }
/* while the answers are open only the small parts change, so a tap is never lost to the screen being drawn again under it */
function qzPatch(){ const s = QZ.st; if(!s || QZ.phase !== "play" || s.stage !== "ask") return; const me = qzMe(), n = $("#qzo .qznote"), l = $("#qzo .qzin"); if(!n) return;
  const inn = !!(QZ.mine || (me && s.in[me])), over = qzOver(), box = $("#qzo .qzplay"), tot = QZ.who.length, got = QZ.who.filter(([id]) => s.in[id]).length;
  box.classList.toggle("locked", inn || over); $("#qzo").querySelectorAll("[data-qzo]").forEach(b => b.classList.toggle("my", !!QZ.mine && +b.dataset.qzo === QZ.mine.v));
  n.textContent = !qzParty() ? "" : over && !inn ? "Time's up!" : `${inn ? "You're in. " : ""}${got} of ${tot} answered`;
  if(l && !me) l.innerHTML = QZ.who.map(([id, nm]) => `<li class="${s.in[id] ? "in" : ""}">${esc(nm)}</li>`).join(""); }
function qzRender(){ const b = $("#qzBody"); if(!b) return; b.innerHTML = QZ.phase === "setup" ? qzSetup() : QZ.phase === "over" ? qzEnd() : qzPlay();
  /* the buttons at the bottom are always there and only hidden, so a press that arrives late from another phone finds its button and does nothing */
  const s = QZ.st, show = {qzParty:QZ.phase === "setup" && !qzParty(), qzStart:QZ.phase === "setup", qzNext:QZ.phase === "play" && s.stage === "show", qzAgain:QZ.phase === "over", qzNew:QZ.phase === "over"};
  Object.keys(show).forEach(id => $("#" + id).hidden = !show[id]); $("#qzBar").hidden = !Object.values(show).some(Boolean);
  const st = $("#qzStart"); st.textContent = qzParty() ? "Start" : "Play solo"; st.classList.toggle("go", qzParty()); st.disabled = qzParty() && !QZ.who.length;
  $("#qzNext").textContent = s && s.r + 1 >= s.n ? "Final scores" : "Next question";
  qzPatch(); QZ.fresh = false; }

$("#qzo").addEventListener("click", e => { const t = e.target, o = t.closest("[data-qzo]"); if(o){ qzTap(+o.dataset.qzo); return; }
  const c = t.closest("[data-qzs]"); if(c){ if(QZ.phase !== "setup") return; const k = c.dataset.qzs, v = c.dataset.v; QZ.cfg[k] = k === "cat" ? v : k === "host" ? !QZ.cfg.host : +v; qzSave(); qzRender(); return; }
  const b = t.closest("button"); if(!b || b.disabled) return;
  if(b.id === "qzHome") leaveAsk(QZ.phase === "play", "Quickfire");
  else if(b.id === "qzParty") ptStart("qz");
  else if(b.id === "qzStart"){ if(QZ.phase === "setup") qzStart(); }
  else if(b.id === "qzAgain"){ if(QZ.phase === "over") qzStart(); }
  else if(b.id === "qzNew"){ if(QZ.phase !== "over") return; stopSiu(); try{ stopConfetti(); }catch(x){} QZ.phase = "setup"; QZ.st = null; qzRender(); window.scrollTo(0, 0); }
  else if(b.id === "qzNext") qzNext(); });
$("#modeQz").onclick = qzShow;
