/* 10.20 Lock in, Trivia Night (Osman: "put in lock-in and then when you reveal answer you also reveal the locked-in answer and autoselect
   whether it was right or wrong but it can be changed then. Also let this be an option not something that is a must").
   - With "Lock in answers" on (Trivia Night setup, on by default), the clue card has a box for the team on turn. Lock in hides the answer
     ("Team 1 locked in") until Reveal answer. Then the card shows what the team said with ✓ Correct or ✕ Not quite, and a right answer gets
     its points ticked (the host can change the tick as always). A wrong answer gets no tick, so nothing is taken off unless the host chooses -.
   - Locking in is never needed: Reveal answer works the same with or without it, and the switch turns the box off.
   - In a party the box is the same on every device and the team's phone has it at the bottom too (party.js). What's typed stays on the
     device until Lock in.
   - Answers are checked by ptJnOk in party.js (loose spelling for words, ±10% or the range for numbers).
   To remove: delete this file, its line in apply.py and the Lock in lines in styles.css. */
const JL = {on:store.get("jn_lockin", true)};
const JL_SKIP = new Set(["act", "impostor", "password", "order", "closest", "within"]);   // played out loud, by dragging, or guessed by every team
const jlOn = c => !!(JL.on && c && !c.preview && !S.mode && !S.ffa && !c.wagerStage && !JL_SKIP.has(c.type) && !ansMode(c));
const jlTeam = () => S.teams[S.turn || 0] ? S.turn || 0 : 0;
function jlLock(v){ const c = S.cur; v = String(v == null ? "" : v).trim().slice(0, 80); if(!jlOn(c) || c.revealed || !v) return;
  c.lockAns = v; c.lockBy = jlTeam(); try{ Snd.blip(); }catch(e){} renderClue(); }
function jlHtml(c){ const k = c.lockBy != null ? c.lockBy : jlTeam(), t = S.teams[k] || {name:"Team"}, name = esc(String(t.name || "Team " + (k + 1)));
  if(c.revealed){ if(c.lockAns == null) return ""; const ok = ptJnOk(c, clueParts(), c.lockAns);
    return `<div class="jlock jlres ${ok ? "ok" : "no"}"><span>${name} said</span><b>"${esc(c.lockAns)}"</b><i>${ok ? "✓ Correct" : "✕ Not quite"}</i></div>`; }
  if(c.lockAns != null) return `<div class="jlock jlin"><span>🔒 ${name} locked in an answer</span><button class="btn small" data-jlchg>Change</button></div>`;
  return `<div class="jlock"><label for="jlIn">${name}, lock in your answer <small>(optional)</small></label><div class="jlrow"><input id="jlIn" data-priv autocomplete="off" autocorrect="off" spellcheck="false" maxlength="80" placeholder="Type it, then Lock in"><button class="btn primary" data-jlock>Lock in</button></div></div>`; }
/* after the card is drawn: add the box, and on the first draw after Reveal answer tick a right answer */
const jlRender0 = renderClue;
renderClue = function(){ jlRender0.apply(this, arguments); const c = S.cur, box = $("#clue"); if(!c || !box) return;
  if(c.revealed && c.lockAns != null && !c.lockJudged){ c.lockJudged = true; const k = c.lockBy != null ? c.lockBy : jlTeam();
    if(ptJnOk(c, clueParts(), c.lockAns) && c.awards[k] == null){ c.awards[k] = 1; jlRender0(); } }   // draw again with the tick on
  if(!jlOn(c) && !(c.revealed && c.lockAns != null)) return;
  const html = jlHtml(c); if(!html) return; const at = c.revealed ? box.querySelector(".answer") : box.querySelector(".row");
  if(at) at.insertAdjacentHTML(c.revealed ? "afterend" : "beforebegin", html); };
$("#clue").addEventListener("click", e => { if(e.target.closest("[data-jlock]")){ const i = $("#jlIn"); jlLock(i ? i.value : ""); return; }
  if(e.target.closest("[data-jlchg]")){ const c = S.cur; if(c && !c.revealed){ c.lockAns = null; c.lockBy = null; renderClue(); const i = $("#jlIn"); if(i && !(typeof PT !== "undefined" && PT.on)) i.focus(); } } });
$("#clue").addEventListener("keydown", e => { if(e.key === "Enter" && e.target.id === "jlIn"){ e.preventDefault(); jlLock(e.target.value); } });
/* the switch in Trivia Night setup */
{ const b = $("#optLock"); if(b){ b.setAttribute("aria-pressed", JL.on); b.onclick = () => { JL.on = !JL.on; store.set("jn_lockin", JL.on); b.setAttribute("aria-pressed", JL.on); }; } }
