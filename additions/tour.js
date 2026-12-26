/* 10.3 (Osman: "people who click on games for the first time and the first time only get a guide that highlights a certain section then another"):
   first-time tours. The first time a game's setup or play screen opens on this device, the screen dims and a spotlight walks through its parts
   one at a time, with a short note and Back, Next and Skip (arrow keys and Esc work too). Seen tours are saved in sh_tours. The round "?" button
   at the bottom left replays the tour for the screen you're on.
   To add a step: add {el, t, d} to a tour below. el is a CSS selector or a function returning an element; leave it out for a centred card.
   Steps whose element isn't on screen are skipped. To remove: delete this file, the 10.3 Tour CSS and its line in apply.py. */
const TOURS = {
  "trivia-setup": [
    {t:"Welcome to Trivia Night", d:"Teams take turns picking a tile from the board. The clue opens big on the screen, and a right answer wins the tile's points. Highest score at the end wins."},
    {el:"#teamsPanel", t:"Your teams", d:"Name up to six teams. Playing solo? Each player can be a team of one."},
    {el:"#catPanel", t:"Pick six categories", d:"These become the six columns of the board. Browse the sections, search, or press Random 6. Mixes pull from several categories at once."},
    {el:() => { const o = $("#optFinal"); return o && o.closest(".panel, .sutiles, .suopts, details, section > div"); }, t:"House rules", d:"Lock in answers is on: the team on turn can type its answer before the reveal. Power-ups, wagers and a final question start off. Turn on what your group likes."},
    {el:"#start", t:"Start the game", d:"Put this screen on the TV, then press Start. Run the board from here, or open a party from the home screen and play from your phones."}],
  "trivia-play": [
    {el:"#board", t:"The board", d:"The team whose turn it is picks a tile. Bigger numbers are harder clues. Played tiles go dark."},
    {el:"#scores", t:"Scores", d:"After Reveal answer, tick right or wrong on the clue card and the points land here. An answer that was locked in is marked for you, and you can change it."}],
  "bid-setup": [
    {t:"Welcome to Bidding Wars", d:"Each lot shows only a title and its categories. Teams bid for the right to answer it. Win the bid and answer right to earn what you bid; get it wrong and you lose it."},
    {el:"#bidSetup .bwtiers", t:"Three tiers", d:"Lots come in Entry, Medium and Expert. Harder lots open at higher bids."},
    {el:"#bidSetup .sbteams", t:"Your teams", d:"Two to six teams. Each team gets a card with its money and bid buttons."},
    {el:() => { const p = document.querySelectorAll("#bidSetup .bwpanel"); return p[1]; }, t:"Rules", d:"Number of lots, the sold timer, raise amounts and extras like sealed bids and Hot Potato. The defaults are a good first game."},
    {el:"#bwStart", t:"Start the auction", d:"Press here when everyone is ready."}],
  "hs-setup": [
    {t:"Welcome to Hot Seat", d:"One team at a time sits in the hot seat and plays a streak of clues. The pot doubles with every right answer. Bank it to keep it, or risk it on the next clue. One wrong answer and the pot is gone."},
    {el:"#hsSetup .sbteams", t:"Your teams", d:"Two to six teams take turns in the seat."},
    {el:() => { const p = document.querySelectorAll("#hsSetup .hspanel"); return p[1]; }, t:"Rules", d:"Turns per team, a swap for a clue you don't like, passing the pot and more."},
    {el:"#hsStart", t:"Take a seat", d:"Press here to put the first team in the hot seat."}],
  "cr-setup": [
    {t:"Welcome to The Crowd Says", d:"We asked a crowd a question. Your job is to guess what they said. Two teams, and the TV is the host: it reads everything out and keeps score. One person types what players say, or each team answers on its phone in a party."},
    {el:"#cro .crpanel", t:"Your two teams", d:"Name the teams. They face off on every question."},
    {el:() => document.querySelectorAll("#cro .crpanel")[1], t:"Rounds and rules", d:"How many rounds (the last ones count double and triple), the steal after three strikes, and the host's voice."},
    {el:"#cro .crbar .go", t:"Start", d:"Each round opens with a 3, 2, 1 countdown, then the question."}],
  "cr-play": [
    {el:"#crHost", t:"Your host", d:"The host talks you through every step and reads it out loud."},
    {el:"#cro .crgrid", t:"The board", d:"Hidden answers, most popular first. If someone says a right answer the game didn't catch, tap that hidden answer to count it."},
    {el:"#cro .crwho", t:"Face-off", d:"One player from each team. Tap the team that buzzed first, then type what they said. The higher answer wins control: play it or pass it."},
    {el:"#cro .crask", t:"Type the answers", d:"Check asks the crowd. Wrong gives a strike without typing. Three strikes and the other team can steal the points with one answer."},
    {el:"#cro .crbank", t:"Round points", d:"Every answer found adds to the pot. Whoever wins the round takes it all."}],
  "tc-setup": [
    {t:"Welcome to Top Ten Clash", d:"Two teams, one top-ten list. Take turns naming one answer each: a right answer is a point, a wrong one is a strike. Most points after the last list wins."},
    {el:"#tco .tcpanel", t:"Your two teams", d:"Red and Blue by default. Give them better names."},
    {el:() => document.querySelectorAll("#tco .tcpanel")[1], t:"Lists and strikes", d:"How many lists, and how many strikes a team gets before it sits out a list."},
    {el:"#tco .tctopics", t:"Topics", d:"Pick only what your group knows: classic films and music, geography, football and more. Lists only come from the topics you leave on."},
    {el:"#tco .tcbar .go", t:"Start", d:"The team that starts swaps every list."}],
  "tc-play": [
    {el:"#tco .tchead", t:"The list", d:"A ranked top ten, or a Name ten list where any ten right answers will do. Say them in any order."},
    {el:"#tco .tcgrid", t:"The slots", d:"Right answers fill in with the team's colour. Tap a hidden slot to count an answer said out loud that the game didn't catch."},
    {el:"#tco .tcside.now", t:"Whose turn", d:"The glowing side is up. The X marks are strikes. Run out and your team sits out the rest of the list."},
    {el:"#tco .tcask", t:"Answer, Wrong or Skip", d:"Type the answer and press Check. Wrong is a strike. Skip passes with no strike, and if both teams skip, the list ends."},
    {el:"#tco .tcask .swap", t:"Swap list", d:"Nobody knows this list? Swap list puts a new one in its place. Any points on this list are taken back."}],
  "wc-setup": [
    {t:"Welcome to Who Is Closest?", d:"Every answer is a number nobody knows by heart. All teams guess in secret, then the guesses are shown together. The fewest times off wins."},
    {el:"#wco .wcteams", t:"Your teams", d:"Two to six teams. A team can be one person."},
    {el:"#wco .wchow", t:"Rounds and scoring", d:"Guess 50 when the answer is 100 and you're 2× off. Guess 200 and you're 2× off too. Your score is your average, with a little taken off for each round you win. Lowest wins."},
    {el:"#wco .wctopics", t:"Topics", d:"Questions only come from the topics you leave on."},
    {el:"#wco .wcbar .go", t:"Start", d:"With a party open, each team guesses on its own phone. Without phones, teams take turns typing here."}],
  "wc-play": [
    {el:"#wco .wchead", t:"The question", d:"Talk it over and work out a rough number. Being in the right area is what counts."},
    {el:"#wco .wcrows", t:"Guess in secret", d:"Type a guess here (it stays hidden) or on your team's phone. Nobody sees a number until every team has locked in. You can still change yours until then."},
    {el:"#wco .wctape", t:"The tape", d:"The answer lands in the middle. Every guess is measured by how many times too low or too high it was."},
    {el:"#wco .wcscores", t:"Scores", d:"Your average so far, with the rounds you've won taken off. Lowest wins."}],
  /* 10.23: no guide on the play screen, because the clock is running */
  "qz-setup": [
    {t:"Quickfire", d:"Everyone plays for themselves on their own phone. A question shows, then four answers open. Tap the right one before the others do."},
    {el:"#qzo .qzcats", t:"Choose a category", d:"Every question comes from the one you pick. Everything mixes them all."},
    {el:"#qzo .qzpanel", t:"Length and time", d:"A right answer is worth 1000 points on the spot and drops to 500 as time runs out. A wrong answer, or none, scores nothing."},
    {el:"#qzo .qzwho", t:"Players", d:"Every phone in the party is a player, whatever team it's in. People can join late."}]
};
const TR = {key:null, steps:[], i:0, seen:store.get("sh_tours", {})};
const trVis = s => { const e = typeof s === "string" ? $(s) : s; if(!e || e.hidden || !e.getClientRects().length) return false; const c = getComputedStyle(e); return c.visibility !== "hidden" && c.display !== "none"; };
/* which tour fits the screen on show now */
function trContext(){
  if(trVis("#setup")) return "trivia-setup";
  if(trVis("#game") && trVis("#board")) return "trivia-play";
  if(trVis("#bidSetup")) return "bid-setup";
  if(trVis("#hsSetup")) return "hs-setup";
  if(trVis("#cro")){ if($("#cro .crsetup")) return "cr-setup"; if($("#cro .crhead") && !CR.cd && CR.phase === "play") return "cr-play"; return null; }
  if(trVis("#tco")){ if($("#tco .tcsetup")) return "tc-setup"; if($("#tco .tchead") && TC.phase === "play") return "tc-play"; return null; }
  if(trVis("#wco")){ if($("#wco .wcsetup")) return "wc-setup"; if(WC.phase === "play" && WC.st.stage === "ask") return "wc-play"; return null; }
  if(trVis("#qzo")) return $("#qzo .qzsetup") ? "qz-setup" : null;
  return null; }
function trEl(st){ if(!st.el) return null; try{ const e = typeof st.el === "function" ? st.el() : $(st.el); return e && trVis(e) ? e : null; }catch(e){ return null; } }
function trStart(key){ const steps = (TOURS[key] || []).filter(st => !st.el || trEl(st)); if(!steps.length) return;
  TR.key = key; TR.steps = steps; TR.i = 0; let o = $("#tour");
  if(!o){ o = document.createElement("div"); o.id = "tour"; o.innerHTML = `<div class="tspot"></div><div class="tcard" role="dialog" aria-modal="true" aria-labelledby="tourT"><small id="tourN"></small><h3 id="tourT"></h3><p id="tourD"></p>
    <div class="trow"><button class="tbtn ghost" data-tr="skip">Skip</button><span></span><button class="tbtn ghost" data-tr="back">Back</button><button class="tbtn go" data-tr="next">Next</button></div></div>`;
    document.body.appendChild(o);
    o.addEventListener("click", e => { const b = e.target.closest("[data-tr]"); if(b) trGo(b.dataset.tr); }); }
  o.hidden = false; trShow(); }
function trShow(){ const st = TR.steps[TR.i], o = $("#tour"); if(!st || !o) return;
  $("#tourN").textContent = `${TR.i + 1} of ${TR.steps.length}`; $("#tourT").textContent = st.t; $("#tourD").textContent = st.d;
  o.querySelector("[data-tr=back]").hidden = TR.i === 0; o.querySelector("[data-tr=next]").textContent = TR.i === TR.steps.length - 1 ? "Got it" : "Next";
  const el = trEl(st); if(el) el.scrollIntoView({block:"center"});
  trPlace(); o.querySelector("[data-tr=next]").focus({preventScroll:true}); }
function trPlace(){ const o = $("#tour"); if(!o || o.hidden) return; const st = TR.steps[TR.i], el = st && trEl(st), sp = o.querySelector(".tspot"), cd = o.querySelector(".tcard");
  const W = innerWidth, H = innerHeight, pad = 8;
  if(!el){ o.classList.add("center"); sp.style.cssText = `left:${W / 2}px;top:${H / 2}px;width:0;height:0`; cd.style.cssText = ""; return; }
  o.classList.remove("center"); const r = el.getBoundingClientRect();
  const x = Math.max(4, r.left - pad), y = Math.max(4, r.top - pad), w = Math.min(W - 8, r.width + pad * 2), h = Math.min(H - 8, r.height + pad * 2);
  sp.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  const cw = Math.min(400, W - 24), chh = cd.offsetHeight || 190; let cx = Math.min(Math.max(12, x + w / 2 - cw / 2), W - cw - 12), cy;
  if(y + h + 14 + chh < H) cy = y + h + 14; else if(y - 14 - chh > 0) cy = y - 14 - chh;
  else { cy = Math.max(12, H - chh - 12); if(x + w + 14 + cw < W) cx = x + w + 14; else if(x - 14 - cw > 0) cx = x - 14 - cw; }
  cd.style.cssText = `left:${cx}px;top:${cy}px;width:${cw}px`; }
function trGo(a){ if(a === "next" && TR.i < TR.steps.length - 1){ TR.i++; trShow(); return; } if(a === "back" && TR.i > 0){ TR.i--; trShow(); return; } if(a === "back") return; trEnd(); }
function trEnd(){ if(TR.key){ TR.seen[TR.key] = 1; store.set("sh_tours", TR.seen); } TR.key = null; const o = $("#tour"); if(o) o.hidden = true; trHelp(); }
const trOn = () => !!TR.key;
/* show a tour the first time its screen appears; keep the "?" button in step with the screen */
let trT = null;
function trCheck(){ if(trT) return; trT = setTimeout(() => { trT = null; trHelp(); if(trOn()) return; const k = trContext(); if(k && !TR.seen[k]) trStart(k); }, 450); }
function trHelp(){ let b = $("#tourHelp"); const k = trContext();
  if(!b){ b = document.createElement("button"); b.id = "tourHelp"; b.type = "button"; b.textContent = "?"; b.title = "How this screen works"; b.setAttribute("aria-label", "Show the guide for this screen"); document.body.appendChild(b);
    b.onclick = () => { const k2 = trContext(); if(k2) trStart(k2); }; }
  b.hidden = !k || trOn(); if(b.hidden) return;
  b.hidden = b.hidden || !!($("#card") && !$("#card").hidden);   // 10.21: not over an open clue's buttons
  /* sit above any bar pinned to the bottom (setup bars, the score bar) so it never covers Main menu */
  let lift = 0; document.querySelectorAll(".sbbar, #scores, .crbar, .tcbar, .wcbar").forEach(e => { if(!trVis(e)) return; const r = e.getBoundingClientRect(); if(r.bottom >= innerHeight - 4 && r.left < 80) lift = Math.max(lift, innerHeight - r.top); });
  b.style.bottom = lift ? `${Math.round(lift + 10)}px` : ""; }
new MutationObserver(trCheck).observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:["hidden"]});
addEventListener("resize", () => { trPlace(); trHelp(); }); addEventListener("scroll", trPlace, true);
document.addEventListener("keydown", e => { if(!trOn()) return;
  if(e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); trEnd(); }
  else if(e.key === "ArrowRight" || e.key === "Enter"){ e.preventDefault(); e.stopPropagation(); trGo("next"); }
  else if(e.key === "ArrowLeft"){ e.preventDefault(); e.stopPropagation(); trGo("back"); } }, true);
