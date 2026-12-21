/* 10.7 (Osman: "an option to join party ... one person per team who can scan and they can choose things and do the answers"): Phone party.
   The TV starts a party (Phone party on the home screen, or the phone chip at the bottom right of a game). It shows a QR code and a 4-letter
   code. One phone per team scans it (join.html), types a name and picks its team: that phone is the team's captain. The captain's phone then
   shows what the team can do right now, and its taps go to the TV as if the host had pressed the button:
   - Trivia Night: on your team's turn, pick the clue from the board on your phone. While a clue is open, type your team's answer; the TV shows
     who has locked in, and after the reveal it shows every team's answer with a tick or a cross (the host still gives the points).
   - The Crowd Says: buzz in for the face-off, type answers, choose Play or Pass, and answer the steal.
   - Top Ten Clash: on your turn, type an answer, Skip, or Swap list.
   Hot Seat and Bidding Wars don't use the captains' phones yet: the phones say so and wait.
   No server: the TV and the phones talk straight to each other over WebRTC with PeerJS (party/peerjs.min.js, MIT). The free PeerJS cloud
   server only introduces them; after that the data goes phone to TV. Phones on the same Wi-Fi as the TV connect best.
   For testing, ?peer=host:port on the TV page uses a local PeerJS server (npx peerjs --port 9000) and passes it on to the phones.
   The TV sends each phone its whole screen (a list of blocks, PT.view) about 4 times a second, only when it changed. join.html draws them.
   To remove: delete this file, party/, join.html, the 10.7 Party CSS and the partyBtn line in apply.py. */
const PT = {on:false, code:null, peer:null, cl:{}, cap:{}, tick:null, state:"off", err:"", panel:false};
const PT_COLORS = ["#ff4d5e", "#3d8bff", "#2ecc71", "#ffb020", "#b36bff", "#16c7c7"];
const PT_ABC = "ABCDEFGHJKMNPQRSTUVWXYZ";
const ptPeerOpt = () => { const o = {debug:0, config:{iceServers:[{urls:"stun:stun.l.google.com:19302"}, {urls:"stun:stun.cloudflare.com:3478"}]}};
  const p = new URLSearchParams(location.search).get("peer"); if(p){ const [host, port] = p.split(":"); Object.assign(o, {host, port:+port || 9000, path:"/", secure:false}); } return o; };
const ptUrl = () => { const u = new URL("join.html", location.href); u.search = ""; u.hash = ""; u.searchParams.set("r", PT.code);
  const p = new URLSearchParams(location.search).get("peer"); if(p) u.searchParams.set("peer", p); return u.href; };
function ptLoadLib(){ return window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "party/peerjs.min.js"; s.onload = ok; s.onerror = () => no(new Error("lib")); document.head.appendChild(s); }); }

/* ---------- the connection ---------- */
async function ptStart(){ if(PT.on) return; PT.on = true; PT.state = "starting"; PT.err = ""; ptPaint();
  try{ await ptLoadLib(); }catch(e){ PT.on = false; PT.state = "off"; PT.err = "The party code didn't load. Check the internet and try again."; ptPaint(); return; }
  ptOpen(store.get("sh_ptCode", null)); }
function ptOpen(code){ if(!PT.on) return; PT.code = code && /^[A-Z]{4}$/.test(code) ? code : Array.from({length:4}, () => PT_ABC[Math.floor(Math.random() * PT_ABC.length)]).join("");
  if(PT.peer) try{ PT.peer.destroy(); }catch(e){}
  const peer = PT.peer = new Peer("sahra-party-" + PT.code.toLowerCase(), ptPeerOpt());
  peer.on("open", () => { if(peer !== PT.peer) return; PT.state = "open"; store.set("sh_ptCode", PT.code); ptPaint(); });
  peer.on("connection", c => ptConn(c));
  peer.on("disconnected", () => { if(peer === PT.peer && PT.on && !peer.destroyed) setTimeout(() => { try{ peer.reconnect(); }catch(e){} }, 1500); });
  peer.on("error", e => { if(peer !== PT.peer) return;
    if(e.type === "unavailable-id") return ptOpen(null);   // someone else has this code: pick another
    if(["network", "server-error", "socket-error", "socket-closed"].includes(e.type)){ PT.state = "retry"; ptPaint(); setTimeout(() => { if(PT.on && peer === PT.peer && !peer.open) ptOpen(PT.code); }, 4000); } });
  clearInterval(PT.tick); PT.tick = setInterval(ptSync, 250); ptPaint(); }
function ptStop(){ PT.on = false; clearInterval(PT.tick); Object.values(PT.cl).forEach(c => { try{ c.conn.send({t:"end"}); }catch(e){} });
  setTimeout(() => { try{ PT.peer && PT.peer.destroy(); }catch(e){} PT.peer = null; }, 300);
  PT.cl = {}; PT.cap = {}; PT.state = "off"; PT.panel = false; try{ localStorage.removeItem("sh_ptCode"); }catch(e){} ptPaint(); }
function ptConn(conn){ let id = null;
  conn.on("data", m => { if(!m || typeof m !== "object") return;
    if(m.t === "hello"){ id = String(m.id || "").slice(0, 40); if(!id) return; const old = PT.cl[id];
      if(old && old.conn !== conn) try{ old.conn.close(); }catch(e){}
      PT.cl[id] = {id, name:String(m.name || "").trim().slice(0, 20) || "Phone", conn, last:""}; ptPaint(); return; }
    const c = id && PT.cl[id]; if(!c || c.conn !== conn) return;
    if(m.t === "team") ptTeam(c, m.k);
    else if(m.t === "act"){ const k = ptMine(c.id); const g = ptGame(); if(k != null && g && g.act) try{ g.act(k, String(m.a || ""), m.v == null ? "" : String(m.v).slice(0, 80)); }catch(e){ console.warn("party", e); } }
    else if(m.t === "leave"){ ptFree(c.id); delete PT.cl[c.id]; ptPaint(); } });
  conn.on("close", () => { if(id && PT.cl[id] && PT.cl[id].conn === conn){ PT.cl[id].gone = true; ptPaint(); } }); }
const ptMine = id => { for(const k in PT.cap) if(PT.cap[k] === id) return +k; return null; };
function ptFree(id){ for(const k in PT.cap) if(PT.cap[k] === id) delete PT.cap[k]; }
function ptTeam(c, k){ const n = ptTeams().length; if(k == null || k === ""){ ptFree(c.id); ptPaint(); return; } k = +k; if(!(k >= 0 && k < n)) return;
  const by = PT.cap[k]; if(by && by !== c.id && PT.cl[by] && !PT.cl[by].gone) return;   // a team has one captain; a phone that dropped can be replaced
  ptFree(c.id); PT.cap[k] = c.id; ptPaint(); }
const ptLive = () => Object.values(PT.cl).filter(c => !c.gone);
function ptSync(){ if(!PT.on) return; const g = ptGame(), teams = ptTeams();
  for(const k in PT.cap) if(+k >= teams.length) delete PT.cap[k];
  Object.values(PT.cl).forEach(c => { if(c.gone || !c.conn.open) return; const k = ptMine(c.id);
    let view; try{ view = !g ? {h:"Pick a game on the TV", blocks:[{b:"big", t:"The game starts on the TV. Your phone wakes up when it does."}]}
      : k == null ? {h:g.name, blocks:[{b:"big", t:"Pick your team below."}]} : g.view(k); }catch(e){ view = {h:g ? g.name : "", blocks:[{b:"big", t:"Look at the TV."}]}; }
    const msg = {t:"state", code:PT.code, name:c.name, k, game:g ? g.name : null, teams:teams.map((n, i) => ({n, c:PT_COLORS[i % 6], by:PT.cap[i] && PT.cl[PT.cap[i]] ? PT.cl[PT.cap[i]].name : null, me:PT.cap[i] === c.id})), view};
    const j = JSON.stringify(msg); if(j === c.last) return; c.last = j; try{ c.conn.send(msg); }catch(e){} });
  if(g && g.paint) try{ g.paint(); }catch(e){}
  ptChip(); }

/* ---------- the games ---------- */
const PT_GAMES = {};
function ptGame(){ const vis = s => { const e = $(s); return e && !e.hidden; };
  if(S.mode === "clash" && vis("#tco")) return PT_GAMES.tc;
  if(S.mode === "crowd" && vis("#cro")) return PT_GAMES.cr;
  if(!S.mode && (vis("#game") || vis("#setup"))) return PT_GAMES.jn;
  if(S.mode === "bidding" || S.mode === "hotseat") return PT_GAMES.wait;
  return null; }
const ptTeams = () => { const g = ptGame(); return g ? g.teams() : []; };
const ptScores = (names, sc, k) => ({b:"score", items:names.map((n, i) => [n, sc[i], i === k, PT_COLORS[i % 6]])});
PT_GAMES.wait = {name:"This game", teams:() => (S.mode === "bidding" && typeof BW !== "undefined" && BW.st ? BW.st.teams.map(t => t.name) : S.teams.map(t => t.name)),
  view:() => ({h:S.mode === "bidding" ? "Bidding Wars" : "Hot Seat", blocks:[{b:"big", t:"This game is played on the TV for now. Your phone wakes up again in Trivia Night, The Crowd Says or Top Ten Clash."}]})};

/* Top Ten Clash: the team on turn types an answer or skips */
PT_GAMES.tc = {name:"Top Ten Clash", teams:() => TC.cfg.teams.map((n, i) => String(n).trim() || ["Red", "Blue"][i]),
  view(k){ const s = TC.st, names = this.teams();
    if(TC.phase === "setup" || !s) return {h:"Top Ten Clash", sub:"Captain of " + names[k], tone:k, blocks:[{b:"big", t:"Get ready. The host starts the game on the TV."}]};
    if(TC.phase === "over"){ const w = s.scores[0] === s.scores[1] ? -1 : s.scores[0] > s.scores[1] ? 0 : 1;
      return {h:w < 0 ? "It's a tie!" : w === k ? "You win!" : names[w] + " win", tone:k, blocks:[ptScores(names, s.scores, k)]}; }
    const L = s.lists[s.li], found = s.t.items.map((it, i) => s.t.found[i] ? [i + 1, it.a, s.own[i]] : null).filter(Boolean), bl = [];
    if(TC.msg) bl.push({b:"msg", t:TC.msg.t, k:TC.msg.k});
    if(s.done) bl.push({b:"big", t:"List over. Look at the TV."});
    else if(tcOut(k)) bl.push({b:"big", t:"You're out of strikes for this list. Wait for the next one."});
    else if(s.turn === k) bl.push({b:"big", t:"Your turn! Name one answer.", hot:true}, {b:"in", a:"ans", ph:"Your answer", go:"Send"}, {b:"btns", items:[["skip", "Skip", "ghost"], ["swap", "Swap list", "ghost"]]});
    else bl.push({b:"big", t:names[s.turn] + " are answering."});
    bl.push({b:"strikes", n:s.strikes[k], of:TC.cfg.strikes}, {b:"list", items:found.map(([n, a, o]) => [n, a, o >= 0 ? PT_COLORS[o] : null])}, ptScores(names, s.scores, k));
    return {h:L.t, sub:`List ${s.li + 1} of ${s.lists.length}`, tone:k, blocks:bl}; },
  act(k, a, v){ const s = TC.st; if(TC.phase !== "play" || !s || s.done || s.turn !== k) return;
    if(a === "ans" && v.trim()) tcGuess(v); else if(a === "skip") tcSkip(); else if(a === "swap" && typeof tcSwap === "function") tcSwap(); }};

/* The Crowd Says: buzz in the face-off, answer, play or pass, steal */
PT_GAMES.cr = {name:"The Crowd Says", teams:() => CR.cfg.teams.map((n, i) => String(n).trim() || "Team " + (i + 1)),
  view(k){ const s = CR.st, names = this.teams(), o = crOther(k);
    if(CR.phase === "setup" || !s) return {h:"The Crowd Says", sub:"Captain of " + names[k], tone:k, blocks:[{b:"big", t:"Get ready. The host starts the game on the TV."}]};
    if(CR.phase === "over"){ const w = s.scores[0] === s.scores[1] ? -1 : s.scores[0] > s.scores[1] ? 0 : 1;
      return {h:w < 0 ? "It's a tie!" : w === k ? "You win!" : names[w] + " win", tone:k, blocks:[ptScores(names, s.scores, k)]}; }
    const q = CRQ[s.qs[s.r]][0], bl = [], lock = CR.busy || CR.cd > 0, who = crWho();
    if(CR.cd > 0) return {h:"Get ready...", sub:`Round ${s.r + 1} of ${s.qs.length}`, tone:k, blocks:[{b:"big", t:"Watch the TV.", hot:true}, ptScores(names, s.scores, k)]};
    if(CR.pend) bl.push({b:"msg", t:`Survey says... "${CR.pend}"`, k:"info"}); else if(CR.msg) bl.push({b:"msg", t:CR.msg.t, k:CR.msg.k});
    const ans = t => [{b:"big", t, hot:true}, {b:"in", a:"ans", ph:"Your answer", go:"Send", off:lock}];
    if(s.stage === "face"){
      if(s.ans == null && s.face[k] == null) bl.push({b:"big", t:"Face-off! First to buzz answers."}, {b:"buzz", a:"buzz", t:"BUZZ", off:lock});
      else if(s.ans === k) bl.push(...ans("You buzzed first! Your answer?"));
      else if(s.face[k] != null) bl.push({b:"big", t:"Your face-off answer is in. Now " + names[o] + "..."});
      else bl.push({b:"big", t:names[s.ans] + " buzzed first."}); }
    else if(s.stage === "choose") bl.push(s.ctl === k ? {b:"big", t:"You won the face-off! Play this round, or pass it?", hot:true} : {b:"big", t:names[s.ctl] + " won the face-off. They're choosing."},
      ...(s.ctl === k ? [{b:"btns", items:[["play", "Play", "go"], ["pass", "Pass to " + names[o], "ghost"]]}] : []));
    else if(s.stage === "play") bl.push(...(who === k ? ans("You're playing. Name an answer.") : [{b:"big", t:names[s.ctl] + " are playing. Get a steal ready!"}]), {b:"strikes", n:s.strikes, of:3});
    else if(s.stage === "steal") bl.push(...(who === k ? ans(`Steal! One answer for ${s.bank} points.`) : [{b:"big", t:names[who] + " are trying to steal."}]));
    else if(s.stage === "won") bl.push({b:"big", t:s.win === k ? `You win the round: +${s.bank}!` : `${names[s.win]} win the round.`, hot:s.win === k});
    const t = s.t, found = t.items.map((it, i) => t.found[i] ? [i + 1, `${it.a} · ${it.p}`, s.own[i] === 0 || s.own[i] === 1 ? PT_COLORS[s.own[i]] : null] : null).filter(Boolean);
    bl.push({b:"list", items:found}, ptScores(names, s.scores, k));
    return {h:q, sub:`Round ${s.r + 1} of ${s.qs.length} · ${s.bank} points on the board`, tone:k, blocks:bl}; },
  act(k, a, v){ const s = CR.st; if(CR.phase !== "play" || !s || CR.busy || CR.cd > 0) return;
    if(a === "buzz" && s.stage === "face" && s.ans == null && s.face[k] == null){ s.ans = k; CR.msg = null; crSnd("blip"); crSay(`${crName(k)} buzzed first! What do you say?`); crRender(); }
    else if(a === "ans" && v.trim() && ["face", "play", "steal"].includes(s.stage) && crWho() === k) crGuess(v);
    else if((a === "play" || a === "pass") && s.stage === "choose" && s.ctl === k) crChoose(a === "play"); }};

/* Trivia Night: pick the clue on your turn, then every team can lock in an answer */
const PT_FREE = new Set(["act", "impostor", "password"]);   // played out loud with their own codes, so no typed answer
PT_GAMES.jn = {name:"Trivia Night", teams:() => S.teams.map((t, i) => String(t.name || "").trim() || "Team " + (i + 1)),
  view(k){ const names = this.teams(), sc = S.teams.map(t => t.score || 0), c = S.cur;
    if($("#game").hidden) return {h:"Trivia Night", sub:"Captain of " + names[k], tone:k, blocks:[{b:"big", t:"Get ready. The host starts the game on the TV."}]};
    if(c && !c.preview){ const p = clueParts(), cat = catById(c.cat), mine = c.ptAns && c.ptAns[k], bl = [];
      if(c.wagerStage) bl.push({b:"big", t:"Bets are being placed on the TV."});
      else if(PT_FREE.has(c.type)) bl.push({b:"big", t:"This one is played out loud. Watch the TV."});
      else if(!c.revealed){ bl.push({b:"q", t:p.q || ""});
        if(mine != null) bl.push({b:"msg", t:`Locked in: "${mine}". You can change it until the reveal.`, k:"ok"});
        bl.push({b:"in", a:"ans", ph:["closest", "within"].includes(c.type) ? "A number" + (p.unit ? " in " + p.unit : "") : "Your answer", num:["closest", "within"].includes(c.type), go:mine != null ? "Change" : "Lock in"}); }
      else { bl.push({b:"big", t:"Answer: " + String(p.a).split("\n")[0]}); if(mine != null) bl.push({b:"msg", t:`You said "${mine}"`, k:ptJnOk(c, p, mine) ? "ok" : "bad"}); }
      bl.push(ptScores(names, sc, k));
      return {h:`${cat ? cat.name : ""} · ${c.lvl}`, sub:S.turn === k ? "Your pick" : names[S.turn || 0] + "'s pick", tone:k, blocks:bl}; }
    if(S.ended || !$("#winBox").hidden) return {h:"Game over", tone:k, blocks:[ptScores(names, sc, k)]};
    if((S.turn || 0) !== k) return {h:"Trivia Night", sub:names[S.turn || 0] + " are picking", tone:k, blocks:[{b:"big", t:names[S.turn || 0] + " are picking a clue."}, ptScores(names, sc, k)]};
    const items = []; LV.forEach(l => S.cats.forEach(id => items.push({a:"pick", v:`${id}|${l}`, t:String(l), off:!!S.done[`${id}-${l}`]})));
    return {h:"Your pick!", sub:"Choose a clue", tone:k, blocks:[{b:"grid", heads:S.cats.map(id => (catById(id) || {}).name || id), items}, ptScores(names, sc, k)]}; },
  act(k, a, v){ const c = S.cur;
    if(a === "pick"){ if(c || $("#game").hidden || S.ended || (S.turn || 0) !== k) return; const [id, l] = v.split("|");
      if(!S.cats.includes(id) || !LV.includes(+l) || S.done[`${id}-${l}`]) return; openClue(id, +l); return; }
    if(a === "ans" && c && !c.preview && !c.revealed && !c.wagerStage && !PT_FREE.has(c.type) && v.trim()){ (c.ptAns || (c.ptAns = {}))[k] = v.trim(); try{ Snd.tap(); }catch(e){} } },
  paint(){ const c = S.cur, box = $("#clue"); if(!box) return; let el = $("#ptAns");
    const on = c && !c.preview && c.ptAns && Object.keys(c.ptAns).length && !$("#card").hidden;
    if(!on){ if(el) el.remove(); return; }
    const names = this.teams(), p = clueParts();
    const html = `<b>Phones</b>` + Object.keys(c.ptAns).sort().map(k => { const v = c.ptAns[k], ok = ptJnOk(c, p, v);
      return `<span style="--tc:${PT_COLORS[k % 6]}">${esc(names[k] || "")}${c.revealed ? `: "${esc(v)}" <i class="${ok ? "ok" : "no"}">${ok ? "✓" : "✕"}</i>` : " <i>locked in</i>"}</span>`; }).join("");
    if(!el || el.parentNode !== box){ el = document.createElement("div"); el.id = "ptAns"; el.className = "ptans"; box.appendChild(el); }
    if(el.dataset.h !== html){ el.innerHTML = html; el.dataset.h = html; } }};
function ptJnOk(c, p, v){ if(p.num != null){ const g = parseFloat(String(v).replace(/[^\d.]/g, "")); if(!isFinite(g)) return false;
    return c.type === "within" ? g >= p.lo && g <= p.hi : Math.abs(g - p.num) <= Math.max(1, p.num * 0.1); }
  try{ return ansMatch(v, p.a); }catch(e){ return false; } }

/* ---------- the TV's party panel and chip ---------- */
function ptPaint(){ ptChip(); if(PT.panel) ptPanel(); }
function ptChip(){ let ch = $("#ptChip"); const g = ptGame(), show = PT.on || !!g;
  if(!show){ if(ch) ch.hidden = true; return; }
  if(!ch){ ch = document.createElement("button"); ch.id = "ptChip"; ch.className = "ptchip"; ch.onclick = () => ptOpenPanel(); document.body.appendChild(ch); }
  const sv = $("#storeView"); ch.hidden = PT.panel || !!(sv && !sv.hidden);
  const n = Object.keys(PT.cap).filter(k => PT.cl[PT.cap[k]] && !PT.cl[PT.cap[k]].gone).length;
  const html = PT.on ? `<i class="dot${PT.state === "open" ? " on" : ""}"></i>Party <b>${PT.code || "..."}</b>${g ? ` · ${n}/${ptTeams().length} captains` : ""}` : `<i class="ph">📱</i>Play with phones`;
  if(ch.dataset.h !== html){ ch.innerHTML = html; ch.dataset.h = html; }
  if(!ch.hidden) ptPlace(ch); }
/* the chip sits at the bottom right, and climbs above anything it would cover there (Trivia Night's setup bar with Start game, a game's buttons) */
function ptPlace(ch){ const r = ch.getBoundingClientRect(), base = 14, xs = [r.left + 4, r.left + r.width / 2, r.right - 4];
  const busy = y => xs.some(x => { const under = document.elementsFromPoint(x, y).find(e => e !== ch && !ch.contains(e));
    return under && !!under.closest("button,a,input,select,textarea,[role=button],.tile"); });
  for(let off = base; off < innerHeight / 2; off += 6){ const top = innerHeight - off - r.height;
    if(!busy(top + 2) && !busy(top + r.height / 2) && !busy(top + r.height - 2)){ if(ch.style.bottom !== off + "px") ch.style.bottom = off + "px"; return; } } }
function ptOpenPanel(){ PT.panel = true; if(!PT.on) ptStart(); ptPanel(); }
function ptClosePanel(){ PT.panel = false; const p = $("#ptPanel"); if(p) p.hidden = true; ptChip(); }
function ptPanel(){ let p = $("#ptPanel");
  if(!p){ p = document.createElement("div"); p.id = "ptPanel"; p.className = "ptpanel"; p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true"); document.body.appendChild(p);
    p.addEventListener("click", e => { if(e.target === p || e.target.closest("[data-pt=close]")) ptClosePanel(); else if(e.target.closest("[data-pt=end]")) ptStop();
      else if(e.target.closest("[data-pt=retry]")) ptStart(); else { const f = e.target.closest("[data-ptfree]"); if(f){ delete PT.cap[f.dataset.ptfree]; ptPaint(); } } }); }
  p.hidden = false; const teams = ptTeams(), g = ptGame(), url = PT.code ? ptUrl() : "";
  const st = PT.err ? `<p class="ptbad">${esc(PT.err)}</p><button class="btn" data-pt="retry">Try again</button>`
    : PT.state === "open" ? "" : `<p class="ptnote">${PT.state === "retry" ? "Can't reach the party server. Trying again..." : "Starting the party..."}</p>`;
  const caps = g ? `<h3>Team captains</h3><ul class="ptteams">${teams.map((n, i) => { const id = PT.cap[i], c = id && PT.cl[id];
      return `<li style="--tc:${PT_COLORS[i % 6]}"><span>${esc(n)}</span>${c ? `<b>${esc(c.name)}${c.gone ? " (left)" : ""}</b><button class="ptx" data-ptfree="${i}" title="Free this team for another phone">✕</button>` : `<em>Waiting for a phone</em>`}</li>`; }).join("")}</ul>`
    : `<p class="ptnote">Open a game and each team's captain picks their team on the phone.</p>`;
  const others = ptLive().filter(c => ptMine(c.id) == null).map(c => esc(c.name));
  const key = [PT.state, PT.code, PT.err].join("|");
  const body = `<div class="ptcard"><button class="ptclose" data-pt="close" aria-label="Close">✕</button>
    <h2>Phone party</h2><p class="ptlead">One phone per team. Scan the code, type your name and pick your team. That phone picks clues and sends the answers.</p>
    <div class="ptjoin"><div id="ptQr" class="ptqr"></div><div><small>Or open</small><b class="pturl">${esc(url.replace(/^https?:\/\//, "").replace(/\?.*$/, ""))}</b><small>and type the code</small><b class="ptcode">${esc(PT.code || "····")}</b></div></div>
    ${st}${caps}${others.length ? `<p class="ptnote">Also here: ${others.join(", ")}</p>` : ""}
    <p class="ptnote">Phones on the same Wi-Fi as this screen connect best.</p>
    <div class="ptbar"><button class="btn small" data-pt="end">End party</button><button class="btn primary" data-pt="close">Done</button></div></div>`;
  const qrOld = p.dataset.key === key ? $("#ptQr") : null; p.innerHTML = body;
  if(qrOld && qrOld.firstChild){ $("#ptQr").replaceWith(qrOld); } else if(PT.state === "open") ptQr(url);
  p.dataset.key = key; }
function ptQr(url){ const q = $("#ptQr"); if(!q) return;
  if(!window.QRCode){ q.textContent = "The code maker didn't load yet."; setTimeout(() => { if(PT.panel && PT.code && $("#ptQr") && !$("#ptQr img,#ptQr canvas")) ptQr(ptUrl()); }, 1000); return; }
  q.innerHTML = ""; try{ new QRCode(q, {text:url, width:240, height:240, correctLevel:QRCode.CorrectLevel.L}); }catch(e){ q.textContent = "Couldn't draw the code."; } }
document.addEventListener("keydown", e => { if(e.key === "Escape" && PT.panel) ptClosePanel(); });
{ const b = $("#partyBtn"); if(b) b.onclick = () => ptOpenPanel(); }
setInterval(() => { if(!PT.on) ptChip(); }, 700);   // the chip shows up on a game's screens even before a party starts
if(store.get("sh_ptCode", null)) ptStart();   // a reload keeps the same code, so the phones find the TV again
