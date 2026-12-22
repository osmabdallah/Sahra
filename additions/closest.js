/* 10.17 (Osman: "a new game 'who is closest' ... not to show the answers before they are locked in ... like Fermi.gg ... multipliers for each round
   and an average in the end, the score will be the average multiple + each round won ... if something is smaller it's still a multiple, not 0.9x"):
   Who Is Closest? Every question is a number nobody knows. 2 to 6 teams guess in secret, and nothing about a guess shows until every team has locked in.
   - The multiple: how many times off, in either direction. Half the answer and double the answer are both 2×; spot on is 1×.
   - One round counts as 10× at most (WC_CAP), and so does no answer, so one wild guess can't sink the whole game.
   - The closest multiple wins the round. A tie gives it to both.
   - Final score: the average multiple, minus 1/rounds for each round won (0.1 each in a 10-round game), so winning every round takes off exactly 1
     and a perfect game is 0. Lowest score wins. Change wcScore() to weigh it differently.
   Secrecy: guesses live in WC.st.g only. The TV never draws them, the entry box hides what's typed (even how long it is), party phones get only their
   own team's guess, and the copy of the TV sent to the phones leaves the box empty (data-priv, see ptSnap in party.js).
   Questions: additions/closest-data.js. Reading "2.5 million": party/num.js. Setup is saved in sh_wcCfg, questions played in sh_wcSeen.
   To remove: delete this file, closest-data.js, party/num.js, the #wco section, the 10.17 CSS, the button and wcLeave() in showHome. */
const WC_CAP = 10;
const WC = {cfg:null, phase:"setup", st:null, open:null, typed:"", peek:false, err:"", tick:null, fresh:false, sig:""};
const WC_DEF = {teams:["Team 1", "Team 2"], rounds:10, topics:WC_TOPICS.map(t => t[0])};
WC.cfg = Object.assign({}, WC_DEF, store.get("sh_wcCfg", {}));
if(!Array.isArray(WC.cfg.teams) || WC.cfg.teams.length < 2) WC.cfg.teams = WC_DEF.teams.slice();
WC.cfg.topics = (Array.isArray(WC.cfg.topics) ? WC.cfg.topics : []).filter(k => WC_TOPICS.some(t => t[0] === k)); if(!WC.cfg.topics.length) WC.cfg.topics = WC_DEF.topics.slice();
const wcSave = () => store.set("sh_wcCfg", WC.cfg);
const wcSnd = k => { try{ Snd[k](); }catch(e){} };
const wcNames = () => WC.cfg.teams.map((n, i) => String(n).trim() || "Team " + (i + 1));
const wcCol = k => PT_COLORS[k % 6];

/* ---------- the sums ---------- */
const wcMult = (g, a) => g >= a ? g / a : a / g;
const wcX = m => m >= 100 ? numShow(Math.round(m)) + "×" : m === 1 ? "1×" : (m < 1.005 ? "1.00" : m.toFixed(m >= 10 ? 1 : 2)) + "×";
const wcUnit = (v, u) => u === "$" || u === "€" ? u + numShow(v) : `${numShow(v)}${u ? " " + u : ""}`;
const wcWins = k => WC.st.hist.filter(h => h.win.includes(k)).length;
const wcAvg = k => { const h = WC.st.hist; return h.length ? h.reduce((s, r) => s + r.count[k], 0) / h.length : null; };
const wcBonus = () => 1 / WC.st.n;
const wcScore = k => { const a = wcAvg(k); return a == null ? null : Math.max(0, Math.round((a - wcWins(k) * wcBonus()) * 100) / 100); };
const wcNum = v => v == null ? "–" : v.toFixed(2);
const wcRank = () => wcNames().map((_, k) => k).sort((a, b) => wcScore(a) - wcScore(b));

/* ---------- the flow ---------- */
const wcPool = () => { const on = new Set(WC.cfg.topics); return WCQ.map((q, i) => i).filter(i => on.has(WCQ[i][0])); };
function wcPick(avoid){ let seen = new Set(store.get("sh_wcSeen", [])); const pool = wcPool().filter(i => !avoid.includes(i));
  let fresh = pool.filter(i => !seen.has(WCQ[i][1])); if(!fresh.length){ pool.forEach(i => seen.delete(WCQ[i][1])); fresh = pool; } if(!fresh.length) fresh = WCQ.map((_, i) => i).filter(i => !avoid.includes(i));
  const i = fresh[Math.floor(Math.random() * fresh.length)]; seen.add(WCQ[i][1]); store.set("sh_wcSeen", [...seen]); return i; }
function wcStart(){ WC.cfg.teams = wcNames(); wcSave(); stopSiu(); try{ Snd.unlock(); }catch(e){}
  WC.st = {n:WC.cfg.rounds, r:0, used:[], hist:[], g:[], stage:"ask"}; WC.phase = "play"; wcAsk(); }
function wcAsk(){ const s = WC.st; clearInterval(WC.tick); s.q = wcPick(s.used); s.used.push(s.q); s.g = WC.cfg.teams.map(() => null); s.in = s.g.map(() => false); s.stage = "ask"; s.sure = false; WC.open = null; WC.typed = ""; WC.err = ""; wcRender(); }
const wcQ = () => WCQ[WC.st.q];
/* lock a team's guess in. Returns what went wrong, or "" */
function wcLock(k, text){ const s = WC.st; if(!s || WC.phase !== "play" || s.stage !== "ask") return "Too late, this round is closed."; const v = numRead(text, wcQ()[3]);
  if(v == null) return "Type a number above zero, like 1200 or 2.5 million.";
  s.g[k] = v; wcIn(k); if(s.g.every(g => g != null)) wcCount(); else wcRender(); return ""; }
function wcIn(k){ const s = WC.st; s.in[k] = true; s.sure = false; if(WC.open === k){ WC.open = null; WC.typed = ""; WC.err = ""; WC.peek = false; } wcSnd("blip"); }
function wcChange(k){ const s = WC.st; if(!s || s.stage !== "ask") return; s.g[k] = null; s.in[k] = false; wcRender(); }
/* For devices that share one game by replaying the same actions, where a guess must not be part of an action until everyone is in:
   wcLockHidden(k) marks a team as locked in without its number, and wcSetGuesses({team: text}) then fills in every number at once and starts the
   3-2-1. A team that is missing, or whose text isn't a number, counts as no guess. */
function wcLockHidden(k){ const s = WC.st; if(!s || WC.phase !== "play" || s.stage !== "ask" || !(k in s.in)) return; wcIn(k); wcRender(); }
function wcSetGuesses(all){ const s = WC.st; if(!s || WC.phase !== "play" || s.stage !== "ask") return; const u = wcQ()[3], g = s.g.map((v, k) => all[k] != null ? numRead(all[k], u) : v);
  if(g.every(v => v == null)) return; s.g = g; s.in = g.map(v => v != null); wcCount(); }
function wcCount(){ const s = WC.st; WC.open = null; WC.typed = ""; WC.err = ""; s.stage = "count"; s.cd = 3; wcSnd("tap"); wcRender(); clearInterval(WC.tick);
  WC.tick = setInterval(() => { s.cd--; if(s.cd > 0){ wcSnd("tap"); wcRender(); return; } clearInterval(WC.tick); wcReveal(); }, 800); }
function wcReveal(){ const s = WC.st, a = wcQ()[2], mult = s.g.map(g => g == null ? null : wcMult(g, a)), best = Math.min(...mult.filter(m => m != null));
  s.hist.push({q:s.q, g:s.g.slice(), mult, count:mult.map(m => m == null ? WC_CAP : Math.min(m, WC_CAP)), win:mult.map((m, k) => m != null && m - best < 1e-9 ? k : -1).filter(k => k >= 0)});
  s.stage = "show"; WC.fresh = true; wcSnd(best < 1.1 ? "rise" : "chime"); wcRender(); }
function wcNext(){ const s = WC.st; if(s.stage !== "show") return; if(s.r + 1 >= s.n){ WC.phase = "over"; confetti(); playWinSiu(); wcRender(); window.scrollTo(0, 0); return; } s.r++; wcAsk(); }

/* ---------- screens ---------- */
function wcEnter(){ if(S.mode === "closest") return; S.mode = "closest"; document.body.classList.add("wcmode"); }
function wcLeave(){ if(S.mode !== "closest") return; clearInterval(WC.tick); stopSiu(); try{ stopConfetti(); }catch(e){} WC.phase = "setup"; WC.st = null; S.mode = null; document.body.classList.remove("wcmode"); $("#wco").hidden = true; }
function wcShow(){ wcEnter(); ["#titleScreen", "#setup", "#game", "#scores"].forEach(s => { const e = $(s); if(e) e.hidden = true; });
  WC.phase = "setup"; $("#wco").hidden = false; wcRender(); window.scrollTo(0, 0); }
/* the tape: a log ruler with the answer in the middle. 10 times off sits near either end */
const wcPos = r => 50 + 46 * Math.max(-1, Math.min(1, Math.log10(r)));
const WC_TAPE = (() => { let t = ""; const add = (r, c, l) => { t += `<i class="${c}" style="left:${wcPos(r).toFixed(2)}%">${l ? `<b>${l}</b>` : ""}</i>`; };
  [1.2, 1.4, 1.6, 1.8, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(v => { const big = v === 2 || v === 5 || v === 10; [1 / v, v].forEach(r => add(r, big ? "big" : "", big ? v + "×" : "")); }); return t; })();
const wcTape = mid => `<div class="wctape"><span class="wcticks" aria-hidden="true">${WC_TAPE}</span>${mid}</div>`;
function wcSetup(){ const c = WC.cfg, n = {}; WCQ.forEach(q => n[q[0]] = (n[q[0]] || 0) + 1); const b = 1 / c.rounds;
  return `<div class="wcsetup"><h1 class="wclogo">Who Is Closest?</h1>
    <p class="wclead">Every answer is a number nobody knows. Teams guess in secret, and the guesses only show once everyone has locked in.</p>
    <div class="wcpanels">
      <div class="wcpanel wcteams"><h3>Teams</h3>${c.teams.map((t, i) => `<input class="wcin" style="--tc:${wcCol(i)}" data-wct="${i}" value="${esc(t)}" maxlength="20" aria-label="Team ${i + 1} name">`).join("")}
        <div class="wcseg"><button data-wca="rmteam" ${c.teams.length <= 2 ? "disabled" : ""}>Remove team</button><button data-wca="addteam" ${c.teams.length >= 6 ? "disabled" : ""}>Add team</button></div></div>
      <div class="wcpanel wchow"><h3>Rounds</h3><div class="wcseg">${[5, 10, 15, 20].map(v => `<button data-wcr="${v}" aria-pressed="${c.rounds === v}">${v}</button>`).join("")}</div>
        <h3>Scoring</h3><ul><li>Each guess scores how many times off it is. Half or double the answer are both <b>2×</b>. Spot on is <b>1×</b>.</li>
        <li>Your score is your average, and each round you win takes <b>${+b.toFixed(3)}</b> off it.</li><li>The lowest score wins. One round counts as ${WC_CAP}× at most.</li></ul></div>
      <div class="wcpanel wctopics"><h3>Topics</h3><div class="wcseg">${WC_TOPICS.map(([k, t]) => `<button data-wctp="${k}" aria-pressed="${c.topics.includes(k)}">${esc(t)} <small>${n[k] || 0}</small></button>`).join("")}</div></div></div>
    <div class="wcbar"><button class="wcb ghost" data-wca="home">Main menu</button><button class="wcb go" data-wca="start">Start</button></div></div>`; }
function wcRow(k){ const s = WC.st, nm = esc(wcNames()[k]), a = wcQ()[2], u = wcQ()[3], locked = s.in[k]; let mid, res = "";
  if(s.stage === "show"){ const h = s.hist[s.hist.length - 1], m = h.mult[k], win = h.win.includes(k);
    if(m == null){ mid = `<span class="wcst">No guess</span>`; res = `<b>${WC_CAP}×</b><small>no guess</small>`; }
    else { const p = wcPos(h.g[k] / a), low = h.g[k] < a, w = Math.abs(p - 50);
      mid = `<span class="wcrod${low ? " low" : ""}" style="left:${Math.min(p, 50).toFixed(2)}%;width:${w.toFixed(2)}%"></span><span class="wcpin" style="left:${p.toFixed(2)}%"></span><span class="wcval${p > 50 ? " r" : ""}" style="${p > 50 ? `right:${(100 - p).toFixed(2)}%` : `left:${p.toFixed(2)}%`}">${esc(wcUnit(h.g[k], u))}</span>`;
      res = `<b>${wcX(m)}</b><small>${m === 1 ? "spot on" : low ? "too low" : "too high"}${m > WC_CAP ? `, counts as ${WC_CAP}×` : ""}</small>`; }
    return `<div class="wcrow${win ? " best" : ""}" style="--tc:${wcCol(k)}"><span class="wcname">${nm}${win ? "<em>Closest</em>" : ""}</span><span class="wctrack">${mid}</span><span class="wcres">${res}</span></div>`; }
  const cap = ptOnCap(k), cls = locked ? " in" : "";
  if(locked) mid = `<span class="wcst ok">Locked in</span>`;
  else if(WC.open === k) mid = `<span class="wcst">Typing. Everyone else, look away.</span>`;
  else if(cap) mid = `<span class="wcst">${esc(cap)} is guessing on their phone</span>`;
  else mid = `<button class="wcb small" data-wco="${k}">Type a guess</button>`;
  if(locked && s.stage === "ask") res = `<button class="wcb ghost small" data-wcc="${k}">Change</button>`;
  return `<div class="wcrow${cls}" style="--tc:${wcCol(k)}"><span class="wcname">${nm}</span><span class="wctrack">${mid}</span><span class="wcres">${res}</span></div>`; }
const ptOnCap = k => { const c = typeof PT !== "undefined" && PT.on ? ptCapOf(k) : null; return c ? c.name : ""; };
function wcEntry(){ const k = WC.open; if(k == null) return ""; const u = wcQ()[3], v = numRead(WC.typed, u);
  return `<div class="wcentry" style="--tc:${wcCol(k)}"><label for="wcIn">${esc(wcNames()[k])}, your guess${u ? ` <small>in ${esc(u)}</small>` : ""}</label>
    <div class="wceline"><input id="wcIn" class="wcin${WC.peek ? " peek" : ""}" data-priv autocomplete="off" autocorrect="off" spellcheck="false" inputmode="text" value="${esc(WC.typed)}" placeholder="Hidden while you type"><button class="wcb go" data-wca="lock">Lock in</button></div>
    <div class="wcseg"><button data-wca="peek" aria-pressed="${WC.peek}">${WC.peek ? "Hide it" : "Show it"}</button><button data-wca="close">Cancel</button></div>
    <p class="wcerr" role="status">${WC.err ? esc(WC.err) : WC.peek && v != null ? `That's ${esc(wcUnit(v, u))}` : "You can type 1200, 10k or 2.5 million."}</p></div>`; }
function wcBoard(end){ const s = WC.st, last = s.hist.length;
  return `<div class="wcscores">${wcNames().map((n, k) => `<div style="--tc:${wcCol(k)}"><span>${esc(n)}</span><b>${last ? wcNum(wcScore(k)) : "–"}</b><small>${last ? `average ${wcNum(wcAvg(k))}× · won ${wcWins(k)}` : "no rounds yet"}</small></div>`).join("")}</div>`; }
function wcPlay(){ const s = WC.st, q = wcQ(), show = s.stage === "show", left = s.in.filter(x => !x).length, any = left > 0 && left < s.in.length;
  const mid = show ? `<strong class="wcans">${esc(wcUnit(q[2], q[3]))}</strong>` : s.stage === "count" ? `<strong class="wcans cd">${s.cd}</strong>` : `<strong class="wcans">?</strong>`;
  const bar = show ? `<button class="wcb go" data-wca="next">${s.r + 1 >= s.n ? "Final scores" : "Next question"}</button>`
    : s.stage === "ask" ? `${any && WC.open == null ? `<button class="wcb${s.sure ? " bad" : ""}" data-wca="force">${s.sure ? `Tap again: no guess counts as ${WC_CAP}×` : `Go without the ${left === 1 ? "last team" : `other ${left} teams`}`}</button>` : ""}<button class="wcb ghost" data-wca="swap" title="Put a new question in place of this one">Swap question</button>` : "";
  return `<div class="wchead"><small>Question ${s.r + 1} of ${s.n}</small><h2>${esc(q[1])}</h2></div>
    <div class="wcgauge${show ? " show" : ""}${WC.fresh ? " fresh" : ""}">
      <div class="wctaperow"><span class="wcside lo">Too low</span>${wcTape(mid)}<span class="wcside hi">Too high</span></div>
      <p class="wcnote">${show ? esc(q[4]) : ""}</p>
      <div class="wcrows">${wcNames().map((_, k) => wcRow(k)).join("")}</div></div>
    ${wcEntry()}<div class="wcbar">${bar}</div>
    <h3 class="wcsh">Score so far <small>lowest wins</small></h3>${wcBoard()}`; }
function wcOver(){ const s = WC.st, r = wcRank(), top = wcScore(r[0]), w = r.filter(k => wcScore(k) === top), nm = wcNames();
  let best = null; s.hist.forEach(h => h.mult.forEach((m, k) => { if(m != null && (!best || m < best.m)) best = {m, k, h}; }));
  return `<div class="wcover"><small>Final scores, lowest wins</small><h2>${w.length > 1 ? "It's a tie!" : `${esc(nm[w[0]])} win!`}</h2>
    <ol class="wcfinal">${r.map(k => `<li style="--tc:${wcCol(k)}" class="${w.includes(k) ? "best" : ""}"><span>${esc(nm[k])}</span><small>average ${wcNum(wcAvg(k))}×, ${wcWins(k) ? `minus ${wcNum(wcWins(k) * wcBonus())} for ${wcWins(k)} ${wcWins(k) === 1 ? "round" : "rounds"} won` : "no rounds won"}</small><b>${wcNum(wcScore(k))}</b></li>`).join("")}</ol>
    ${best ? `<p class="wcbest">Best guess of the game: ${esc(nm[best.k])}, ${wcX(best.m)}, on "${esc(WCQ[best.h.q][1])}" They said ${esc(wcUnit(best.h.g[best.k], WCQ[best.h.q][3]))}. It's ${esc(wcUnit(WCQ[best.h.q][2], WCQ[best.h.q][3]))}.</p>` : ""}
    <div class="wcbar"><button class="wcb go" data-wca="again">Play again</button><button class="wcb" data-wca="setup">New setup</button><button class="wcb ghost" data-wca="home">Main menu</button></div></div>`; }
function wcRender(){ const b = $("#wcBody"); if(!b) return; b.innerHTML = WC.phase === "setup" ? wcSetup() : WC.phase === "over" ? wcOver() : wcPlay(); WC.fresh = false;
  const i = $("#wcIn"); if(i){ i.focus({preventScroll:true}); i.setSelectionRange(i.value.length, i.value.length); } }

$("#wco").addEventListener("click", e => { const t = e.target, s = WC.st;
  const tp = t.closest("[data-wctp]"); if(tp){ const on = new Set(WC.cfg.topics), k = tp.dataset.wctp; on.has(k) ? on.delete(k) : on.add(k); if(on.size) WC.cfg.topics = WC_TOPICS.map(x => x[0]).filter(x => on.has(x)); wcSave(); wcRender(); return; }
  const rd = t.closest("[data-wcr]"); if(rd){ WC.cfg.rounds = +rd.dataset.wcr; wcSave(); wcRender(); return; }
  const o = t.closest("[data-wco]"); if(o && s && s.stage === "ask"){ WC.open = +o.dataset.wco; WC.typed = ""; WC.err = ""; WC.peek = false; wcRender(); const i = $("#wcIn"); if(i) i.scrollIntoView({block:"nearest"}); return; }
  const c = t.closest("[data-wcc]"); if(c){ wcChange(+c.dataset.wcc); return; }
  if(t.closest("#wcHome")){ leaveAsk(WC.phase === "play", "Who Is Closest?"); return; }
  const a = t.closest("[data-wca]"); if(!a || a.disabled) return; const k = a.dataset.wca;
  if(k === "start" || k === "again"){ stopSiu(); try{ stopConfetti(); }catch(x){} wcStart(); window.scrollTo(0, 0); }
  else if(k === "home") $("#wcHome").click();
  else if(k === "setup"){ stopSiu(); try{ stopConfetti(); }catch(x){} WC.phase = "setup"; wcRender(); }
  else if(k === "addteam" && WC.cfg.teams.length < 6){ WC.cfg.teams.push("Team " + (WC.cfg.teams.length + 1)); wcSave(); wcRender(); }
  else if(k === "rmteam" && WC.cfg.teams.length > 2){ WC.cfg.teams.pop(); wcSave(); wcRender(); }
  else if(k === "lock") wcTry();
  else if(k === "peek"){ if(e.isTrusted){ WC.peek = !WC.peek; wcRender(); } }   // only a real press on this screen, not a party phone's
  else if(k === "close"){ WC.open = null; WC.typed = ""; WC.err = ""; WC.peek = false; wcRender(); }
  else if(k === "swap" && s.stage === "ask") wcAsk();
  else if(k === "force" && s.stage === "ask"){ if(s.sure) wcCount(); else { s.sure = true; wcRender(); } }
  else if(k === "next") wcNext(); });
function wcTry(){ if(WC.open == null) return; const err = wcLock(WC.open, WC.typed); if(err){ WC.err = err; wcRender(); } }
$("#wco").addEventListener("input", e => { const t = e.target.closest("[data-wct]"); if(t){ WC.cfg.teams[+t.dataset.wct] = t.value; wcSave(); return; }
  if(e.target.id === "wcIn"){ WC.typed = e.target.value; WC.err = ""; const p = $("#wco .wcerr"), v = numRead(WC.typed, wcQ()[3]); if(p) p.textContent = WC.peek && v != null ? `That's ${wcUnit(v, wcQ()[3])}` : "You can type 1200, 10k or 2.5 million."; } });
$("#wco").addEventListener("keydown", e => { if(e.key === "Enter" && e.target.id === "wcIn"){ e.preventDefault(); WC.typed = e.target.value; wcTry(); } });
$("#modeWc").onclick = wcShow;
