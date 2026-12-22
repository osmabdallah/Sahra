/* 10.0: The Crowd Says, a survey game for two teams, with the TV as the host. Each round the TV shows a question and a board of hidden answers
   ("we asked 100 people..."). Face-off: one player from each team answers, the higher answer wins and that team chooses to play or pass. The team in
   control names answers one at a time; a miss is a strike, and three strikes let the other team steal the round with one answer. The round's points
   go to whoever wins it. Later rounds count double and triple. The laptop types each spoken answer; tapping a hidden answer counts it for whoever
   is answering (for an answer the checker missed). Undo steps back one move.
   10.1 (Osman: "you need to be the moderator"): the game hosts. A host strip at the top talks the room through every step, read out loud by the
   browser's own voice (Host voice in setup; Sound off mutes it too). Each round opens with "Round N", a 3-2-1 countdown, then the question flies in
   word by word and the board pops up. A typed answer gets "Survey says..." and a short drumroll before it flips or the strike comes up.
   Questions: CRQ in crowd-data.js. Setup is saved in sh_crCfg; questions played on this device in sh_crSeen.
   To remove: delete this file, crowd-data.js, the #cro section and the 10.0 Crowd CSS, the Crowd button and crLeave() in showHome. */
const CR = {cfg:null, phase:"setup", st:null, hist:[], msg:null, rev:null, host:"", talk:false, cd:0, busy:false, pend:null, qAnim:false, tm:[]};
const CR_DEF = {teams:["Team 1", "Team 2"], rounds:4, steal:true, voice:true};
CR.cfg = Object.assign({}, CR_DEF, store.get("sh_crCfg", {}));
if(!Array.isArray(CR.cfg.teams) || CR.cfg.teams.length !== 2) CR.cfg.teams = CR_DEF.teams.slice();
const ownerOf = n => n + (/s$/i.test(n) ? "'" : "'s");   // 10.21: The Falafels' answer, Team 1's answer
const crSave = () => store.set("sh_crCfg", CR.cfg);
const crMult = r => { const n = CR.cfg.rounds; return n >= 4 ? (r === n - 1 ? 3 : r === n - 2 ? 2 : 1) : (r === n - 1 ? 2 : 1); };
const crOther = k => 1 - k;
const crSnd = k => { try{ Snd[k](); }catch(e){} };
const crPick = a => a[Math.floor(Math.random() * a.length)];
const crName = k => CR.cfg.teams[k];
const crLater = (fn, ms) => { const t = setTimeout(fn, ms); CR.tm.push(t); return t; };
const crClear = () => { CR.tm.forEach(clearTimeout); CR.tm = []; };
const CR_NUM = ["Round one", "Round two", "Round three", "Round four", "Round five", "Round six"];

/* ---------- the host's voice ---------- */
let crVoice = null;
function crPickVoice(){ try{ const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); crVoice = vs.find(v => /Daniel|Google UK English Male|Alex|Aaron|Arthur/i.test(v.name)) || vs.find(v => /en-GB/i.test(v.lang)) || vs[0] || null; }catch(e){} }
try{ if(window.speechSynthesis){ crPickVoice(); speechSynthesis.addEventListener("voiceschanged", crPickVoice); } }catch(e){}
function crSay(text, queue){ CR.host = queue && CR.host ? CR.host + " " + text : text; CR.talk = true; crHostPaint();
  const done = () => { CR.talk = false; crHostPaint(); };
  if(!CR.cfg.voice || !S.sound || !window.speechSynthesis){ crLater(done, 1600); return; }
  try{ if(!queue) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/\.\.\./g, ",")); if(crVoice) u.voice = crVoice; u.rate = 1.04; u.pitch = 1;
    u.onend = done; u.onerror = done; speechSynthesis.speak(u); }catch(e){ crLater(done, 1600); } }
const crHush = () => { try{ speechSynthesis.cancel(); }catch(e){} CR.talk = false; };
function crHostPaint(){ const h = $("#crHost"); if(!h) return; h.classList.toggle("talk", CR.talk); const t = $("#crHostTxt"); if(t) t.textContent = CR.host; }

function crDeal(n){ const seen = new Set(store.get("sh_crSeen", [])); let fresh = CRQ.map((_, i) => i).filter(i => !seen.has(CRQ[i][0]));
  if(fresh.length < n){ seen.clear(); fresh = CRQ.map((_, i) => i); }
  const out = teShuf(fresh).slice(0, n); out.forEach(i => seen.add(CRQ[i][0])); store.set("sh_crSeen", [...seen]); return out; }
function crTurn(qi, found){ const items = CRQ[qi][1].map(([a, p, alt]) => ({a, p, alt:alt || []}));
  const t = TER.Turn({items, lives:0, norm:ansNorm, lev}); if(found) t.found = found.slice(); return t; }

/* ---------- the flow ---------- */
function crStart(){ CR.cfg.teams = CR.cfg.teams.map((n, i) => String(n).trim() || "Team " + (i + 1)); crSave();
  stopSiu(); try{ Snd.unlock(); }catch(e){}
  CR.st = {qs:crDeal(CR.cfg.rounds), r:0, scores:[0, 0]}; CR.hist = []; crRound(); }
function crRound(){ const s = CR.st; crClear(); s.t = crTurn(s.qs[s.r]); s.stage = "face"; s.face = [null, null]; s.ans = null; s.ctl = null; s.bank = 0; s.strikes = 0; s.win = null;
  s.own = s.t.items.map(() => null); CR.phase = "play"; CR.msg = null; CR.rev = null; CR.busy = false; CR.pend = null; crCount(); }
/* "Round N", then 3, 2, 1, then the question */
function crCount(){ const s = CR.st, m = crMult(s.r), last = s.r + 1 >= s.qs.length;
  CR.cd = 4; crRender();
  crSay(`${CR_NUM[s.r] || "Round " + (s.r + 1)}${last ? ", the final round" : ""}${m > 1 ? `. ${m === 2 ? "Double" : "Triple"} points!` : "."}`);
  const step = n => { CR.cd = n; const o = $("#crCdN"); if(o){ o.textContent = n; o.classList.remove("go"); void o.offsetWidth; o.classList.add("go"); }
    if(n > 0){ crSnd("tick"); crLater(() => step(n - 1), 900); }
    else { crSnd("chime"); CR.cd = 0; CR.qAnim = true; crRender();
      crSay(`We asked one hundred people. ${CRQ[s.qs[s.r]][0]}.`);
      crSay(crPick(["Face-off! One player from each team. Who's first?", "Face-off! First to buzz gets to answer.", "Face-off time. One from each team, step up."]), true); } };
  crLater(() => step(3), 1500); }
const crSnap = () => { const s = CR.st; CR.hist.push(JSON.stringify(Object.assign({}, s, {t:undefined, found:s.t.found, wrong:s.t.wrong}))); if(CR.hist.length > 60) CR.hist.shift(); };
function crUndo(){ const j = CR.hist.pop(); if(!j || CR.busy) return; const o = JSON.parse(j); o.t = crTurn(o.qs[o.r], o.found); o.t.wrong = o.wrong || []; delete o.found; delete o.wrong; clearInterval(CR.rev); CR.rev = null; CR.st = o; CR.phase = "play"; CR.msg = null; crHush();   // 10.21: undo also stops Show the rest
  CR.host = "Let's try that again."; crRender(); }
/* who answers now: in the face-off the host picks (s.ans), in play the team in control, in a steal the other team */
const crWho = () => { const s = CR.st; return s.stage === "play" ? s.ctl : s.stage === "steal" ? crOther(s.ctl) : s.ans; };

function crGuess(text){ const s = CR.st, who = crWho(); if(CR.busy || CR.cd) return;
  if(who == null){ CR.msg = {k:"info", t:"Pick who is answering first."}; crRender(); return; }
  const raw = String(text || "").trim(); if(!raw) return;
  CR.busy = true; CR.pend = raw; CR.msg = null; crRender(); crSay(crPick(["Survey says...", "Survey says...", "Let's see if the crowd agrees...", "Is it up there?"]));
  [0, 280, 560, 840].forEach(ms => crLater(() => crSnd("tap"), ms));
  crLater(() => { CR.busy = false; CR.pend = null;
    const r = s.t.guess(raw);
    if(r.k === "right") return crHit(r.i[0], who, raw);
    if(r.k === "dup"){ CR.msg = {k:"info", t:`"${raw}" is already on the board.`}; crSay("That one's already up there. Give me another."); crRender(); return; }
    if(r.k === "vague"){ CR.msg = {k:"info", t:`"${raw}" could be more than one answer.`}; crSay("Can you be more specific?"); crRender(); return; }
    if(r.k === "empty"){ crRender(); return; }
    crMiss(who, raw); }, 1250); }
function crHit(i, who, raw){ const s = CR.st; crSnap(); if(!s.t.found[i]) s.t.give(i); s.own[i] = who;
  const it = s.t.items[i], pts = it.p * crMult(s.r); s.bank += pts; crSnd("rise"); CR.flash = i; CR.msg = {k:"ok", t:`${raw ? `"${raw}": ` : ""}${it.a}, ${it.p}`};
  let line = i === 0 ? crPick(["Number one answer!", "Top answer!", "That's the number one answer!"]) : crPick(["Good answer!", "Yes! It's up there.", "The crowd agrees!", "Nice!"]) + ` ${it.a}, ${it.p}.`;
  if(s.stage === "face"){ s.face[who] = i;
    const o = s.face[crOther(who)];
    if(i === 0 || o != null){ const w = o == null || o === -1 || i < o ? who : crOther(who); s.stage = "choose"; s.ctl = w; s.ans = null;
      line += ` ${crName(w)} win the face-off. Play, or pass?`; }
    else { s.ans = crOther(who); line += ` ${crName(s.ans)}, can you beat it?`; } }
  else if(s.stage === "steal"){ crSay(line + ` ${crName(crOther(s.ctl))} steal it!`); crWin(crOther(s.ctl), true); return; }
  if(s.t.found.every(Boolean)){ crSay(line + " You cleared the board!"); crWin(s.ctl, true); return; }
  crSay(line); crRender(); }
function crMiss(who, raw){ const s = CR.st; crSnap(); crSnd("buzz"); CR.msg = {k:"bad", t:raw ? `"${raw}" isn't on the board.` : "No answer."};
  if(s.stage === "face"){ s.face[who] = -1; const o = s.face[crOther(who)];
    if(o == null){ s.ans = crOther(who); crSay(`Not up there. ${crName(s.ans)}, here's your chance.`); }
    else if(o === -1){ s.face = [null, null]; s.ans = null; CR.msg = {k:"bad", t:"Both missed. Next player from each team, same question."}; crSay("Nobody got it. Next two players, same question."); }
    else { s.stage = "choose"; s.ctl = crOther(who); s.ans = null; crSay(`Not up there. ${crName(s.ctl)} win the face-off. Play, or pass?`); }
    crX(1); return; }
  if(s.stage === "steal"){ crX(1); crSay(`No! ${crName(s.ctl)} keep the points.`); crWin(s.ctl, true); return; }
  s.strikes++; crX(s.strikes);
  if(s.strikes >= 3){ if(CR.cfg.steal){ s.stage = "steal"; CR.msg = {k:"bad", t:`Three strikes. ${crName(crOther(s.ctl))} can steal with one answer.`};
      crSay(`Three strikes! ${crName(crOther(s.ctl))}, put your heads together. One answer to steal ${s.bank} points.`); }
    else { crSay(`Three strikes. ${crName(crOther(s.ctl))} take the points.`); crWin(crOther(s.ctl), true); return; } }
  else crSay(["", "Strike one!", "Strike two! One more and they can steal."][s.strikes]);
  crRender(); }
function crX(n){ CR.x = n; crRender(); const o = $("#crX"); if(!o) return; o.hidden = false; o.innerHTML = Array.from({length:n}, () => "<b>✕</b>").join("");
  clearTimeout(CR.xT); CR.xT = setTimeout(() => { const e = $("#crX"); if(e) e.hidden = true; }, 1100); }
function crWin(k, said){ const s = CR.st; s.win = k; s.scores[k] += s.bank; s.stage = "won"; crSnd("fanfare"); if(!said) crSay(`${crName(k)} take ${s.bank} points!`); else crSay(`That's ${s.bank} points for ${crName(k)}.`, true); crRender(); }
function crChoose(play){ const s = CR.st; crSnap(); if(!play) s.ctl = crOther(s.ctl); s.stage = "play"; s.strikes = 0; CR.msg = null;
  crSay(`${crName(s.ctl)} are playing. ${crPick(["Give me your first answer.", "Let's go down the line.", "Clear the board and the points are yours."])}`); crRender(); }
function crRevealRest(){ const s = CR.st; clearInterval(CR.rev); crSay("Let's see what else the crowd said.");
  CR.rev = setInterval(() => { const i = s.t.found.findIndex(f => !f);
  if(i < 0 || CR.phase !== "play"){ clearInterval(CR.rev); CR.rev = null; crRender(); return; } s.t.found[i] = true; s.own[i] = -1; CR.flash = i; crSnd("flip"); crRender(); }, 750); crRender(); }
function crNext(){ const s = CR.st; clearInterval(CR.rev); CR.hist = []; if(s.r + 1 >= s.qs.length){ CR.phase = "over"; confetti(); playWinSiu();
    const w = s.scores[0] === s.scores[1] ? -1 : s.scores[0] > s.scores[1] ? 0 : 1; crSay(w < 0 ? "It's a tie! What a game." : `${crName(w)} win the game with ${s.scores[w]} points! Congratulations!`); crRender(); return; }
  s.r++; crRound(); }

/* ---------- screens ---------- */
function crEnter(){ if(S.mode === "crowd") return; S.mode = "crowd"; document.body.classList.add("crmode"); }
function crLeave(){ if(S.mode !== "crowd") return; crClear(); crHush(); clearInterval(CR.rev); stopSiu(); try{ stopConfetti(); }catch(e){} CR.phase = "setup"; S.mode = null; document.body.classList.remove("crmode"); $("#cro").hidden = true; }
function crShow(){ crEnter(); ["#titleScreen", "#setup", "#game", "#scores"].forEach(s => { const e = $(s); if(e) e.hidden = true; });
  CR.phase = "setup"; $("#cro").hidden = false; crRender(); window.scrollTo(0, 0); }
const crTeam = k => esc(CR.cfg.teams[k]);
function crSetup(){ const c = CR.cfg;
  return `<div class="crsetup"><h1 class="crlogo">The Crowd <span>Says</span></h1>
    <p class="crlead">We asked the crowd. Can your team guess what they said? Two teams, and the TV hosts. Type what people say here, or open a party and each team answers on its phone.</p>
    <div class="crpanel"><h3>Teams</h3>${c.teams.map((t, i) => `<input class="crin crt${i}" data-crt="${i}" value="${esc(t)}" maxlength="24" aria-label="Team ${i + 1} name">`).join("")}</div>
    <div class="crpanel"><h3>Rounds</h3><div class="crseg">${[3, 4, 5, 6].map(n => `<button data-crr="${n}" aria-pressed="${c.rounds === n}">${n}</button>`).join("")}</div>
      <p class="crnote">The last round counts triple and the one before it double${c.rounds < 4 ? " (with 3 rounds, only the last is doubled)" : ""}.</p>
      <h3>Steal after three strikes</h3><div class="crseg"><button data-crs="1" aria-pressed="${c.steal}">On</button><button data-crs="0" aria-pressed="${!c.steal}">Off</button></div>
      <h3>Host voice</h3><div class="crseg"><button data-crv="1" aria-pressed="${c.voice}">On</button><button data-crv="0" aria-pressed="${!c.voice}">Off</button></div>
      <p class="crnote">The host reads everything out loud in your browser's own voice. Sound off mutes it too.</p></div>
    <div class="crbar"><button class="crb ghost" data-cra="home">Main menu</button><button class="crb go" data-cra="start">Start</button></div>
    <p class="crnote">${CRQ.length} questions. Points are estimates written for Sahra, not a real survey.</p></div>`; }
function crBoard(){ const s = CR.st, t = s.t, n = t.items.length, half = Math.ceil(n / 2), pre = CR.cd > 0;
  const cell = i => { const it = t.items[i], f = t.found[i], o = s.own[i], d = CR.qAnim ? ` style="animation-delay:${600 + i * 90}ms"` : "";
    return f ? `<div class="crc on ${o === 0 ? "k0" : o === 1 ? "k1" : "rv"}${CR.flash === i ? " new" : ""}"><span>${esc(it.a)}</span><b>${it.p}</b></div>`
      : `<button class="crc${CR.qAnim ? " pop" : ""}"${d} data-crg="${i}" title="Count this answer for whoever is answering" ${pre ? "disabled" : ""}><i>${i + 1}</i></button>`; };
  let h = `<div class="crgrid${pre ? " pre" : ""}" style="--rows:${half}">`; for(let i = 0; i < n; i++) h += cell(i); if(n % 2) h += `<div class="crc empty"></div>`;
  return h + `</div>`; }
function crTeams(){ const s = CR.st, who = CR.phase === "play" && !CR.cd ? crWho() : null;
  return [0, 1].map(k => `<div class="crteam k${k}${who === k ? " now" : ""}${s.ctl === k && ["play", "steal"].includes(s.stage) ? " ctl" : ""}"><span>${crTeam(k)}</span><b>${s.scores[k]}</b></div>`).join(""); }
const crHostHTML = () => `<div id="crHost" class="crhost${CR.talk ? " talk" : ""}"><div class="crmic" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p id="crHostTxt" aria-live="polite">${esc(CR.host)}</p></div>`;
function crQ(){ const s = CR.st, q = CRQ[s.qs[s.r]][0];
  if(CR.cd > 0) return `<h2 class="crq wait">Get ready...</h2>`;
  if(!CR.qAnim) return `<h2 class="crq">${esc(q)}</h2>`;
  return `<h2 class="crq">${q.split(" ").map((w, i) => `<span class="w" style="animation-delay:${i * 70}ms">${esc(w)}</span>`).join(" ")}</h2>`; }
function crPlay(){ const s = CR.st, who = crWho(), m = crMult(s.r), lock = CR.busy || CR.cd > 0;
  let ctrl = "";
  if(CR.cd > 0) ctrl = "";
  else if(s.stage === "face") ctrl = `<p class="crstep">Face-off: one player from each team. Whoever buzzes first answers.</p>
      <div class="crseg crwho">${[0, 1].map(k => `<button data-crw="${k}" aria-pressed="${s.ans === k}" ${s.face[k] != null || lock ? "disabled" : ""}>${crTeam(k)} answers</button>`).join("")}</div>`;
  else if(s.stage === "choose") ctrl = `<p class="crstep">${crTeam(s.ctl)} won the face-off. Play or pass?</p>
      <div class="crbar"><button class="crb go" data-cra="play">Play</button><button class="crb" data-cra="pass">Pass to ${crTeam(crOther(s.ctl))}</button></div>`;
  else if(s.stage === "play") ctrl = `<p class="crstep">${crTeam(s.ctl)} are playing. <span class="crstrikes">${[0, 1, 2].map(i => `<i class="${i < s.strikes ? "on" : ""}">✕</i>`).join("")}</span></p>`;
  else if(s.stage === "steal") ctrl = `<p class="crstep">${crTeam(crOther(s.ctl))}: one answer to steal ${s.bank} points.</p>`;
  else if(s.stage === "won") ctrl = `<p class="crstep crwon">${crTeam(s.win)} win${CR.cfg.teams[s.win].endsWith("s") ? "" : "s"} the round: +${s.bank}</p>
      <div class="crbar">${s.t.found.every(Boolean) ? "" : `<button class="crb" data-cra="rest" ${CR.rev ? "disabled" : ""}>Show the rest</button>`}<button class="crb go" data-cra="next">${s.r + 1 >= s.qs.length ? "Final scores" : "Next round"}</button></div>`;
  const ask = !CR.cd && ["face", "play", "steal"].includes(s.stage) ? `<div class="crask"><input id="crIn" class="crin" autocomplete="off" placeholder="${who == null ? "Pick who answers" : "Type " + esc(ownerOf(CR.cfg.teams[who])) + " answer"}" ${who == null || lock ? "disabled" : ""}>
      <button class="crb go" data-cra="guess" ${who == null || lock ? "disabled" : ""}>Check</button><button class="crb bad" data-cra="miss" ${who == null || lock ? "disabled" : ""}>Wrong</button></div>` : "";
  const msg = CR.pend ? `<p class="crmsg crsays">Survey says... <b>"${esc(CR.pend)}"</b></p>` : CR.msg ? `<p class="crmsg ${CR.msg.k}">${esc(CR.msg.t)}</p>` : `<p class="crmsg"></p>`;
  const cd = CR.cd > 0 ? `<div class="crcd"><small>${CR_NUM[s.r] || "Round " + (s.r + 1)}${m > 1 ? ` · ${m === 2 ? "Double" : "Triple"} points` : ""}</small><b id="crCdN">${CR.cd > 3 ? "" : CR.cd}</b></div>` : "";
  return `${crHostHTML()}<div class="crhead"><small>Round ${s.r + 1} of ${s.qs.length}${m > 1 ? ` · <em>${m === 2 ? "Double" : "Triple"} points</em>` : ""}</small>${crQ()}</div>
    <div class="crmid"><div class="crbank"><small>Round points</small><b>${s.bank}</b></div>${crBoard()}</div>
    <div class="crteams">${crTeams()}</div>${ctrl}${ask}${msg}
    <div class="crfoot">${CR.hist.length && !CR.busy ? `<button class="crb ghost small" data-cra="undo">Undo</button>` : ""}</div>
    <div id="crX" class="crx" hidden></div>${cd}`; }
function crOver(){ const s = CR.st, w = s.scores[0] === s.scores[1] ? -1 : s.scores[0] > s.scores[1] ? 0 : 1;
  return `${crHostHTML()}<div class="crover"><small>Final scores</small><h2>${w < 0 ? "It's a tie!" : crTeam(w) + " win!"}</h2>
    <div class="crteams big">${crTeams()}</div>
    <div class="crbar"><button class="crb go" data-cra="again">Play again</button><button class="crb" data-cra="setup">New setup</button><button class="crb ghost" data-cra="home">Main menu</button></div></div>`; }
function crRender(){ const b = $("#crBody"); if(!b) return; b.innerHTML = CR.phase === "setup" ? crSetup() : CR.phase === "over" ? crOver() : crPlay(); CR.flash = null; CR.qAnim = false;
  const i = $("#crIn"); if(i && !i.disabled && matchMedia("(hover:hover) and (pointer:fine)").matches) i.focus({preventScroll:true}); }
$("#cro").addEventListener("click", e => {
  const r = e.target.closest("[data-crr]"); if(r){ CR.cfg.rounds = +r.dataset.crr; crSave(); crRender(); return; }
  const st = e.target.closest("[data-crs]"); if(st){ CR.cfg.steal = st.dataset.crs === "1"; crSave(); crRender(); return; }
  const vo = e.target.closest("[data-crv]"); if(vo){ CR.cfg.voice = vo.dataset.crv === "1"; crSave(); crRender(); if(CR.cfg.voice) crSay("Hello, and welcome to The Crowd Says!"); else crHush(); return; }
  const w = e.target.closest("[data-crw]"); if(w && !w.disabled){ CR.st.ans = +w.dataset.crw; CR.msg = null; crSay(`${crName(CR.st.ans)}, what do you say?`); crRender(); return; }
  const g = e.target.closest("[data-crg]"); if(g && !g.disabled){ const s = CR.st, who = crWho(); if(!["face", "play", "steal"].includes(s.stage) || CR.busy) return;
    if(who == null){ CR.msg = {k:"info", t:"Pick who is answering first."}; crRender(); return; } crHit(+g.dataset.crg, who, ""); return; }
  if(e.target.closest("#crHome")){ leaveAsk(CR.phase === "play", "The Crowd Says"); return; }
  const a = e.target.closest("[data-cra]"); if(!a || a.disabled) return; const k = a.dataset.cra;
  if(k === "start" || k === "again"){ stopSiu(); try{ stopConfetti(); }catch(e){} crStart(); }
  else if(k === "home") $("#crHome").click();
  else if(k === "setup"){ stopSiu(); crHush(); try{ stopConfetti(); }catch(e){} CR.phase = "setup"; crRender(); }
  else if(k === "guess"){ const i = $("#crIn"); if(i){ const v = i.value; i.value = ""; crGuess(v); } }
  else if(k === "miss"){ const who = crWho(); if(who != null && !CR.busy) crMiss(who, ""); }
  else if(k === "play") crChoose(true);
  else if(k === "pass") crChoose(false);
  else if(k === "rest") crRevealRest();
  else if(k === "next") crNext();
  else if(k === "undo") crUndo(); });
$("#cro").addEventListener("input", e => { const t = e.target.closest("[data-crt]"); if(t){ CR.cfg.teams[+t.dataset.crt] = t.value; crSave(); } });
$("#cro").addEventListener("keydown", e => { if(e.key === "Enter" && e.target.id === "crIn"){ e.preventDefault(); const v = e.target.value; e.target.value = ""; crGuess(v); } });
$("#modeCr").onclick = crShow;
