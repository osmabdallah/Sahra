/* 10.7 (Osman: "an option to join party ... one person per team who can scan and they can choose things and do the answers"): Party.
   10.9 (Osman: "much simpler ... either join party or create party ... it waits for the players and shows you who joined and who hasn't.
   Doesn't need to be wifi"): the home screen has Create party and Join party.
   - Create party (on the TV) opens the party screen: a QR code, a 4-letter code, and the teams with each one's captain, or "Waiting" until a
     phone takes it. Add or remove teams and rename them there. Pick a game: the game takes the party's teams.
   - Join party (on a phone, or scanning the QR code) opens join.html: type the code and a name, pick a team. That phone is the team's captain.
   The captain's phone shows what the team can do right now, and its taps go to the TV as if the host had pressed the button:
   - Trivia Night: on your team's turn, pick the clue on your phone and type the answer. Lock in shows it's in; Reveal answer opens the answer
     on the TV with your team's answer and a tick or a cross (the host still gives the points). Other teams' phones wait (10.11).
   - The Crowd Says: buzz in for the face-off, type answers, choose Play or Pass, and answer the steal.
   - Top Ten Clash: on your turn, type an answer, Skip, or Swap list.
   - Who Is Closest? (10.17): every team types its guess in secret, at the same time.
   Hot Seat and Bidding Wars don't use the captains' phones yet: the phones say so and wait.
   Messages go through a free public MQTT broker (party/relay.js), so phones join from any network, mobile data included, with no server of
   Sahra's own. Topics: sahra/v1/<code>/tv (the TV's presence, kept by the broker and cleared when the TV goes), /up (phones to TV) and
   /to/<phone id> (TV to one phone). The TV sends each phone its whole screen (a list of blocks) when it changes and again on each hello.
   10.7 used WebRTC (PeerJS); Osman found it slow and it needed the same Wi-Fi.
   To remove: delete this file, party/, join.html, the Party CSS and the partyBtn lines in apply.py. */
const PT = {on:false, code:null, prev:null, msg:"", sid:null, rl:null, up:false, cl:{}, cap:{}, tick:null, lobby:false, gPrev:null, chk:null,
  teams:store.get("sh_ptTeams", null) || ["Team 1", "Team 2"]};
const PT_COLORS = ["#ff4d5e", "#3d8bff", "#2ecc71", "#ffb020", "#b36bff", "#16c7c7"];
const PT_ABC = "ABCDEFGHJKMNPQRSTUVWXYZ";
const ptQS = k => new URLSearchParams(location.search).get(k);
const ptJoinUrl = code => { const u = new URL("join.html", location.href); u.search = ""; u.hash = ""; if(code) u.searchParams.set("r", code);
  const r = ptQS("relay"); if(r) u.searchParams.set("relay", r); return u.href; };
const ptTopic = s => `sahra/v1/${PT.code}/${s}`;
const ptNewCode = () => Array.from({length:4}, () => PT_ABC[Math.floor(Math.random() * PT_ABC.length)]).join("");

/* ---------- the connection ---------- */
function ptCreate(){ if(PT.on) return; const saved = store.get("sh_ptCode", null); PT.on = true; PT.cl = {}; PT.cap = {};
  if(saved && /^[A-Z]{3,8}$/.test(saved.code)){ PT.code = saved.code; PT.sid = saved.sid; } else { PT.code = ptNewCode(); PT.sid = Math.random().toString(36).slice(2, 10); }
  ptConnect(); clearInterval(PT.tick); PT.tick = setInterval(ptSync, 250); ptPaint(); }
function ptConnect(){ if(PT.rl) PT.rl.close(); PT.up = false; clearTimeout(PT.chk); let mine = false;
  PT.rl = Relay.open({subs:[ptTopic("up"), ptTopic("tv")], will:{topic:ptTopic("tv"), msg:null, retain:true},
    onUp(){ PT.up = true; ptPaint(); clearTimeout(PT.chk);
      PT.chk = setTimeout(() => { mine = true; ptAnnounce(); if(PT.prev){ ptMoved(PT.prev); PT.prev = null; } store.set("sh_ptCode", {code:PT.code, sid:PT.sid}); Object.values(PT.cl).forEach(c => c.last = ""); ptPaint(); }, 900); },
    onDown(){ PT.up = false; ptPaint(); },
    onMsg(topic, m){ if(topic === ptTopic("tv")){   // another TV already has this code: pick a new one
        if(m && m.on && m.sid !== PT.sid && !mine){ clearTimeout(PT.chk);
          if(PT.prev){ PT.msg = `"${PT.code}" is already used by another party. Try another word.`; PT.code = PT.prev; } else PT.code = ptNewCode();
          PT.prev = null; ptConnect(); ptPaint(); } return; }
      if(topic === ptTopic("up")) ptUp(m); } }); }
const ptAnnounce = () => PT.rl && PT.rl.pub(ptTopic("tv"), {on:1, sid:PT.sid}, true);
const ptSend = (id, m) => PT.rl && PT.rl.pub(ptTopic("to/" + id), m);
/* 10.12 (Osman: "make the code word changeable"): the host types a new code (3 to 8 letters) on the party screen. Once the TV holds the new
   code, the phones that joined under the old one are told to move, so nobody has to join again. A code another party uses is refused. */
function ptRecode(v){ const code = String(v || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 8); PT.msg = "";
  if(code === PT.code) return; if(code.length < 3){ PT.msg = "The code needs 3 to 8 letters."; ptLobby(true); return; }
  PT.prev = PT.code; if(PT.rl) PT.rl.pub(ptTopic("tv"), null, true); PT.code = code; ptConnect(); ptPaint(); }
function ptMoved(old){ const rl = PT.rl; if(!rl) return; Object.keys(PT.cl).forEach(id => rl.pub(`sahra/v1/${old}/to/${id}`, {t:"moved", code:PT.code})); }
function ptStop(){ if(!PT.on) return; PT.on = false; clearInterval(PT.tick); clearTimeout(PT.chk); const rl = PT.rl;
  if(rl){ rl.pub(ptTopic("tv"), null, true); Object.keys(PT.cl).forEach(id => rl.pub(ptTopic("to/" + id), {t:"end"})); setTimeout(() => rl.close(), 400); }
  PT.rl = null; PT.up = false; PT.cl = {}; PT.cap = {}; try{ localStorage.removeItem("sh_ptCode"); }catch(e){} ptCloseLobby(); ptPaint(); }
function ptUp(m){ if(!m || typeof m !== "object") return; const id = String(m.id || "").replace(/[^\w-]/g, "").slice(0, 40); if(!id) return;
  if(m.t === "bye"){ if(PT.cl[id]) PT.cl[id].gone = true; ptPaint(); return; }
  if(m.t === "leave"){ ptFree(id); delete PT.cl[id]; ptPaint(); return; }
  let c = PT.cl[id];
  if(m.t === "hello"){ const name = String(m.name || "").trim().slice(0, 20) || "Player";
    if(!c) c = PT.cl[id] = {id}; c.name = name; c.seen = Date.now(); c.gone = false; c.last = ""; ptPaint(); return; }
  if(!c) return; c.seen = Date.now(); c.gone = false;
  if(m.t === "team") ptTeam(c, m.k);
  else if(m.t === "remote"){ c.remote = !!m.on; c.last = ""; }
  else if(m.t === "rclick" || m.t === "rset" || m.t === "rscroll") ptRemoteDo(c, m);
  else if(m.t === "act"){ const k = ptMine(c.id), g = ptGame(); if(k != null && g && g.act && k < g.teams().length) try{ g.act(k, String(m.a || ""), m.v == null ? "" : String(m.v).slice(0, 80)); }catch(e){ console.warn("party", e); } } }
const ptMine = id => { for(const k in PT.cap) if(PT.cap[k] === id) return +k; return null; };
function ptFree(id){ for(const k in PT.cap) if(PT.cap[k] === id) delete PT.cap[k]; }
function ptTeam(c, k){ if(k == null || k === ""){ ptFree(c.id); ptPaint(); return; } k = +k; if(!(k >= 0 && k < ptTeams().length)) return;
  const by = PT.cap[k]; if(by && by !== c.id && PT.cl[by] && !PT.cl[by].gone) return;   // one captain per team; a phone that left can be replaced
  ptFree(c.id); PT.cap[k] = c.id; ptPaint(); }
const ptLive = () => Object.values(PT.cl).filter(c => !c.gone);
const ptCapOf = k => { const c = PT.cl[PT.cap[k]]; return c && !c.gone ? c : null; };
function ptSync(){ if(!PT.on) return; const g = ptGame(), now = Date.now();
  if(g !== PT.gPrev){ PT.gPrev = g; if(g && g.adopt) try{ g.adopt(PT.teams); }catch(e){} ptPaint(); }   // a game opened: it takes the party's teams
  const teams = ptTeams();
  Object.values(PT.cl).forEach(c => { if(!c.gone && now - c.seen > 25000){ c.gone = true; ptPaint(); } if(c.gone || !PT.up) return; const k = ptMine(c.id);
    let view; try{ c.mwait = g === PT_GAMES.wait && k != null; view = c.remote || c.mwait ? {h:"", blocks:[]} : !g ? {h:k == null ? "You're in!" : "You're in, " + PT.teams[k] + "!", blocks:[{b:"big", t:k == null ? "Pick your team below." : "Waiting for a game. Anyone can pick one on the TV, or tap Control the TV below."}]}
      : k == null ? {h:g.name, blocks:[{b:"big", t:"Pick your team below."}]} : k >= teams.length ? {h:g.name, blocks:[{b:"big", t:`This game has ${teams.length} teams. Watch the TV.`}]} : g.view(k); }
    catch(e){ view = {h:g ? g.name : "", blocks:[{b:"big", t:"Look at the TV."}]}; }
    const msg = {t:"state", code:PT.code, name:c.name, k, remote:!!c.remote, mirror:!!(c.remote || k != null), game:g ? g.name : null, teams:teams.map((n, i) => ({n, c:PT_COLORS[i % 6], by:ptCapOf(i) ? ptCapOf(i).name : null, me:PT.cap[i] === c.id})), view};
    const j = JSON.stringify(msg); if(j === c.last) return; c.last = j; ptSend(c.id, msg); });
  if(g && g.paint) try{ g.paint(); }catch(e){}
  if(now - PT.ms.at > 330){ PT.ms.at = now; ptMirror(); }
  ptChip(); }

/* ---------- the games ---------- */
const PT_GAMES = {};
function ptGame(){ const vis = s => { const e = $(s); return e && !e.hidden; };
  if(S.mode === "clash" && vis("#tco")) return PT_GAMES.tc;
  if(S.mode === "closest" && vis("#wco")) return PT_GAMES.wc;
  if(S.mode === "crowd" && vis("#cro")) return PT_GAMES.cr;
  if(!S.mode && (vis("#game") || vis("#setup"))) return PT_GAMES.jn;
  if(S.mode === "bidding" || S.mode === "hotseat") return PT_GAMES.wait;
  return null; }
const ptTeams = () => { const g = ptGame(); return g ? g.teams() : PT.teams; };
const ptScores = (names, sc, k) => ({b:"score", items:names.map((n, i) => [n, sc[i], i === k, PT_COLORS[i % 6]])});
PT_GAMES.wait = {name:"This game", teams:() => (S.mode === "bidding" && typeof BW !== "undefined" && BW.st ? BW.st.teams.map(t => t.name) : S.teams.map(t => t.name)),
  view:() => ({h:"", blocks:[]})};   // 10.14: these two are played with TV remote on the phone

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
    if(a === "ans"){ if(s.in[k]) return; const err = wcLock(k, v); if(err && PT.cap[k]) ptSend(PT.cap[k], {t:"note", msg:err}); }
    else if(a === "change") wcChange(k); else if(a === "next") wcNext(); },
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
    if(c && !c.preview){ const p = clueParts(), cat = catById(c.cat), mine = c.ptAns && c.ptAns[k], bl = [];
      if(c.wagerStage) bl.push({b:"big", t:"Bets are being placed on the TV."});
      else if(!c.revealed && (S.turn || 0) !== k) bl.push({b:"q", t:p.q || ""}, {b:"big", t:names[S.turn || 0] + " are answering."});
      else if(!c.revealed && PT_FREE.has(c.type)) bl.push({b:"q", t:p.q || ""}, {b:"big", t:"This one is played on the TV. Reveal when you're done.", hot:true}, {b:"btns", items:[["reveal", "Reveal answer", "go"]]});
      else if(!c.revealed) bl.push({b:"q", t:p.q || ""}, {b:"big", t:"Your turn to answer!", hot:true},
        {b:"in", a:"ans", ph:["closest", "within"].includes(c.type) ? "A number" + (p.unit ? " in " + p.unit : "") : "Your answer", num:["closest", "within"].includes(c.type), go:"Lock in"});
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
    if(a === "pick"){ if(c || $("#game").hidden || S.ended || (S.turn || 0) !== k) return; const [id, l] = v.split("|");
      if(!S.cats.includes(id) || !LV.includes(+l) || S.done[`${id}-${l}`]) return; openClue(id, +l); return; }
    /* 10.11 (Osman: "when it's not the team's turn I should not have the option to answer" and "two buttons, one lock it in and one reveal
       answer"): only the team whose turn it is answers. Lock in shows the answer is in on the TV; Reveal answer opens the answer on the TV. */
    /* 10.14 (Osman, after playing on a TV: locking in "did not automatically check whether it was correct or not, or even reveal the written
       answer"): Lock in now reveals the answer on the TV, checks it (ptJnOk) and gives the team the points if it's right (the clue's own +
       button, so the host can still change it). Next clue on the phone closes the tile like Close tile on the TV. */
    const turn = c && !c.preview && !c.wagerStage && (S.turn || 0) === k;
    if(a === "ans" && turn && !c.revealed && !PT_FREE.has(c.type) && v.trim()){ (c.ptAns || (c.ptAns = {}))[k] = v.trim();
      const rb = $('#clue [data-act="reveal"]'); if(rb) rb.click();
      if(ptJnOk(c, clueParts(), v.trim())){ const aw = $(`#clue [data-aw="${k}"][data-v="1"]`); if(aw && !aw.classList.contains("on")) aw.click(); } }
    else if(a === "reveal" && turn && !c.revealed){ const rb = $('#clue [data-act="reveal"]'); if(rb) rb.click(); }
    else if(a === "next" && turn && c.revealed){ const d = $('#clue [data-act="done"]'); if(d) d.click(); } },
  paint(){ const c = S.cur, box = $("#clue"); if(!box) return; let el = $("#ptAns");
    const on = c && !c.preview && c.ptAns && Object.keys(c.ptAns).length && !$("#card").hidden;
    if(!on){ if(el) el.remove(); return; }
    const names = this.teams(), p = clueParts();
    const html = `<b>Answer from the phone</b>` + Object.keys(c.ptAns).sort().map(k => { const v = c.ptAns[k], ok = ptJnOk(c, p, v);
      return `<span class="${c.revealed ? ok ? "ok" : "no" : ""}" style="--tc:${PT_COLORS[k % 6]}">${esc(names[k] || "")}${c.revealed ? `: "${esc(v)}" <i class="${ok ? "ok" : "no"}">${ok ? "✓ Correct" : "✕ Not quite"}</i>` : " <i>locked in</i>"}</span>`; }).join("");
    if(!el || el.parentNode !== box){ el = document.createElement("div"); el.id = "ptAns"; el.className = "ptans"; box.appendChild(el); }
    if(el.dataset.h !== html){ el.innerHTML = html; el.dataset.h = html; } }};
function ptJnOk(c, p, v){ if(p.num != null){ const g = parseFloat(String(v).replace(/[^\d.]/g, "")); if(!isFinite(g)) return false;
    return c.type === "within" ? g >= p.lo && g <= p.hi : Math.abs(g - p.num) <= Math.max(1, p.num * 0.1); }
  try{ return ansMatch(v, p.a); }catch(e){ return false; } }


/* ---------- the game on the phones (10.16) ----------
   10.16 (Osman: "I don't want it to be an actual window ... if you join a party ... operate it the same way as if you were using it normally
   from that device"): every phone with a team (or that joined without one) now gets this copy of the game, drawn full screen at the phone's own
   width, so the game's own phone layout applies (the ☰ Menu, stacked buttons). The phone scrolls on its own. The notes below are from 10.15.
   ---------- TV mirror (10.15) ----------
   Osman, after trying 10.14's button list: "we want it to be in the exact same format as on the TV ... a mirror of the TV on your phone, but
   clickable". So a phone that taps Control the TV gets the TV screen itself: every ~0.35 s, when the screen changed, the TV copies what is
   showing (hidden screens, scripts and canvases left out), gzips it and sends it to those phones only. The phone draws it with the TV's own
   styles (tv-styles.css, written by apply.py) at the TV's size, scaled to fit, and patches only what changed, so it doesn't flicker.
   A tap on the phone names the element by its place in that copy (snapshot number + order in the page), and the TV clicks the same element.
   Text boxes type through, and scrolling either screen scrolls the other. Every team can press everything, except Reveal answer, which only
   the team whose turn it is can press (Osman). A phone with no team can press everything. */
const PT_SKIP = new Set(["SCRIPT", "NOSCRIPT", "TEMPLATE", "CANVAS", "VIDEO", "AUDIO", "IFRAME", "LINK", "META", "OBJECT", "EMBED"]);
PT.ms = {seq:0, html:"", nodes:[], keep:[], busy:false, at:0, sent:""};
function ptSnap(){ const nodes = [], scr = [];
  const walk = (src, out) => { for(const ch of src.childNodes){
      if(ch.nodeType === 3){ out.appendChild(document.createTextNode(ch.nodeValue)); continue; }
      if(ch.nodeType !== 1 || PT_SKIP.has(ch.tagName) || ch.hidden || (ch.style && ch.style.display === "none")) continue;
      if(ch.tagName === "STYLE" && ch.textContent.length > 4000) continue;   // the page's own big style blocks are in tv-styles.css already
      const svg = ch instanceof SVGElement;
      /* 10.16: small things the TV's stylesheet hides stay in, because the phone's own layout (its media queries) may show them (the Menu
         button); big hidden blocks (other games' screens) are left out to keep the copy small */
      if(!svg && ch.offsetParent === null && ch.getElementsByTagName("*").length > 25 && getComputedStyle(ch).display === "none" && getComputedStyle(ch).position !== "fixed") continue;
      const c = ch.cloneNode(false); nodes.push(ch); const n = nodes.length - 1;
      for(const a of [...c.attributes]) if(/^on/i.test(a.name)) c.removeAttribute(a.name);
      if(ch.tagName === "INPUT"){ if(ch.type === "checkbox" || ch.type === "radio"){ if(ch.checked) c.setAttribute("checked", ""); else c.removeAttribute("checked"); } else c.setAttribute("value", ch.dataset.priv != null ? "" : ch.value); }   // 10.17: a secret guess being typed on the TV never leaves it
      else if(ch.tagName === "TEXTAREA") c.textContent = ch.value;
      else if(ch.tagName === "SELECT") c.setAttribute("data-v", ch.value);
      if(ch.disabled) c.setAttribute("disabled", "");
      if(!svg && (ch.scrollTop > 0 || ch.scrollLeft > 0)) scr.push([n, ch.scrollTop, ch.scrollLeft]);
      out.appendChild(c); if(ch.tagName !== "TEXTAREA") walk(ch, c); } };
  const box = document.createElement("body"); walk(document.body, box);
  const at = e => [...e.attributes].filter(a => !/^on/i.test(a.name)).map(a => [a.name, a.value]);
  const se = document.scrollingElement;
  return {nodes, html:box.innerHTML, meta:{w:innerWidth, h:innerHeight, hattr:at(document.documentElement), body:at(document.body), scr, top:se.scrollTop, left:se.scrollLeft}}; }
async function ptZip(s){ if(typeof CompressionStream === "undefined") return {raw:s};
  const b = await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer(); const u = new Uint8Array(b); let t = "";
  for(let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return {gz:btoa(t)}; }
function ptMirror(){ const M = PT.ms; if(M.busy || !PT.up) return; const who = ptLive().filter(c => c.remote || ptMine(c.id) != null); if(!who.length) return;
  let s; try{ s = ptSnap(); }catch(e){ console.warn("party mirror", e); return; }
  const key = s.html + JSON.stringify(s.meta), fresh = key !== M.sent; if(fresh){ M.seq++; M.sent = key; M.keep.push({seq:M.seq, nodes:s.nodes}); if(M.keep.length > 6) M.keep.shift(); M.last = s; }
  const need = who.filter(c => fresh || c.mseq !== M.seq); if(!need.length) return;
  M.busy = true; const seq = M.seq, last = M.last;
  ptZip(last.html).then(z => { need.forEach(c => { c.mseq = seq; ptSend(c.id, Object.assign({t:"mirror", seq}, last.meta, z)); }); }).catch(e => console.warn("party mirror", e)).then(() => { M.busy = false; }); }
const ptNodeAt = (seq, n) => { const k = PT.ms.keep.find(x => x.seq === +seq); const el = k && k.nodes[+n]; return el && el.isConnected ? el : null; };
/* whose turn it is right now, for the Reveal answer rule; null when the game has no turns */
function ptTurn(){ try{ const g = ptGame();
  if(g === PT_GAMES.jn) return S.turn || 0;
  if(g === PT_GAMES.tc) return TC.st ? TC.st.turn : null;
  if(S.mode === "hotseat" && HS.st) return hsSeat();
  }catch(e){} return null; }
const ptIsReveal = el => !!el.closest('[data-act="reveal"]') || /^\s*(reveal|show)( the)? answer/i.test(el.closest("button,[role=button]") ? el.closest("button,[role=button]").innerText : "");
function ptRemoteDo(c, m){ try{ const k = ptMine(c.id);
  if(m.t === "rscroll"){ const el = +m.n < 0 ? document.scrollingElement : ptNodeAt(m.s, m.n); if(el){ el.scrollTop = +m.top || 0; el.scrollLeft = +m.left || 0; } return; }
  const el = ptNodeAt(m.s, m.n); if(!el) return; const ctl = el.closest("button,input,select,textarea");
  if(ctl && ctl.disabled) return;
  if(PT.lobby && !el.closest("#ptLobby")) ptCloseLobby();   // the phones don't show the party screen: playing from one closes it on the TV
  if(m.t === "rclick"){ const turn = ptTurn();
    if(k != null && turn != null && turn !== k && ptIsReveal(el)){ ptSend(c.id, {t:"note", msg:`Only ${ptTeams()[turn] || "the team on turn"} can reveal the answer.`}); return; }
    const r = el.getBoundingClientRect(), o = {bubbles:true, cancelable:true, view:window, clientX:r.left + r.width / 2, clientY:r.top + r.height / 2};
    try{ el.dispatchEvent(new PointerEvent("pointerdown", o)); el.dispatchEvent(new MouseEvent("mousedown", o)); el.dispatchEvent(new PointerEvent("pointerup", o)); el.dispatchEvent(new MouseEvent("mouseup", o)); }catch(e){}
    if(typeof el.click === "function") el.click(); else el.dispatchEvent(new MouseEvent("click", o)); }
  else if(m.t === "rset" && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)){ el.value = String(m.v == null ? "" : m.v).slice(0, 200);
    el.dispatchEvent(new Event("input", {bubbles:true})); el.dispatchEvent(new Event("change", {bubbles:true}));
    if(m.enter) el.dispatchEvent(new KeyboardEvent("keydown", {key:"Enter", code:"Enter", keyCode:13, which:13, bubbles:true, cancelable:true})); }
  PT.ms.sent = ""; }catch(e){ console.warn("party remote", e); } }

/* ---------- the TV: party screen, chip and home buttons ---------- */
function ptPaint(){ ptChip(); ptHome(); if(PT.lobby) ptLobby(); }
function ptHome(){ const b = $("#partyBtn"); if(!b) return; const t = "Create party";   /* 10.12 (Osman): always "Create party"; the code shows on the party screen */ if(b.textContent !== t) b.textContent = t; }
function ptChip(){ let ch = $("#ptChip");
  if(!PT.on){ if(ch) ch.hidden = true; return; }
  if(!ch){ ch = document.createElement("button"); ch.id = "ptChip"; ch.className = "ptchip"; ch.onclick = () => ptOpenLobby(); document.body.appendChild(ch); }
  const sv = $("#storeView"); ch.hidden = PT.lobby || !!(sv && !sv.hidden) || !$("#titleScreen").hidden;
  const n = ptTeams().filter((_, k) => ptCapOf(k)).length;
  const html = `<i class="dot${PT.up ? " on" : ""}"></i>Party <b>${PT.code}</b> · ${n}/${ptTeams().length} teams`;
  if(ch.dataset.h !== html){ ch.innerHTML = html; ch.dataset.h = html; }
  if(!ch.hidden) ptPlace(ch); }
/* the chip sits at the bottom right, and climbs above anything it would cover there (Trivia Night's setup bar with Start game, a game's buttons) */
function ptPlace(ch){ const r = ch.getBoundingClientRect(), xs = [r.left + 4, r.left + r.width / 2, r.right - 4];
  const busy = y => xs.some(x => { const under = document.elementsFromPoint(x, y).find(e => e !== ch && !ch.contains(e));
    return under && !!under.closest("button,a,input,select,textarea,[role=button],.tile"); });
  for(let off = 14; off < innerHeight / 2; off += 6){ const top = innerHeight - off - r.height;
    if(!busy(top + 2) && !busy(top + r.height / 2) && !busy(top + r.height - 2)){ if(ch.style.bottom !== off + "px") ch.style.bottom = off + "px"; return; } } }
function ptOpenLobby(){ if(!PT.on) ptCreate(); PT.lobby = true; ptLobby(); }
function ptCloseLobby(){ PT.lobby = false; const p = $("#ptLobby"); if(p) p.hidden = true; ptChip(); }
const ptSaveTeams = () => store.set("sh_ptTeams", PT.teams);
function ptLobby(force){ let p = $("#ptLobby");
  if(!p){ p = document.createElement("section"); p.id = "ptLobby"; p.className = "ptlobby"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Party"); document.body.appendChild(p);
    p.addEventListener("click", e => { const a = e.target.closest("[data-pt]"); if(!a) return; const k = a.dataset.pt;
      if(k === "close") ptCloseLobby();
      else if(k === "end"){ if(a.dataset.sure){ ptStop(); return; } a.dataset.sure = "1"; a.textContent = "Tap again to end the party"; a.classList.add("sure");   // 10.12: was a confirm box
        setTimeout(() => { if(a.isConnected){ delete a.dataset.sure; a.textContent = "End party"; a.classList.remove("sure"); } }, 3500); }
      else if(k === "add" && PT.teams.length < 6){ PT.teams.push("Team " + (PT.teams.length + 1)); ptSaveTeams(); ptLobby(); }
      else if(k === "rm" && PT.teams.length > 2){ PT.teams.pop(); ptSaveTeams(); for(const t in PT.cap) if(+t >= PT.teams.length) delete PT.cap[t]; ptLobby(); }
      else if(k === "free"){ delete PT.cap[a.dataset.k]; ptPaint(); } });
    p.addEventListener("change", e => { if(e.target.id === "ptCodeIn") ptRecode(e.target.value); });
    p.addEventListener("keydown", e => { if(e.target.id === "ptCodeIn" && e.key === "Enter"){ e.preventDefault(); e.target.blur(); } });
    p.addEventListener("input", e => { if(e.target.id === "ptCodeIn"){ const v = e.target.value.toUpperCase().replace(/[^A-Z]/g, ""); if(v !== e.target.value) e.target.value = v; return; } const i = e.target.closest("[data-ptn]"); if(i){ PT.teams[+i.dataset.ptn] = i.value.trim() || "Team " + (+i.dataset.ptn + 1); ptSaveTeams(); } }); }
  p.hidden = false; const g = ptGame(), teams = ptTeams(), url = ptJoinUrl(PT.code), ready = teams.filter((_, k) => ptCapOf(k)).length;
  const edit = !g, focus = document.activeElement && document.activeElement.closest && document.activeElement.closest("#ptLobby [data-ptn], #ptCodeIn");
  const key = [g ? g.name : "", edit ? PT.teams.length : teams.join("|"), PT.up, PT.code, PT.msg].join("/");
  if(!force && (focus || p.dataset.key === key)){ ptLobbyLive(p, teams); return; }   // only who joined changed (or the host is typing a name): no redraw
  p.dataset.key = key;
  const host = location.host.replace(/^www\./, "");
  p.innerHTML = `<div class="ptlwrap">
    <header><h2>Party code</h2><label class="ptcodebox" title="Tap to change the code"><input id="ptCodeIn" class="ptcode" style="--n:${Math.max(4, PT.code.length)}" value="${PT.code}" maxlength="8" autocomplete="off" spellcheck="false" aria-label="Party code, tap to change"><small>Tap to change</small></label><span class="ptst${PT.up ? " on" : ""}"><i></i>${PT.up ? "Ready for phones" : "Starting..."}</span></header>
    ${PT.msg ? `<p class="ptbad">${esc(PT.msg)}</p>` : ""}
    <div class="ptlbody">
      <div class="ptljoin"><div id="ptQr" class="ptqr"></div>
        <p>Scan with a phone camera,<br>or open <b>${esc(host)}</b>, tap <b>Join party</b> and type <b>${PT.code}</b>.</p></div>
      <div class="ptlteams"><h3>${g ? esc(g.name) + " teams" : "Teams"} <small id="ptReady">${ready} of ${teams.length} ready</small></h3>
        <ul class="ptteams">${teams.map((n, i) => ptTeamRow(n, i, edit)).join("")}</ul>
        ${edit ? `<div class="ptcount"><button class="btn small" data-pt="rm" ${PT.teams.length <= 2 ? "disabled" : ""}>Remove team</button><button class="btn small" data-pt="add" ${PT.teams.length >= 6 ? "disabled" : ""}>Add team</button></div>` : ""}
        <p class="ptnote" id="ptOthers">${ptOthers()}</p>
        <p class="ptnote">One phone per team. That phone picks clues and sends the team's answers.</p></div></div>
    <div class="ptbar"><button class="btn small" data-pt="end">End party</button><button class="btn primary" data-pt="close">${g ? "Back to the game" : "Pick a game"}</button></div></div>`;
  ptQr(url); }
function ptTeamRow(n, i, edit){ const c = ptCapOf(i);
  return `<li style="--tc:${PT_COLORS[i % 6]}" class="${c ? "in" : ""}" data-row="${i}">${edit ? `<input data-ptn="${i}" value="${esc(n)}" maxlength="20" aria-label="Team ${i + 1} name">` : `<span>${esc(n)}</span>`}
    <em>${c ? `✓ ${esc(c.name)}` : "Waiting for a phone..."}</em>${c ? `<button class="ptx" data-pt="free" data-k="${i}" title="Let another phone take this team">✕</button>` : ""}</li>`; }
const ptOthers = () => { const o = ptLive().filter(c => ptMine(c.id) == null).map(c => esc(c.name)); return o.length ? `Joined, no team yet: ${o.join(", ")}` : ""; };
function ptLobbyLive(p, teams){ teams.forEach((n, i) => { const li = p.querySelector(`[data-row="${i}"]`); if(!li) return; const c = ptCapOf(i), em = li.querySelector("em");
    li.classList.toggle("in", !!c); const t = c ? `✓ ${c.name}` : "Waiting for a phone..."; if(em.textContent !== t) em.textContent = t; });
  const r = $("#ptReady"); if(r) r.textContent = `${teams.filter((_, k) => ptCapOf(k)).length} of ${teams.length} ready`; const o = $("#ptOthers"); if(o) o.innerHTML = ptOthers(); }
function ptQr(url){ const q = $("#ptQr"); if(!q) return;
  if(!window.QRCode){ q.textContent = "Loading the code..."; setTimeout(() => { if(PT.lobby && $("#ptQr") && !$("#ptQr img,#ptQr canvas")) ptQr(ptJoinUrl(PT.code)); }, 1000); return; }
  q.innerHTML = ""; try{ new QRCode(q, {text:url, width:260, height:260, correctLevel:QRCode.CorrectLevel.L}); }catch(e){ q.textContent = "Couldn't draw the code."; } }
document.addEventListener("keydown", e => { if(e.key === "Escape" && PT.lobby) ptCloseLobby(); });
{ const b = $("#partyBtn"); if(b) b.onclick = () => ptOpenLobby();
  const j = $("#ptJoinBtn"); if(j) j.onclick = () => { location.href = ptJoinUrl(null); }; }
if(store.get("sh_ptCode", null)) ptCreate();   // a reload keeps the same party, so the phones stay in it
ptHome();
