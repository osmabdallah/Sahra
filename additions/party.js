/* Party (10.7 to 10.18). History: 10.7 one captain phone per team over WebRTC; 10.9 Create party / Join party over a public MQTT relay
   (party/relay.js), any network; 10.11 to 10.14 Trivia answering on the phone (Lock in checks and reveals); 10.14 to 10.16 the phones showed
   the TV's screen (a list of buttons, then a copy of the screen).
   10.18 (Osman: "laggy and not syncing well. Ensure that each device is independently connected to the game ... when clicking join without a
   team it should open the same party window and then when you click pick a game it should open to the other windows naturally on both
   screens"): every device now runs the game itself (see party/boot.js). Taps, typing and team moves become actions; the TV gives each one a
   number, a time and a seed and sends it to every phone through the relay; every device, the TV included, plays them in that order. So each
   phone shows the real game in its own phone layout, and a tap shows on the phone at once when it's the TV's, or after one trip through
   the relay when it's a phone's.
   - Create party (TV): the TV takes a copy of its saved data, starts the party clock and reloads as the party (index.html?pt=CODE). The
     party screen opens on every device.
   - Join party (phone): join.html asks the TV for that copy and the actions so far, then opens index.html?pt=CODE, which plays them quickly
     and carries on live. A phone that reloads does the same. Phones land on the party screen, where they pick a team (or not).
   - Who Is Closest? (10.17): a guess goes only to the TV, which keeps it until every team is in, then sends all of them in one action.
   - Rules (Osman): every device can press everything, except Reveal answer, which only the team whose turn it is can press; in Trivia Night
     only the team on turn answers (the panel at the bottom of its phone).
   Topics: sahra/v1/<code>/tv (the TV is there), /up (phones to TV), /ops (numbered actions, TV to all), /meta (who is in which team),
   /to/<phone id> (TV to one phone).
   To remove: delete this file, party/, join.html, the Party CSS and the party lines in apply.py. */
const PT_COLORS = ["#ff4d5e", "#3d8bff", "#2ecc71", "#ffb020", "#b36bff", "#16c7c7"];
const PT_ABC = "ABCDEFGHJKMNPQRSTUVWXYZ";
const PTX = window.PTB || null;   // set by party/boot.js when this page is a party
const PT = {on:!!PTX, host:!!(PTX && PTX.host), code:PTX ? PTX.code : null, prev:null, msg:"", sid:null, rl:null, up:false,
  cl:{}, cap:{}, teams:["Team 1", "Team 2"], lobby:true, seq:0, log:[], buf:new Map(), applying:false, gPrev:null, me:null, meta:null, lost:0, chk:null};
const ptQS = k => new URLSearchParams(location.search).get(k);
const ptRelayQ = u => { const r = ptQS("relay"); if(r) u.searchParams.set("relay", r); return u; };
const ptJoinUrl = code => { const u = new URL("join.html", location.href); u.search = ""; u.hash = ""; if(code) u.searchParams.set("r", code); return ptRelayQ(u).href; };
const ptTopic = s => `sahra/v1/${PT.code}/${s}`;
const ptNewCode = () => { const a = new Uint32Array(4); try{ crypto.getRandomValues(a); }catch(e){ a.forEach((_, i) => a[i] = Date.now() * (i + 7)); } return [...a].map(x => PT_ABC[x % PT_ABC.length]).join(""); };
const ptT = (f, ms) => (PTX ? PTX.nativeTimeout : setTimeout)(f, ms);   // party housekeeping runs on the real clock, outside the game's
const ptClr = id => (PTX ? PTX.nativeClear : clearTimeout)(id);
const ptNow = () => PTX ? PTX.realNow() : Date.now();
const ptEvery = (f, ms) => { const go = () => { try{ f(); }catch(e){ console.warn("party", e); } ptT(go, ms); }; ptT(go, ms); };

/* ---------- starting and ending ---------- */
function ptStart(){   // Create party, on the TV
  const ls = {}; try{ for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(!/^sh_pt/.test(k)) ls[k] = localStorage.getItem(k); } }catch(e){}
  const code = ptNewCode(), teams = (() => { try{ const t = JSON.parse(localStorage.getItem("sh_ptTeams")); if(Array.isArray(t) && t.length >= 2) return t.slice(0, 6).map(String); }catch(e){} return ["Team 1", "Team 2"]; })();
  const seed = (() => { try{ return crypto.getRandomValues(new Uint32Array(1))[0]; }catch(e){ return Date.now() >>> 0; } })();
  const boot = {code, host:true, ls, seed, t0:Date.now(), sid:Math.random().toString(36).slice(2, 10), init:{teams}};
  try{ sessionStorage.setItem("sh_ptBoot", JSON.stringify(boot)); sessionStorage.removeItem("sh_ptLog"); }catch(e){ alert("This browser can't start a party (no storage)."); return; }
  const u = new URL(location.href); u.search = ""; u.hash = ""; u.searchParams.set("pt", code); u.searchParams.set("nosplash", "1"); ptRelayQ(u); location.replace(u.href); }
function ptLeavePage(to){ try{ sessionStorage.removeItem("sh_ptBoot"); sessionStorage.removeItem("sh_ptLog"); sessionStorage.removeItem("sh_ptUsed"); sessionStorage.removeItem("sh_ptBets"); }catch(e){}
  location.replace(to || (() => { const u = new URL(location.href); u.search = ""; u.hash = ""; u.searchParams.set("nosplash", "1"); return u.href; })()); }
function ptStop(){ if(!PT.host) return; const rl = PT.rl;   // End party, on the TV
  if(rl){ rl.pub(ptTopic("tv"), null, true); rl.pub(ptTopic("meta"), null, true); rl.pub(ptTopic("ops"), {end:1}); }
  ptT(() => ptLeavePage(), 500); }

/* ---------- the relay ---------- */
function ptConnect(){ if(PT.rl) PT.rl.close(); PT.up = false; ptClr(PT.chk); let mine = false;
  if(PT.host){
    PT.rl = Relay.open({subs:[ptTopic("up"), ptTopic("tv")], will:{topic:ptTopic("tv"), msg:null, retain:true},
      onUp(){ PT.up = true; ptPaint(); PT.chk = ptT(() => { mine = true; ptAnnounce(); if(PT.prev){ ptMoved(PT.prev); PT.prev = null; } ptMeta(true); ptPaint(); }, 900); },
      onDown(){ PT.up = false; ptPaint(); },
      onMsg(topic, m){ if(topic === ptTopic("tv")){ if(m && m.on && m.sid !== PT.sid && !mine){ ptClr(PT.chk);   // another TV has this code
            if(PT.prev){ PT.msg = `"${PT.code}" is already used by another party. Try another word.`; PT.code = PT.prev; } else PT.code = ptNewCode();
            PT.prev = null; ptSaveBoot(); ptConnect(); ptPaint(); } return; }
        if(topic === ptTopic("up")) ptUp(m); } }); }
  else {
    PT.rl = Relay.open({subs:[ptTopic("tv"), ptTopic("ops"), ptTopic("meta"), ptTopic("to/" + PT.me.id)], will:{topic:ptTopic("up"), msg:{t:"bye", id:PT.me.id}},
      onUp(){ PT.up = true; ptHello(); ptResend(); ptPaint(); },
      onDown(){ PT.up = false; ptPaint(); },
      onMsg(topic, m){ if(topic === ptTopic("ops")){ if(m && m.end) return ptEnded(); ptGot([m]); return; }
        if(topic === ptTopic("meta")){ if(m) { PT.meta = m; ptPaint(); } return; }
        if(topic === ptTopic("tv")){ PT.tvOn = !!(m && m.on); ptPaint(); return; }
        if(!m) return;
        if(m.t === "ops") ptGot(m.list || []);
        else if(m.t === "note") ptNote(m.msg);
        else if(m.t === "moved" && /^[A-Z]{3,8}$/.test(m.code || "")){ PT.code = m.code; ptSaveBoot(); ptConnect(); }
        else if(m.t === "end") ptEnded(); } }); } }
const ptAnnounce = () => PT.rl && PT.rl.pub(ptTopic("tv"), {on:1, sid:PT.sid}, true);
const ptSend = (id, m) => PT.rl && PT.rl.pub(ptTopic("to/" + id), m);
const ptHello = () => PT.rl && PT.rl.pub(ptTopic("up"), {t:"hello", id:PT.me.id, name:PT.me.name, seq:PT.seq});
const ptUpSend = m => PT.rl && PT.rl.pub(ptTopic("up"), Object.assign({id:PT.me.id}, m));
function ptSaveBoot(){ try{ const b = JSON.parse(sessionStorage.getItem("sh_ptBoot")); b.code = PT.code; sessionStorage.setItem("sh_ptBoot", JSON.stringify(b)); }catch(e){}
  const u = new URL(location.href); u.searchParams.set("pt", PT.code); history.replaceState(null, "", u); }
/* 10.12 (Osman: "make the code word changeable"): the host types a new code on the party screen; phones in the party follow it. */
function ptRecode(v){ const code = String(v || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 8); PT.msg = "";
  if(code === PT.code) return; if(code.length < 3){ PT.msg = "The code needs 3 to 8 letters."; ptLobby(true); return; }
  PT.prev = PT.code; if(PT.rl){ PT.rl.pub(ptTopic("tv"), null, true); PT.rl.pub(ptTopic("meta"), null, true); } PT.code = code; ptSaveBoot(); ptConnect(); ptPaint(); }
function ptMoved(old){ const rl = PT.rl; if(!rl) return; Object.keys(PT.cl).forEach(id => rl.pub(`sahra/v1/${old}/to/${id}`, {t:"moved", code:PT.code})); }

/* ---------- the TV: phones, numbering the actions ---------- */
function ptUp(m){ if(!m || typeof m !== "object") return; const id = String(m.id || "").replace(/[^\w-]/g, "").slice(0, 40); if(!id) return;
  if(m.t === "bye"){ if(PT.cl[id]) PT.cl[id].gone = true; ptMeta(); return; }
  if(m.t === "leave"){ ptFree(id); delete PT.cl[id]; ptMeta(); return; }
  let c = PT.cl[id];
  if(m.t === "hello"){ const name = String(m.name || "").trim().slice(0, 20) || "Player";
    const fresh = !c || c.gone; if(!c) c = PT.cl[id] = {id}; c.name = name; c.seen = ptNow(); c.gone = false; if(fresh) ptMeta();
    if(+m.seq < PT.log.length) ptSend(id, {t:"ops", list:PT.log.slice(Math.max(0, +m.seq || 0), (+m.seq || 0) + 200)}); return; }
  if(m.t === "boot"){ ptBootFor(id); return; }
  if(!c) return; c.seen = ptNow(); c.gone = false;
  if(m.t === "team") ptTeam(c, m.k);
  else if(m.t === "resend") ptSend(id, {t:"ops", list:PT.log.slice(Math.max(0, (+m.from || 1) - 1), Math.max(0, (+m.from || 1) - 1) + 200)});
  else if(m.t === "op") ptFromPhone(c, m.op); }
/* the copy a joining phone starts from: the saved data the party began with, and every action since */
async function ptBootFor(id){ const b = PTX.boot, data = JSON.stringify({ls:b.ls, seed:b.seed, t0:b.t0, init:b.init, log:PT.log, tnow:PTX.now()});
  let z = {raw:data}; try{ if(typeof CompressionStream !== "undefined"){ const ab = await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
    const u = new Uint8Array(ab); let t = ""; for(let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); z = {gz:btoa(t)}; } }catch(e){}
  ptSend(id, Object.assign({t:"boot", code:PT.code}, z)); }
function ptFromPhone(c, op){ if(!op || typeof op !== "object") return; const k = ptMine(c.id), r = op.r && typeof op.r === "object" ? {id:op.r.id == null ? null : String(op.r.id).slice(0, 60), p:Array.isArray(op.r.p) ? op.r.p.slice(0, 60).map(n => +n | 0) : []} : null;
  if(op.k === "click"){ const el = r && ptFind(r); if(!el) return; const turn = ptTurn();
    if(k != null && turn != null && turn !== k && ptIsReveal(el)){ ptSend(c.id, {t:"note", msg:`Only ${ptTeams()[turn] || "the team on turn"} can reveal the answer.`}); return; }
    ptSeq({k:"click", r}); }
  else if(op.k === "set" && r) ptSeq({k:"set", r, v:String(op.v == null ? "" : op.v).slice(0, 200)});
  else if(op.k === "key" && r) ptSeq({k:"key", r, key:String(op.key || "").slice(0, 20), code:String(op.code || "").slice(0, 20), kc:+op.kc || 0});
  else if(op.k === "wcpriv") ptWcPrivate(+op.team, op.v, c.id);
  else if(op.k === "wcforce") ptWcForce();
  else if(op.k === "fjbet") ptFjBet(+op.team, op.v, c.id);
  else if(op.k === "fjgo") ptFjGo();
  else if(op.k === "jl") ptSeq({k:"jl", v:String(op.v == null ? "" : op.v).slice(0, 80)});
  else if(op.k === "act"){ if(k == null) return; if(ptGame() === PT_GAMES.wc && op.a === "ans"){ ptWcPrivate(k, op.v, c.id); return; }
    if(op.a === "bet"){ ptFjBet(k, op.v, c.id); return; }
    ptSeq({k:"act", team:k, a:String(op.a || "").slice(0, 20), v:op.v == null ? "" : String(op.v).slice(0, 80)}); }
  else if(op.k === "party") ptPartyOp(op); }
function ptPartyOp(op){ if(op.a === "teams" && Array.isArray(op.teams) && op.teams.length >= 2 && op.teams.length <= 6) ptSeq({k:"party", a:"teams", teams:op.teams.map((t, i) => String(t || "").trim().slice(0, 20) || "Team " + (i + 1))});
  else if(op.a === "lobby") ptSeq({k:"party", a:"lobby", on:!!op.on}); }
function ptSeq(op){ const e = {seq:PT.log.length + 1, t:PTX.now(), seed:PTX.rand32(), op}; PT.log.push(e); ptSaveLog();
  if(PT.rl) PT.rl.pub(ptTopic("ops"), e); ptApply(e, false); }
let ptLogT = null;
function ptSaveLog(){ if(ptLogT) return; ptLogT = ptT(() => { ptLogT = null; try{ sessionStorage.setItem("sh_ptLog", JSON.stringify(PT.log)); }catch(e){} }, 400); }
/* 10.22: a TV reloaded within those 0.4 s lost its last actions, and the phones stopped following it. Save what's waiting as the page goes. */
if(PT.on && PT.host) addEventListener("pagehide", () => { if(!ptLogT) return; ptClr(ptLogT); ptLogT = null; try{ if(sessionStorage.getItem("sh_ptBoot")) sessionStorage.setItem("sh_ptLog", JSON.stringify(PT.log)); }catch(e){} });
const ptMine = id => { for(const k in PT.cap) if(PT.cap[k] === id) return +k; return null; };
function ptFree(id){ for(const k in PT.cap) if(PT.cap[k] === id) delete PT.cap[k]; }
function ptTeam(c, k){ if(k == null || k === ""){ ptFree(c.id); ptMeta(); return; } k = +k; if(!(k >= 0 && k < ptTeams().length)) return;
  const by = PT.cap[k]; if(by && by !== c.id && PT.cl[by] && !PT.cl[by].gone) return;   // one captain per team; a phone that left can be replaced
  ptFree(c.id); PT.cap[k] = c.id; ptMeta(); }
const ptLive = () => Object.values(PT.cl).filter(c => !c.gone);
const ptCapOf = k => { if(PT.host){ const c = PT.cl[PT.cap[k]]; return c && !c.gone ? c : null; } const m = PT.meta; return m && m.cap && m.cap[k] ? m.cap[k] : null; };
/* who is in which team, for every device's party screen and team panel (not part of the game, so not numbered) */
let ptMetaLast = "";
function ptMeta(force){ if(!PT.host) return; ptPaint();
  const m = {cap:Object.fromEntries(ptTeams().map((_, k) => [k, ptCapOf(k) ? {id:ptCapOf(k).id, name:ptCapOf(k).name} : null])), others:ptLive().filter(c => ptMine(c.id) == null).map(c => ({id:c.id, name:c.name}))};
  const j = JSON.stringify(m); if(!force && j === ptMetaLast) return; ptMetaLast = j; if(PT.rl && PT.up) PT.rl.pub(ptTopic("meta"), m, true); }

/* ---------- every device: playing the actions ---------- */
function ptGot(list){ list.forEach(e => { if(e && +e.seq > PT.seq) PT.buf.set(+e.seq, e); });
  while(PT.buf.has(PT.seq + 1)){ const e = PT.buf.get(PT.seq + 1); PT.buf.delete(PT.seq + 1); ptApply(e, !PTX.live); }
  if(PT.buf.size) ptResend(); }
let ptResT = 0;
function ptResend(){ if(PT.host || !PT.rl) return; const now = ptNow(); if(now - ptResT < 800) return; ptResT = now; ptUpSend({t:"resend", from:PT.seq + 1}); }
function ptApply(e, replay){ if(+e.seq !== PT.seq + 1) return false; PT.seq = +e.seq;
  if(replay) PTX.runTo(+e.t);
  PTX.seed(e.seed); PT.applying = true;
  const held = (e.op || {}).k === "set" ? [] : ptHold();
  try{ ptRun(e.op || {}); }catch(err){ console.warn("party action", err); } finally{ PT.applying = false; ptUnhold(held); }
  const g = ptGame(); if(g !== PT.gPrev){ PT.gPrev = g; if(g && g.adopt) try{ PT.applying = true; g.adopt(PT.teams); }catch(err){} finally{ PT.applying = false; } }   // a game opened: it takes the party's teams
  if(PT.host && typeof WC !== "undefined" && WC.st && WC.st.stage === "ask"){ const h = ptWcHeld(); for(const k in h) if(!WC.st.in[k]) delete h[k]; }
  if(!replay) ptPaint(); return true; }
/* 10.21: words being typed on this device that the others don't have yet. A box keeps its shared text while an action runs, so every device
   plays the action with the same words; what was typed here goes back in the box after. (Before, a box that was only focused, like Top Ten
   Clash's on the TV, dropped what another device typed, and the scores went different ways.) */
const ptDirty = new Map();
function ptHold(){ const h = []; ptDirty.forEach((agreed, el) => { if(!el.isConnected){ ptDirty.delete(el); return; }
    h.push({el, id:el.id, typed:el.value, agreed, focus:el === document.activeElement}); el.value = agreed; }); return h; }
function ptUnhold(h){ h.forEach(x => { let el = x.el;
    if(!el.isConnected){ ptDirty.delete(el); el = x.id ? document.getElementById(x.id) : null; if(!el || !ptTyping(el) || el.value !== x.agreed) return;   // the screen was drawn again
      ptDirty.set(el, x.agreed); ptSets.set(el, PTX.nativeTimeout(() => ptFlush(el), 250)); if(x.focus) el.focus({preventScroll:true}); }
    if(el.value === x.agreed) el.value = x.typed; else ptDirty.delete(el); }); }
function ptRun(op){ const el = op.r ? ptFind(op.r) : null;
  switch(op.k){
    case "click": if(!el) return ptLost(op); if(typeof el.click === "function") el.click(); else el.dispatchEvent(new MouseEvent("click", {bubbles:true, cancelable:true})); return;
    case "set": { if(!el) return ptLost(op); const mine = ptDirty.has(el), cur = el.value;
      if(el.type === "checkbox" || el.type === "radio") el.checked = op.v === "1"; else el.value = op.v;
      el.dispatchEvent(new Event("input", {bubbles:true})); el.dispatchEvent(new Event("change", {bubbles:true}));
      if(mine){ if(cur !== op.v && el.value === op.v){ ptDirty.set(el, op.v); el.value = cur; } else ptDirty.delete(el); }   // still typing here: keep what's newer
      return; }
    case "key": { const t = el || document.body, ev = new KeyboardEvent("keydown", {key:op.key, code:op.code, keyCode:op.kc, which:op.kc, bubbles:true, cancelable:true});
      Object.defineProperty(ev, "keyCode", {get:() => op.kc}); const ok = t.dispatchEvent(ev);
      if(ok && op.key === "Enter" && t.form && t.matches("input")) try{ t.form.requestSubmit(); }catch(e){}
      return; }
    case "act": { const g = ptGame(); if(g && g.act && op.team < g.teams().length) g.act(op.team, String(op.a || ""), op.v == null ? "" : String(op.v)); return; }
    case "party": if(op.a === "teams"){ PT.teams = op.teams.slice(); if(PT.host) store.set("sh_ptTeams", PT.teams); } else if(op.a === "lobby"){ PT.lobby = !!op.on; } ptLobbyShow(); return;
    case "speech": PTX.speechEnd(op.n); return;
    case "jl": jlLock(op.v); return;
    case "fj": if(!fbOn()) return; if(op.a === "in") fbIn(+op.team); else if(op.a === "sure") fbSure(); else if(op.a === "all") fbOpen(op.g || {}); return;
    case "wc": if(op.a === "hide") wcLockHidden(+op.team); else if(op.a === "all") wcSetGuesses(op.g || {}); return; } }

/* Who Is Closest? (10.17): a guess goes only to the TV, which keeps it. The other devices just hear that the team is in. When every team is in
   (or someone presses "Go without" twice) one action carries all the guesses, so the reveal happens together everywhere. */
const PT_WC = {r:-1, q:-1, g:{}};
function ptWcHeld(){ const s = WC.st; if(s && (PT_WC.r !== s.r || PT_WC.q !== s.q)){ PT_WC.r = s.r; PT_WC.q = s.q; PT_WC.g = {}; } return PT_WC.g; }
function ptWcPrivate(k, v, from){ if(!PT.host) return; const s = WC.st; if(WC.phase !== "play" || !s || s.stage !== "ask" || !(k >= 0 && k < s.in.length)) return;
  v = String(v == null ? "" : v).trim().slice(0, 60);
  if(numRead(v, wcQ()[3]) == null){ const err = "Type a number above zero, like 1200 or 2.5 million."; if(from) ptSend(from, {t:"note", msg:err}); else { WC.err = err; wcRender(); } return; }
  ptWcHeld()[k] = v; ptSeq({k:"wc", a:"hide", team:k});
  if(WC.st.stage === "ask" && WC.st.in.every(Boolean)) ptSeq({k:"wc", a:"all", g:Object.assign({}, ptWcHeld())}); }
function ptWcForce(){ if(!PT.host) return; const s = WC.st; if(WC.phase !== "play" || !s || s.stage !== "ask") return; const g = ptWcHeld();
  if(Object.keys(g).length) ptSeq({k:"wc", a:"all", g:Object.assign({}, g)}); else ptSeq({k:"click", r:ptPath($('#wco [data-wca="force"]'))}); }
/* 10.22: Trivia Night's Final Question bets (finalbets.js) are kept the same way: only the TV knows them until the clue opens. They're saved in the
   TV's tab too, so a reload doesn't lose them. */
function ptFjHeld(){ const id = FJ.st.id; if(!PT.fj || PT.fj.id !== id){ let h = null; try{ h = JSON.parse(sessionStorage.getItem("sh_ptBets")); }catch(e){} PT.fj = h && h.id === id ? h : {id, g:{}}; } return PT.fj.g; }
const ptFjSave = () => { try{ sessionStorage.setItem("sh_ptBets", JSON.stringify(PT.fj)); }catch(e){} };
function ptFjBet(k, v, from){ if(!PT.host || !fbOn()) return; const f = fbState(); if(!f.elig.includes(k) || f.in[k]) return; const n = fbRead(k, v);
  if(n == null){ if(from) ptSend(from, {t:"note", msg:fbAsk(k)}); return; }
  ptFjHeld()[k] = n; ptFjSave(); ptSeq({k:"fj", a:"in", team:k}); }
function ptFjGo(){ if(!PT.host || !fbOn()) return; const f = fbState(), left = fbLeft(); if(left.length === f.elig.length) return;
  if(!left.length || f.sure) ptSeq({k:"fj", a:"all", g:Object.assign({}, ptFjHeld())}); else ptSeq({k:"fj", a:"sure"}); }
function ptFjDrop(k){ if(PT.on && PT.host && PTX.live){ delete ptFjHeld()[k]; ptFjSave(); } }   // the team is changing its bet (not when a reloaded TV plays the party again)
function ptLost(op){ PT.lost++; console.warn("party: couldn't find", JSON.stringify(op.r)); if(!PT.host && PT.lost >= 3) ptResync(); }
function ptResync(){ if(PT.host) return; ptLeavePage(ptJoinUrl(PT.code)); }   // play everything again from the TV's copy
function ptEnded(){ if(PT.host) return; ptLeavePage((() => { const u = new URL(ptJoinUrl(null)); u.searchParams.set("ended", "1"); return u.href; })()); }

/* where an element is, the same on every device: its nearest ancestor with an id, then the child positions below it. The party's own
   things (this screen, the chip, the guides, the opening animation) don't count, since each device has its own. */
const ptLocal = el => !!el.id && /^(pt|tour|tip$|splash)/i.test(el.id);
function ptPath(el){ const p = [];
  while(el && el !== document.body && el !== document.documentElement){ if(el.id && !ptLocal(el) && document.getElementById(el.id) === el) return {id:el.id, p:p.reverse()};
    const par = el.parentElement; if(!par) break; let i = 0; for(let s = par.firstElementChild; s && s !== el; s = s.nextElementSibling) if(!ptLocal(s)) i++; p.push(i); el = par; }
  return {id:null, p:p.reverse()}; }
function ptFind(r){ let el = r.id ? document.getElementById(r.id) : document.body; if(!el) return null;
  for(const i of r.p){ let k = -1, c = el.firstElementChild; for(; c; c = c.nextElementSibling){ if(ptLocal(c)) continue; if(++k === i) break; } if(!c) return null; el = c; }
  return el; }

/* taps and typing on this device become actions instead of acting here (the TV plays its own at once; a phone's come back numbered) */
const ptMineUI = el => !!(el.closest && el.closest("#splash,#tour,#tourHelp,#tip,#ptLobby,#ptChip,#ptBar,#ptSheet,#ptPick,#ptNote"));
const ptTyping = el => !!el && ((el.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset|range|color|file)$/i.test(el.type)) || el.tagName === "TEXTAREA");
function ptDo(op){ if(PT.host){ if(op.k === "party") ptPartyOp(op); else if(op.k === "wcpriv") ptWcPrivate(+op.team, op.v, null); else if(op.k === "wcforce") ptWcForce(); else if(op.k === "fjbet") ptFjBet(+op.team, op.v, null); else if(op.k === "fjgo") ptFjGo(); else ptSeq(op); } else ptUpSend({t:"op", op}); }
const ptSets = new Map();
function ptFlush(el){ const t = ptSets.get(el); if(!t) return; ptClr(t); ptSets.delete(el); if(!el.isConnected) return; ptDo({k:"set", r:ptPath(el), v:el.value}); }
if(PT.on){
  addEventListener("click", e => { if(PT.applying || !e.isTrusted) return; const el = e.target.nodeType === 1 ? e.target : e.target.parentElement; if(!el || ptMineUI(el)) return;
    if(ptTyping(el) || el.tagName === "SELECT" || el.tagName === "OPTION") return;   // focusing a box stays here
    const wa = el.closest("#wco [data-wca]");
    if(el.closest("#clue [data-jlock]")){ e.preventDefault(); e.stopImmediatePropagation(); const i = $("#jlIn"); ptDo({k:"jl", v:i ? i.value : ""}); return; }
    const fb = el.closest("#clue [data-fb]");   // secret bets: Show and Lock in are for this screen, the number goes only to the TV
    if(fb && fb.dataset.fb !== "change"){ e.preventDefault(); e.stopImmediatePropagation(); if(!fb.disabled && !fbLocal(fb)) ptDo({k:"fjgo"}); return; }
    if(wa && wa.dataset.wca === "peek") return;   // Show it / Hide it is only for this screen
    if(wa && wa.dataset.wca === "lock"){ e.preventDefault(); e.stopImmediatePropagation(); const i = $("#wcIn"); ptDo({k:"wcpriv", team:WC.open, v:i ? i.value : ""}); return; }
    if(wa && wa.dataset.wca === "force" && WC.st && WC.st.sure){ e.preventDefault(); e.stopImmediatePropagation(); ptDo({k:"wcforce"}); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    const b = el.closest("button,[role=button],a,.tile,label") || el; b.classList.add("pt-tap"); ptT(() => b.classList.remove("pt-tap"), 300);
    if(navigator.vibrate && !PT.host) try{ navigator.vibrate(15); }catch(_){}
    ptDo({k:"click", r:ptPath(el)}); }, true);
  const ptPriv = el => !!(el && el.matches && el.matches("[data-priv]"));   // a secret guess being typed stays on this device
  addEventListener("beforeinput", e => { const el = e.target; if(PT.applying || !e.isTrusted || ptMineUI(el) || ptPriv(el) || !ptTyping(el) || ptDirty.has(el)) return; ptDirty.set(el, el.value); }, true);
  addEventListener("input", e => { if(PT.applying || !e.isTrusted || ptMineUI(e.target) || ptPriv(e.target)) return; const el = e.target; e.stopImmediatePropagation();
    if(!ptTyping(el)){ ptDo({k:"set", r:ptPath(el), v:el.type === "checkbox" || el.type === "radio" ? (el.checked ? "1" : "0") : el.value}); return; }
    ptClr(ptSets.get(el)); ptSets.set(el, PTX.nativeTimeout(() => ptFlush(el), 250)); }, true);
  addEventListener("change", e => { if(PT.applying || !e.isTrusted || ptMineUI(e.target) || ptPriv(e.target)) return; const el = e.target; e.stopImmediatePropagation();
    if(ptTyping(el)) ptFlush(el); else ptDo({k:"set", r:ptPath(el), v:el.type === "checkbox" || el.type === "radio" ? (el.checked ? "1" : "0") : el.value}); }, true);
  addEventListener("keydown", e => { if(PT.applying || !e.isTrusted || ptMineUI(e.target)) return; const el = e.target;
    if(ptPriv(el)){ if(e.key === "Enter" && el.id === "jlIn"){ e.preventDefault(); e.stopImmediatePropagation(); ptDo({k:"jl", v:el.value}); return; }
      if(e.key === "Enter" && el.id === "wcIn"){ e.preventDefault(); e.stopImmediatePropagation(); ptDo({k:"wcpriv", team:WC.open, v:el.value}); }
      if(e.key === "Enter" && el.dataset.fbv != null){ e.preventDefault(); e.stopImmediatePropagation(); fbTry(+el.dataset.fbv); } return; }
    if(/^(Tab|Shift|Control|Alt|Meta|CapsLock|Arrow\w+|PageUp|PageDown|Home|End)$/.test(e.key)) return;   // moving around stays here
    if(ptTyping(el)){ if(e.key !== "Enter" && e.key !== "Escape") return; e.preventDefault(); e.stopImmediatePropagation(); ptFlush(el); }
    else { if((e.key === "Enter" || e.key === " ") && el.matches && el.matches("button,a,[role=button],summary,label")) return;   // turns into a click
      e.preventDefault(); e.stopImmediatePropagation(); }
    ptDo({k:"key", r:ptPath(el === document.body ? document.body : el), key:e.key, code:e.code, kc:e.keyCode}); }, true);
  addEventListener("submit", e => { if(PT.applying || !e.isTrusted || ptMineUI(e.target)) return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  if(PT.host) PTX.onSpeechEnd = n => ptSeq({k:"speech", n});
}

/* whose turn it is right now, for the Reveal answer rule; null when the game has no turns */
function ptTurn(){ try{ const g = ptGame();
  if(g === PT_GAMES.jn) return S.cur && !S.cur.preview ? S.turn || 0 : null;
  if(g === PT_GAMES.tc) return TC.st ? TC.st.turn : null;
  if(S.mode === "hotseat" && HS.st) return hsSeat();
  }catch(e){} return null; }
const ptIsReveal = el => !!el.closest('[data-act="reveal"]') || /^\s*(reveal|show)( the)? answer/i.test(el.closest("button,[role=button]") ? el.closest("button,[role=button]").innerText : "");
/* ---------- the games ---------- */
const PT_GAMES = {};
function ptGame(){ const vis = s => { const e = $(s); return e && !e.hidden; };
  if(S.mode === "clash" && vis("#tco")) return PT_GAMES.tc;
  if(S.mode === "closest" && vis("#wco")) return PT_GAMES.wc;
  if(S.mode === "crowd" && vis("#cro")) return PT_GAMES.cr;
  if(!S.mode && (vis("#game") || vis("#setup"))) return PT_GAMES.jn;
  if(S.mode === "bidding") return PT_GAMES.bid;
  if(S.mode === "hotseat") return PT_GAMES.hot;
  return null; }
const ptTeams = () => { const g = ptGame(); return g ? g.teams() : PT.teams; };
const ptScores = (names, sc, k) => ({b:"score", items:names.map((n, i) => [n, sc[i], i === k, PT_COLORS[i % 6]])});
/* Hot Seat and Bidding Wars have no team panel: every phone plays them on the game's own screen. 10.21: they take the party's team names too */
const ptOwn = (name, st, cfg, setup, draw) => ({name, teams:() => (st() ? st().teams : cfg().teams).map(t => t.name || t), view:() => ({h:"", blocks:[]}),
  adopt(names){ if($(setup).hidden) return; cfg().teams = names.slice(0, 6); draw(); }});
PT_GAMES.hot = ptOwn("Hot Seat", () => $("#hsSetup").hidden ? HS.st : null, () => HS.cfg, "#hsSetup", () => { hsSave(); renderHsSetup(); });
PT_GAMES.bid = ptOwn("Bidding Wars", () => $("#bidSetup").hidden ? BW.st : null, () => BW.cfg, "#bidSetup", () => { bwSave(); renderBidSetup(); });

/* Top Ten Clash: the team on turn types an answer or skips */
const ptTwo = (names, def) => [0, 1].map(i => names[i] || def[i]);
PT_GAMES.tc = {name:"Top Ten Clash", teams:() => TC.cfg.teams.map((n, i) => String(n).trim() || ["Red", "Blue"][i]),
  adopt(names){ if(TC.phase !== "setup") return; TC.cfg.teams = ptTwo(names, ["Red", "Blue"]); tcSave(); tcRender(); },
  view(k){ const s = TC.st, names = this.teams();
    if(TC.phase === "setup" || !s) return {h:"Top Ten Clash", sub:"Captain of " + names[k], tone:k, blocks:[{b:"big", t:"Get ready. The host starts the game on the TV."}]};
    if(TC.phase === "over"){ const w = s.scores[0] === s.scores[1] ? -1 : s.scores[0] > s.scores[1] ? 0 : 1;
      return {h:w < 0 ? "It's a tie!" : w === k ? "You win!" : names[w] + " win", tone:k, blocks:[ptScores(names, s.scores, k)]}; }
    const L = s.lists[s.li], found = L.any ? s.order.map((x, i) => [i + 1, x.a, x.o]) : s.t.items.map((it, i) => s.t.found[i] ? [i + 1, it.a, s.own[i]] : null).filter(Boolean), bl = [];
    if(TC.msg) bl.push({b:"msg", t:TC.msg.t, k:TC.msg.k});
    if(s.done) bl.push({b:"big", t:"List over. Look at the TV."});
    else if(tcOut(k)) bl.push({b:"big", t:"You're out of strikes for this list. Wait for the next one."});
    else if(s.turn === k) bl.push({b:"big", t:"Your turn! Name one answer.", hot:true}, {b:"in", a:"ans", ph:"Your answer", go:"Send"}, {b:"btns", items:[["skip", "Skip", "ghost"], ["swap", "Swap list", "ghost"]]});
    else bl.push({b:"big", t:names[s.turn] + " are answering."});
    bl.push({b:"strikes", n:s.strikes[k], of:TC.cfg.strikes}, {b:"list", items:found.map(([n, a, o]) => [n, a, o >= 0 ? PT_COLORS[o] : null])}, ptScores(names, s.scores, k));
    return {h:L.t, sub:`List ${s.li + 1} of ${s.lists.length}`, tone:k, blocks:bl}; },
  act(k, a, v){ const s = TC.st; if(TC.phase !== "play" || !s || s.done || s.turn !== k) return;
    if(a === "ans" && v.trim()) tcGuess(v); else if(a === "skip") tcSkip(); else if(a === "swap" && typeof tcSwap === "function") tcSwap(); }};

/* 10.17: Who Is Closest?: every team guesses on its own phone at the same time. A phone only ever hears its own team's guess until the reveal */
PT_GAMES.wc = {name:"Who Is Closest?", teams:() => wcNames(),
  adopt(names){ if(WC.phase !== "setup") return; WC.cfg.teams = names.slice(0, 6); wcSave(); wcRender(); },
  view(k){ const s = WC.st, names = this.teams(), bl = [];
    if(WC.phase === "setup" || !s) return {h:this.name, sub:"Captain of " + names[k], tone:k, blocks:[{b:"big", t:"Get ready. Anyone can press Start."}]};
    if(WC.phase === "over") return {h:"Final scores", tone:k, blocks:[]};
    const q = wcQ(), u = q[3];
    if(s.stage === "ask" && !s.in[k]) bl.push({b:"big", t:"Your guess" + (u ? ` in ${u}` : "") + "?", hot:true}, {b:"in", a:"ans", ph:"A number", num:true, big:u || " ", go:"Lock in"});
    else if(s.stage === "ask") bl.push({b:"msg", t:`Locked in${s.g[k] != null ? `: ${wcUnit(s.g[k], u)}` : ""}. Waiting for ${names.filter((_, i) => !s.in[i]).join(", ")}.`, k:"ok"}, {b:"btns", items:[["change", "Change my guess", "ghost"]]});
    else if(s.stage === "show"){ const h = s.hist[s.hist.length - 1], m = h.mult[k], win = h.win.includes(k);
      bl.push({b:"msg", t:m == null ? `No guess, so this round counts as ${WC_CAP}×.` : `${wcX(m)} ${m === 1 ? "Spot on!" : h.g[k] < q[2] ? "too low." : "too high."}${win ? h.win.length > 1 ? " You tie for closest!" : " You're closest!" : ""}`, k:win ? "ok" : ""},
        {b:"btns", items:[["next", s.r + 1 >= s.n ? "Final scores" : "Next question", "go"]]}); }
    return {h:q[1], sub:`Question ${s.r + 1} of ${s.n}`, tone:k, blocks:bl}; },
  act(k, a, v){ const s = WC.st; if(WC.phase !== "play" || !s) return;
    if(a === "ans") return;   // 10.18: a guess goes privately to the TV (ptWcPrivate)
    if(a === "change") wcChange(k); else if(a === "next") wcNext(); },
  paint(){ if(WC.phase !== "play") return; const sig = wcNames().map((_, k) => ptOnCap(k)).join("|"); if(sig !== WC.sig){ WC.sig = sig; if(WC.st.stage === "ask") wcRender(); } }};

/* The Crowd Says: buzz in the face-off, answer, play or pass, steal */
PT_GAMES.cr = {name:"The Crowd Says", teams:() => CR.cfg.teams.map((n, i) => String(n).trim() || "Team " + (i + 1)),
  adopt(names){ if(CR.phase !== "setup") return; CR.cfg.teams = ptTwo(names, ["Team 1", "Team 2"]); crSave(); crRender(); },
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
const PT_FREE = new Set(["act", "impostor", "password", "order"]);   // played out loud or by dragging on the TV, so no typed answer
PT_GAMES.jn = {name:"Trivia Night", teams:() => S.teams.map((t, i) => String(t.name || "").trim() || "Team " + (i + 1)),
  adopt(names){ if($("#setup").hidden || S.ffa) return; S.teams = names.map((n, i) => Object.assign(S.teams[i] || {score:0}, {name:n})); renderTeamInputs(); },
  view(k){ const names = this.teams(), sc = S.teams.map(t => t.score || 0), c = S.cur;
    if($("#game").hidden) return {h:"Trivia Night", sub:"Captain of " + names[k], tone:k, blocks:[{b:"big", t:"Get ready. The host starts the game on the TV."}]};
    if(FJ.st && !c){ const f = FJ.st, bl = [];   // 10.22: the Final Question
      if(!f.elig.includes(k)) bl.push({b:"big", t:"You need points to bet, so you sit this one out."});
      else if(f.stage === "bets" && !fbState().in[k]) bl.push({b:"big", t:`Your secret bet? From 0 to ${sc[k].toLocaleString("en-US")}.`, hot:true}, {b:"in", a:"bet", ph:"Your bet", num:true, go:"Lock in"});
      else if(f.stage === "bets") bl.push({b:"msg", t:"Your bet is in, and hidden." + (fbLeft().length ? ` Waiting for ${fbLeft().map(i => names[i]).join(", ")}.` : ""), k:"ok"}, {b:"btns", items:[["unbet", "Change my bet", "ghost"]]});
      else if(f.stage === "clue") bl.push({b:"big", t:"Write your answer down.", hot:true});
      bl.push(ptScores(names, sc, k)); return {h:"Final Question", sub:(catById(f.cat) || {}).name || "", tone:k, blocks:bl}; }
    if(c && !c.preview){ const p = clueParts(), cat = catById(c.cat), mine = c.lockAns != null && c.lockBy === k ? c.lockAns : c.ptAns && c.ptAns[k], bl = [];
      if(c.wagerStage) bl.push({b:"big", t:"Bets are being placed on the TV."});
      else if(!c.revealed && (S.turn || 0) !== k) bl.push({b:"q", t:p.q || ""}, {b:"big", t:names[S.turn || 0] + " are answering."});
      else if(!c.revealed && PT_FREE.has(c.type)) bl.push({b:"q", t:p.q || ""}, {b:"big", t:"This one is played on the TV. Reveal when you're done.", hot:true}, {b:"btns", items:[["reveal", "Reveal answer", "go"]]});
      else if(!c.revealed && jlOn(c) && c.lockAns != null) bl.push({b:"msg", t:`Locked in: "${c.lockAns}". It shows when the answer is revealed.`, k:"ok"}, {b:"btns", items:[["unlock", "Change", "ghost"], ["reveal", "Reveal answer", "go"]]});
      else if(!c.revealed && jlOn(c)) bl.push({b:"big", t:"Your turn! Lock in an answer, or just reveal.", hot:true},
        {b:"in", a:"ans", ph:"Your answer", go:"Lock in"}, {b:"btns", items:[["reveal", "Reveal answer", "ghost"]]});
      else if(!c.revealed) bl.push({b:"big", t:"Your turn to answer!", hot:true}, {b:"btns", items:[["reveal", "Reveal answer", "go"]]});
      else { const ok = mine != null && ptJnOk(c, p, mine), mineTurn = (S.turn || 0) === k;
        if(mine != null) bl.push({b:"big", t:ok ? `Correct! +${awardPts(c, k, 1)}` : "Not quite.", hot:ok}, {b:"msg", t:`You said "${mine}"`, k:ok ? "ok" : "bad"});
        bl.push({b:"q", t:"Answer: " + String(p.a).split("\n")[0]});
        if(mineTurn) bl.push({b:"btns", items:[["next", "Next clue", "go"]]}); else bl.push({b:"big", t:"Waiting for " + names[S.turn || 0] + " to go on."}); }
      bl.push(ptScores(names, sc, k));
      return {h:`${cat ? cat.name : ""} · ${c.lvl}`, sub:S.turn === k ? "Your pick" : names[S.turn || 0] + "'s pick", tone:k, blocks:bl}; }
    if(S.ended || !$("#winBox").hidden) return {h:"Game over", tone:k, blocks:[ptScores(names, sc, k)]};
    if((S.turn || 0) !== k) return {h:"Trivia Night", sub:names[S.turn || 0] + " are picking", tone:k, blocks:[{b:"big", t:names[S.turn || 0] + " are picking a clue."}, ptScores(names, sc, k)]};
    const items = []; LV.forEach(l => S.cats.forEach(id => items.push({a:"pick", v:`${id}|${l}`, t:String(l), off:!!S.done[`${id}-${l}`]})));
    return {h:"Your pick!", sub:"Choose a clue", tone:k, blocks:[{b:"grid", heads:S.cats.map(id => (catById(id) || {}).name || id), items}, ptScores(names, sc, k)]}; },
  act(k, a, v){ const c = S.cur;
    if(a === "unbet"){ if(fbOn() && fbState().in[k]) fbChange(k); return; }
    if(a === "pick"){ if(c || $("#game").hidden || S.ended || (S.turn || 0) !== k) return; const [id, l] = v.split("|");
      if(!S.cats.includes(id) || !LV.includes(+l) || S.done[`${id}-${l}`]) return; openClue(id, +l); return; }
    /* 10.11 (Osman: "when it's not the team's turn I should not have the option to answer" and "two buttons, one lock it in and one reveal
       answer"): only the team whose turn it is answers. Lock in shows the answer is in on the TV; Reveal answer opens the answer on the TV. */
    /* 10.14 (Osman, after playing on a TV: locking in "did not automatically check whether it was correct or not, or even reveal the written
       answer"): Lock in now reveals the answer on the TV, checks it (ptJnOk) and gives the team the points if it's right (the clue's own +
       button, so the host can still change it). Next clue on the phone closes the tile like Close tile on the TV. */
    const turn = c && !c.preview && !c.wagerStage && (S.turn || 0) === k;
    /* 10.20 (Osman: lock in, then reveal shows it and marks it, and it's optional): Lock in only saves the answer (lockin.js) */
    if(a === "ans" && turn && !c.revealed && v.trim()) jlLock(v);
    else if(a === "unlock" && turn && !c.revealed && c.lockAns != null){ c.lockAns = null; c.lockBy = null; renderClue(); }
    else if(a === "reveal" && turn && !c.revealed){ const rb = $('#clue [data-act="reveal"]'); if(rb) rb.click(); }
    else if(a === "next" && turn && c.revealed){ const d = $('#clue [data-act="done"]'); if(d) d.click(); } },
  paint(){ const el = $("#ptAns"); if(el) el.remove(); }};   // 10.20: the locked-in answer is on the card itself (lockin.js)
function ptJnOk(c, p, v){ if(p.num != null){ const g = parseFloat(String(v).replace(/[^\d.]/g, "")); if(!isFinite(g)) return false;
    return c.type === "within" ? g >= p.lo && g <= p.hi : Math.abs(g - p.num) <= Math.max(1, p.num * 0.1); }
  try{ return ptAnsOk(v, p.a, c.cat); }catch(e){ return false; } }
/* 10.21: checking a locked-in answer against the clue's. On top of the game's own loose spelling (ansMatch):
   - A/B/C clues: the letter alone is enough ("A" used to be dropped as the word "a" and marked wrong), and so is the option's own text.
   - Numbers must be the same number (72442 isn't 62442, World War I isn't World War II), and "4", "four" and "IV" are the same.
   - What's in brackets counts too, as another name ("Musa (Moses)") or as part of the answer ("Baby (Justin Bieber)").
   - Song clues need the song and Map Pin needs the city: the singer or the country alone isn't enough (the host can still give half).
   - A near miss that is itself another answer in the category (Ireland for Iceland, David Villa for David Silva) is wrong, not a typo. */
const PT_MAIN = new Set(["song", "ntune", "pin"]), PT_NOBR = new Set(["song", "ntune", "songt", "lang", "trans"]), PT_OTHER = {};
function ptOthersIn(cat){ return PT_OTHER[cat] || (PT_OTHER[cat] = (() => { const s = new Set(); try{ LV.forEach(l => (pool(cat, l) || []).forEach(e => { const a = Array.isArray(e) ? typeof e[1] === "string" && catById(cat).type === "text" ? e[1] : e[0] : F[e] ? F[e][0] : e;
  if(typeof a === "string") s.add(ptWords(ptNumFix(a.split("\n")[0]).replace(/\([^)]*\)/g, " "))); })); }catch(e){} s.delete(""); return s; })()); }
const PT_NUMW = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"];
const PT_ROM = {i:1, ii:2, iii:3, iv:4, v:5, vi:6, vii:7, viii:8, ix:9, x:10, xi:11, xii:12, xiii:13, xiv:14, xv:15, xvi:16};
const ptNumFix = s => String(s).replace(/['’]s(?![a-z])/gi, "").replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/(\d)[,.\u00a0 ](?=\d{3}(?!\d))/g, "$1");
const ptWords = s => { const w = ansNorm(s).split(" "); return w.map((t, i) => PT_NUMW.includes(t) ? String(PT_NUMW.indexOf(t)) : i && PT_ROM[t] ? String(PT_ROM[t]) : t).join(" "); };
const ptDigits = s => (s.match(/\d+/g) || []).join("");
function ptAnsOk(v, a, cat){ const typed = ptNumFix(v).trim(), full = ptNumFix(String(a).split("\n")[0]).trim(), abc = full.match(/^([A-D])\)\s*(.+)$/i);
  let cands = [full]; if(PT_MAIN.has(cat) && !abc && (cat === "pin" || !/\)$/.test(full))){ const k = full.replace(/\([^)]*\)/g, m => "_".repeat(m.length)).lastIndexOf(","); if(k > 0) cands = [full.slice(0, k)]; }
  if(abc){ const l = typed.match(/^(?:option |answer )?\(?([a-d])(?:\)?[.:]?$|[).:]\s*\S)/i); if(l) return l[1].toLowerCase() === abc[1].toLowerCase(); cands = [abc[2], abc[2].split(":")[0]]; }
  const out = new Set(), whole = [full, ...cands].map(c => ptWords(c.replace(/[()]/g, " ")));   // whole: the answer with its brackets, typed out in full
  cands.forEach(c => { ansVariants(c).forEach(x => out.add(x));
    if(!abc && (!PT_NOBR.has(cat) || /[\u0600-\u06ff]/.test(c))) (c.match(/\(([^)]*)\)/g) || []).forEach(b => { if(b.split(" ").length <= 4) ansVariants(b.slice(1, -1)).forEach(x => out.add(x)); }); });
  const g = ptWords(typed); if(!g) return !!typed && typed === full.replace(/\([^)]*\)/g, "").trim();
  const ws = [...out].filter(Boolean).map(ptWords); if(ws.includes(g) || whole.includes(g)) return true;
  const other = !abc && ptOthersIn(cat).has(g), has = (x, y) => ` ${x} `.includes(` ${y} `), same = w => !!w && ptDigits(g) === ptDigits(w);
  return !other && whole.some(w => same(w) && lev(g, w) <= (w.length > 8 ? 2 : 0)) || ws.some(w => same(w) && ansMatch(g, w) && (!other || has(g, w) || has(w, g))); }



/* ---------- what each device shows for the party ---------- */
function ptPaint(){ if(!PT.on){ ptHome(); return; } ptLobbyShow(); if(PT.host) ptChip(); else { ptBar(); ptSheet(); } }
function ptHome(){ const b = $("#partyBtn"); if(b && b.textContent !== "Create party") b.textContent = "Create party"; }
/* the TV's chip: party code and how many teams have a phone; it opens the party screen (on every device) */
function ptChip(){ let ch = $("#ptChip");
  if(!ch){ ch = document.createElement("button"); ch.id = "ptChip"; ch.className = "ptchip"; ch.onclick = () => ptDo({k:"party", a:"lobby", on:true}); document.body.appendChild(ch); }
  const sv = $("#storeView"); ch.hidden = PT.lobby || !!(sv && !sv.hidden);
  const n = ptTeams().filter((_, k) => ptCapOf(k)).length;
  const html = `<i class="dot${PT.up ? " on" : ""}"></i>Party <b>${PT.code}</b> · ${n}/${ptTeams().length} teams`;
  if(ch.dataset.h !== html){ ch.innerHTML = html; ch.dataset.h = html; }
  if(!ch.hidden) ptPlace(ch); }
function ptPlace(ch){ const r = ch.getBoundingClientRect(), xs = [r.left + 4, r.left + r.width / 2, r.right - 4];
  const busy = y => xs.some(x => { const under = document.elementsFromPoint(x, y).find(e => e !== ch && !ch.contains(e));
    return under && !!under.closest("button,a,input,select,textarea,[role=button],.tile"); });
  for(let off = 14; off < innerHeight / 2; off += 6){ const top = innerHeight - off - r.height;
    if(!busy(top + 2) && !busy(top + r.height / 2) && !busy(top + r.height - 2)){ if(ch.style.bottom !== off + "px") ch.style.bottom = off + "px"; return; } } }
/* a phone's bar at the bottom: party, name and team, Team (pick or change) and Leave */
const ptMyTeam = () => { if(PT.host || !PT.meta || !PT.meta.cap) return null; for(const k in PT.meta.cap){ const c = PT.meta.cap[k]; if(c && c.id === PT.me.id) return +k; } return null; };
function ptBar(){ let b = $("#ptBar");
  if(!b){ b = document.createElement("div"); b.id = "ptBar"; b.className = "ptbarph"; document.body.appendChild(b); ptScroller();
    b.addEventListener("click", e => { const a = e.target.closest("[data-pb]"); if(!a) return;
      if(a.dataset.pb === "team"){ PT.picking = !PT.picking; ptPick(); }
      else if(a.dataset.pb === "leave"){ ptUpSend({t:"leave"}); ptT(() => ptLeavePage(ptJoinUrl(null)), 300); } }); }
  const k = ptMyTeam(), tn = k != null ? ptTeams()[k] : null;
  const html = `<i class="dot${PT.up && PT.tvOn !== false ? " on" : ""}"></i><span>Party <b>${esc(PT.code)}</b> · ${esc(PT.me.name)}${tn ? ` · <b style="color:${PT_COLORS[k % 6]}">${esc(tn)}</b>` : ""}</span>
    <button data-pb="team">${k != null ? "Team" : "Pick team"}</button><button data-pb="leave">Leave</button>`;
  if(b.dataset.h !== html){ b.innerHTML = html; b.dataset.h = html; }
  document.documentElement.style.setProperty("--ptbar", b.offsetHeight + "px"); ptPick(); }
/* on a phone the page scrolls inside the body (see the Party CSS), so the game's "back to the top" moves go there */
function ptScroller(){ document.documentElement.classList.add("ptphone"); document.body.classList.add("ptphone"); const B = document.body;
  window.scrollTo = (x, y) => { if(x && typeof x === "object") B.scrollTo(x); else B.scrollTo(+x || 0, +y || 0); };
  window.scrollBy = (x, y) => { if(x && typeof x === "object") B.scrollBy(x); else B.scrollBy(+x || 0, +y || 0); };
  try{ Object.defineProperty(window, "scrollY", {get:() => B.scrollTop, configurable:true}); Object.defineProperty(window, "pageYOffset", {get:() => B.scrollTop, configurable:true}); }catch(e){} }
function ptPick(){ let p = $("#ptPick"); if(!PT.picking){ if(p) p.hidden = true; return; }
  if(!p){ p = document.createElement("div"); p.id = "ptPick"; p.className = "ptpick"; document.body.appendChild(p);
    p.addEventListener("click", e => { const a = e.target.closest("[data-k]"); if(!a || a.disabled) return; ptUpSend({t:"team", k:a.dataset.k === "" ? "" : +a.dataset.k}); PT.picking = false; ptPick(); }); }
  const mine = ptMyTeam();
  p.hidden = false; p.innerHTML = `<h3>Which team are you?</h3>` + ptTeams().map((n, i) => { const c = ptCapOf(i), me = mine === i;
    return `<button data-k="${i}" style="--tc:${PT_COLORS[i % 6]}" ${c && !me ? "disabled" : ""}>${esc(n)}<small>${me ? "You" : c ? esc(c.name) + " has it" : "Free"}</small></button>`; }).join("")
    + `<button data-k="" class="ghost">${mine != null ? "Leave my team" : "No team"}</button>`; }
function ptNote(t){ let n = $("#ptNote"); if(!n){ n = document.createElement("p"); n.id = "ptNote"; n.className = "ptnote2"; document.body.appendChild(n); }
  n.textContent = t || ""; n.hidden = !t; ptClr(ptNote.t); ptNote.t = ptT(() => n.hidden = true, 3500); if(navigator.vibrate) try{ navigator.vibrate([30, 60, 30]); }catch(e){} }

/* a phone's team panel: the team's own moves (Lock in, Buzz, an answer) at the bottom, only when there are any */
let ptSheetKey = "";
function ptSheet(){ let s = $("#ptSheet"); const k = ptMyTeam(), g = ptGame(); let bl = [];
  if(k != null && g && g.view && !PT.lobby && k < g.teams().length) try{ const v = g.view(k); bl = v.blocks || []; }catch(e){ bl = []; }
  bl = bl.some(b => /^(in|buzz|btns|msg)$/.test(b.b)) ? bl.filter(b => !/^(grid|score|q|strikes|list)$/.test(b.b)) : [];
  const key = JSON.stringify([k, bl]); if(key === ptSheetKey && s) return; ptSheetKey = key;
  if(!s){ s = document.createElement("div"); s.id = "ptSheet"; s.className = "ptsheet"; document.body.appendChild(s);
    s.addEventListener("click", e => { const b = e.target.closest("button[data-a]"); if(!b || b.disabled || b.closest("form")) return; ptDo({k:"act", a:b.dataset.a, v:b.dataset.v || ""}); });
    /* 10.17: a number guess is read back under the box, and the buttons put thousand, million or billion after it */
    const echo = f => { const p = s.querySelector(".echo"); if(!p) return; const v = numRead(f.querySelector("input").value, p.dataset.u);
      p.classList.toggle("ok", v != null); p.textContent = v != null ? "That's " + numShow(v) + (p.dataset.u ? " " + p.dataset.u : "") : "You can type 10k or 2.5 million."; };
    s.addEventListener("input", e => { const f = e.target.closest("form.in"); if(f) echo(f); });
    s.addEventListener("click", e => { const b = e.target.closest(".mul [data-w]"); if(!b) return; const f = s.querySelector("form.in"), i = f.querySelector("input"), n = i.value.replace(/[^\d.,٠-٩٫٬]+/g, "");
      if(n) i.value = n + " " + b.dataset.w; echo(f); i.focus(); });
    s.addEventListener("submit", e => { e.preventDefault(); const f = e.target, i = f.querySelector("input"), v = i.value.trim(); if(!v) return; ptDo({k:"act", a:f.dataset.a, v}); i.value = ""; i.blur(); }); }
  if(!bl.length){ s.hidden = true; document.documentElement.style.setProperty("--ptsheet", "0px"); return; }
  const keep = s.querySelector("input") && s.querySelector("input") === document.activeElement ? s.querySelector("input").value : null;
  s.hidden = false; s.style.setProperty("--tc", PT_COLORS[k % 6]); s.innerHTML = bl.map(ptBlock).join("");
  if(keep != null){ const i = s.querySelector("input"); if(i){ i.value = keep; i.focus(); } }
  document.documentElement.style.setProperty("--ptsheet", s.offsetHeight + "px"); }
function ptBlock(b){ switch(b.b){
  case "big": return `<p class="big${b.hot ? " hot" : ""}">${esc(b.t)}</p>`;
  case "msg": return `<p class="msg ${esc(b.k || "")}">${esc(b.t)}</p>`;
  case "in": return `<form class="in" data-a="${esc(b.a)}"><input ${b.num ? 'inputmode="decimal"' : ""} autocomplete="off" autocorrect="off" spellcheck="false" maxlength="60" placeholder="${esc(b.ph || "")}" ${b.off ? "disabled" : ""}><button class="go" ${b.off ? "disabled" : ""}>${esc(b.go || "Send")}</button></form>${b.big ? `<p class="echo" data-u="${esc(b.big.trim())}">You can type 10k or 2.5 million.</p><div class="mul">${["thousand", "million", "billion"].map(w => `<button type="button" class="ghost" data-w="${w}">${w}</button>`).join("")}</div>` : ""}`;
  case "btns": return `<div class="btns">${b.items.map(([a, t, k]) => `<button class="${esc(k || "")}" data-a="${esc(a)}">${esc(t)}</button>`).join("")}</div>`;
  case "buzz": return `<button class="buzz" data-a="${esc(b.a)}" ${b.off ? "disabled" : ""}>${esc(b.t)}</button>`;
  default: return ""; } }

/* the party screen: the same on every device (the TV adds the QR code and End party; a phone can take a team from it) */
function ptLobbyShow(){ const p = $("#ptLobby"); if(PT.on && PT.lobby) ptLobby(); else if(p) p.hidden = true; }
function ptLobby(force){ let p = $("#ptLobby");
  if(!p){ p = document.createElement("section"); p.id = "ptLobby"; p.className = "ptlobby"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Party"); document.body.appendChild(p);
    p.addEventListener("click", e => { const a = e.target.closest("[data-pt]"); if(!a) return; const k = a.dataset.pt;
      if(k === "close") ptDo({k:"party", a:"lobby", on:false});
      else if(k === "end"){ if(a.dataset.sure){ ptStop(); return; } a.dataset.sure = "1"; a.textContent = "Tap again to end the party"; a.classList.add("sure");
        ptT(() => { if(a.isConnected){ delete a.dataset.sure; a.textContent = "End party"; a.classList.remove("sure"); } }, 3500); }
      else if(k === "add" && PT.teams.length < 6) ptDo({k:"party", a:"teams", teams:[...PT.teams, "Team " + (PT.teams.length + 1)]});
      else if(k === "rm" && PT.teams.length > 2) ptDo({k:"party", a:"teams", teams:PT.teams.slice(0, -1)});
      else if(k === "join") ptUpSend({t:"team", k:+a.dataset.k});
      else if(k === "free" && PT.host){ delete PT.cap[a.dataset.k]; ptMeta(); } });
    p.addEventListener("change", e => { if(e.target.id === "ptCodeIn"){ ptRecode(e.target.value); return; }
      const i = e.target.closest("[data-ptn]"); if(i){ const t = PT.teams.slice(); t[+i.dataset.ptn] = i.value.trim() || "Team " + (+i.dataset.ptn + 1); ptDo({k:"party", a:"teams", teams:t}); } });
    p.addEventListener("keydown", e => { if(e.key === "Enter" && e.target.matches("input")){ e.preventDefault(); e.target.blur(); } });
    p.addEventListener("input", e => { if(e.target.id === "ptCodeIn"){ const v = e.target.value.toUpperCase().replace(/[^A-Z]/g, ""); if(v !== e.target.value) e.target.value = v; } }); }
  p.hidden = false; const g = ptGame(), teams = ptTeams(), url = ptJoinUrl(PT.code), ready = teams.filter((_, k) => ptCapOf(k)).length;
  const edit = !g, focus = document.activeElement && document.activeElement.closest && document.activeElement.closest("#ptLobby input");
  const key = [g ? g.name : "", teams.join("|"), PT.up, PT.code, PT.msg, JSON.stringify(PT.host ? Object.keys(PT.cap).map(k => [k, ptCapOf(k) && ptCapOf(k).name]) : PT.meta), ptMyTeam(), ptOthers()].join("/");
  if(!force && (focus || p.dataset.key === key)) return;
  p.dataset.key = key; const mine = ptMyTeam();
  const host = location.host.replace(/^www\./, "");
  p.innerHTML = `<div class="ptlwrap">
    <header><h2>Party code</h2>${PT.host ? `<label class="ptcodebox" title="Tap to change the code"><input id="ptCodeIn" class="ptcode" style="--n:${Math.max(4, PT.code.length)}" value="${PT.code}" maxlength="8" autocomplete="off" spellcheck="false" aria-label="Party code, tap to change"><small>Tap to change</small></label>` : `<span class="ptcode ptcodero">${esc(PT.code)}</span>`}<span class="ptst${PT.up ? " on" : ""}"><i></i>${PT.up ? (PT.host ? "Ready for phones" : "Connected") : "Connecting..."}</span></header>
    ${PT.msg ? `<p class="ptbad">${esc(PT.msg)}</p>` : ""}
    <div class="ptlbody">
      ${PT.host ? `<div class="ptljoin"><div id="ptQr" class="ptqr"></div><p>Scan with a phone camera,<br>or open <b>${esc(host)}</b>, tap <b>Join party</b> and type <b>${PT.code}</b>.</p></div>` : ""}
      <div class="ptlteams"><h3>${g ? esc(g.name) + " teams" : "Teams"} <small>${ready} of ${teams.length} ready</small></h3>
        <ul class="ptteams">${teams.map((n, i) => { const c = ptCapOf(i), me = mine === i;
          return `<li style="--tc:${PT_COLORS[i % 6]}" class="${c ? "in" : ""}">${edit ? `<input data-ptn="${i}" value="${esc(n)}" maxlength="20" aria-label="Team ${i + 1} name">` : `<span>${esc(n)}</span>`}
            <em>${c ? `✓ ${esc(c.name)}${me ? " (you)" : ""}` : "Waiting for a phone..."}</em>${!PT.host && !c ? `<button class="btn small ptjoin" data-pt="join" data-k="${i}">Join</button>` : ""}${PT.host && c ? `<button class="ptx" data-pt="free" data-k="${i}" title="Let another phone take this team">✕</button>` : ""}</li>`; }).join("")}</ul>
        ${edit ? `<div class="ptcount"><button class="btn small" data-pt="rm" ${PT.teams.length <= 2 ? "disabled" : ""}>Remove team</button><button class="btn small" data-pt="add" ${PT.teams.length >= 6 ? "disabled" : ""}>Add team</button></div>` : ""}
        <p class="ptnote">${ptOthers()}</p>
        <p class="ptnote">${PT.host ? "One phone per team answers for the team. Every phone can play the game." : mine == null ? "Tap Join on your team, or just play along without one." : "Your team's answers go in from this phone."}</p></div></div>
    <div class="ptbar">${PT.host ? `<button class="btn small" data-pt="end">End party</button>` : ""}<button class="btn primary" data-pt="close">${g ? "Back to the game" : "Pick a game"}</button></div></div>`;
  if(PT.host) ptQr(url); }
const ptOthers = () => { const o = PT.host ? ptLive().filter(c => ptMine(c.id) == null).map(c => c.name) : (PT.meta && PT.meta.others || []).map(c => c.name); return o.length ? `Joined, no team yet: ${o.map(esc).join(", ")}` : ""; };
function ptQr(url){ const q = $("#ptQr"); if(!q) return;
  if(!window.QRCode){ q.textContent = "Loading the code..."; ptT(() => { if(PT.lobby && $("#ptQr") && !$("#ptQr img,#ptQr canvas")) ptQr(ptJoinUrl(PT.code)); }, 1000); return; }
  q.innerHTML = ""; try{ new QRCode(q, {text:url, width:260, height:260, correctLevel:QRCode.CorrectLevel.L}); }catch(e){ q.textContent = "Couldn't draw the code."; } }

/* ---------- start-up ---------- */
{ const b = $("#partyBtn"); if(b) b.onclick = () => ptStart();
  const j = $("#ptJoinBtn"); if(j) j.onclick = () => { location.href = ptJoinUrl(null); }; }
ptHome();
/* a party starts once the whole page has loaded, so actions played again find every game ready */
if(PT.on){ if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", ptBegin); else PTX.nativeTimeout(ptBegin, 0); }
function ptBegin(){ const b = PTX.boot; PT.teams = (b.init && b.init.teams || ["Team 1", "Team 2"]).slice();
  if(PT.host){ PT.sid = b.sid; let log = []; try{ log = JSON.parse(sessionStorage.getItem("sh_ptLog") || "[]") || []; }catch(e){}
    if(log.length){ log.forEach(e => ptApply(e, true)); PT.log = log; PTX.goLive(PTX.realNow()); } }
  else { PT.me = b.me; try{ sessionStorage.setItem("sh_ptUsed", String(b.recvAt)); }catch(e){}
    try{ if(typeof TOURS === "object") localStorage.setItem("sh_tours", JSON.stringify(Object.fromEntries(Object.keys(TOURS).map(k => [k, 1])))); }catch(e){}
    (b.log || []).forEach(e => ptApply(e, true)); PTX.goLive(b.tnow + (PTX.realNow() - b.recvAt)); }
  document.body.classList.add("ptparty"); ptConnect(); ptPaint();
  ptEvery(() => { const now = ptNow();
    if(PT.host){ let ch = false; Object.values(PT.cl).forEach(c => { if(!c.gone && now - c.seen > 25000){ c.gone = true; ch = true; } }); if(ch) ptMeta(); ptMeta(); }
    else if(now - (PT.hi || 0) > 8000){ PT.hi = now; ptHello(); }
    const g = ptGame(); if(g && g.paint) try{ g.paint(); }catch(e){}
    ptPaint(); }, 300);
  document.addEventListener("visibilitychange", () => { if(!document.hidden && !PT.host){ ptHello(); ptResend(); } }); }
if(PT.on) window.ptDebug = {PT, S, clueParts, ptDo, get WC(){ return WC; }, get TC(){ return TC; }, get CR(){ return CR; }, ptGame, ptPath, ptFind};   // for checking a party from the browser console
