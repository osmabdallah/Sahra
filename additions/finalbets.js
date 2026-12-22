/* 10.22 Secret bets, Trivia Night's Final Question (Osman, asked whether to hide the bets until all teams have bet: "yes").
   - Each team has a box on the card that shows dots while it types (Show is only for that screen). Lock in takes the number off the screen and
     leaves "Bet is in". The clue opens once every team has bet, or without the missing teams after a second tap (they bet 0).
   - The bets show with the answer, as before.
   - In a party a bet goes only to the TV, which keeps it (ptFj... in party.js), and a team can bet from the panel on its own phone. The other
     devices hear that the bet is in, and get the numbers when the clue opens.
   - FJ.st.in[k]: team k has bet. FB.bets: the numbers, on one screen only. FB.typed/peek/err: this screen's own, never shared, so they may change
     what the card says but not which elements it has (party taps are found by position).
   To remove: delete this file, its line in apply.py, the fj parts of party.js and the 10.22 lines in styles.css. */
const FB = {st:null, bets:{}, typed:{}, peek:{}, err:{}};
const fbOn = () => !!(FJ.st && FJ.st.stage === "bets" && !S.cur);
function fbState(){ const f = FJ.st; if(FB.st !== f){ FB.st = f; FB.bets = {}; FB.typed = {}; FB.peek = {}; FB.err = {}; } if(!f.in) f.in = {}; return f; }
const fbLeft = () => { const f = fbState(); return f.elig.filter(i => !f.in[i]); };
/* "1,200" or "٥٠٠" -> a whole number from 0 to the team's score, or null */
function fbRead(k, v){ const s = String(v == null ? "" : v).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0).replace(/[\s,٬،]/g, "");
  const n = /^\d{1,9}$/.test(s) ? Number(s) : NaN; return n <= S.teams[k].score ? n : null; }
const fbAsk = k => `Type a whole number from 0 to ${S.teams[k].score.toLocaleString("en-US")}.`;
function fbIn(k){ const f = fbState(); f.in[k] = true; f.sure = false; delete FB.typed[k]; delete FB.peek[k]; delete FB.err[k]; try{ Snd.blip(); }catch(e){} fjRender(); }   // team k's bet is in
function fbChange(k){ const f = fbState(); delete f.in[k]; delete FB.bets[k]; f.sure = false; ptFjDrop(k); fjRender(); }
function fbSure(){ fbState().sure = true; fjRender(); }
function fbOpen(bets){ const f = fbState(); f.elig.forEach(i => { f.bets[i] = fbRead(i, bets[i]) || 0; }); FB.bets = {}; f.stage = "clue"; Snd.blip(); fjRender(); }
/* Lock in on this screen */
function fbTry(k){ if(!fbOn() || fbState().in[k]) return; const v = fbRead(k, FB.typed[k]);
  if(v == null){ FB.err[k] = fbAsk(k); fjRender(); const i = $(`#clue [data-fbv="${k}"]`); if(i) i.focus(); return; }
  if(typeof PT !== "undefined" && PT.on) ptDo({k:"fjbet", team:k, v:String(v)}); else { FB.bets[k] = v; fbIn(k); } }
function fbGo(){ const f = fbState(); if(!fbLeft().length || f.sure) fbOpen(FB.bets); else fbSure(); }
function fbRow(k){ const f = FJ.st, t = S.teams[k], nm = esc(t.name), money = t.score.toLocaleString("en-US");
  if(!f.elig.includes(k)) return `<div class="fbrow out"><span class="fbname">${nm}<small>${money} points</small></span><span class="fbst">Sits out</span></div>`;
  if(f.in[k]) return `<div class="fbrow in"><span class="fbname">${nm}<small>${money} points</small></span><span class="fbst">🔒 Bet is in</span><button class="btn small" data-fb="change" data-i="${k}">Change</button></div>`;
  return `<div class="fbrow"><span class="fbname">${nm}<small>${money} points</small></span><input data-fbv="${k}" data-priv class="${FB.peek[k] ? "peek" : ""}" inputmode="numeric" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="12" placeholder="Secret bet" aria-label="${nm}, secret bet" value="${esc(FB.typed[k] || "")}"><button class="btn small" data-fb="peek" data-i="${k}">${FB.peek[k] ? "Hide" : "Show"}</button><button class="btn small primary" data-fb="lock" data-i="${k}">Lock in</button><p class="fberr" role="status">${esc(FB.err[k] || "")}</p></div>`; }
const fbRender0 = fjRender;
fjRender = function(){ if(!fbOn()) return fbRender0(); const f = fbState(), cat = catById(f.cat), left = fbLeft(), some = left.length < f.elig.length;
  const a = document.activeElement, at = a && a.dataset && a.dataset.fbv != null && a.closest("#clue") ? [a.dataset.fbv, a.selectionStart] : null;
  const go = !left.length ? "Show the clue" : f.sure ? `Tap again: ${left.length === 1 ? "no bet counts as 0" : "missing bets count as 0"}` : `Go without ${left.length === 1 ? S.teams[left[0]].name : `the other ${left.length} teams`}`;
  $("#clue").innerHTML = `<div class="cluehead"><div class="eyebrow">Final Question · ${esc(cat.name)}</div><div class="val">★</div></div>
    <p class="note">Each team bets from 0 up to its whole score. Bets stay hidden until the answer is revealed. Teams on 0 or below sit this one out.</p>
    <div class="fbrows">${S.teams.map((_, k) => fbRow(k)).join("")}</div>
    <div class="row"><button class="btn${left.length ? "" : " primary"}" data-fb="go"${left.length && !some ? " disabled" : ""}>${esc(left.length && !some ? "Waiting for the bets" : go)}</button><button class="btn small" data-fj="swap">Swap clue</button><button class="btn small" data-fj="skip">Skip Final Question</button></div>`;
  if(at){ const i = $(`#clue [data-fbv="${at[0]}"]`); if(i){ i.focus({preventScroll:true}); try{ i.setSelectionRange(at[1], at[1]); }catch(e){} } } };
/* Show, Hide and Lock in belong to the screen they're pressed on; party.js calls this for them and shares the rest */
function fbLocal(b){ const k = +b.dataset.i; if(b.dataset.fb === "peek"){ FB.peek[k] = !FB.peek[k]; fjRender(); } else if(b.dataset.fb === "lock") fbTry(k); else return false; return true; }
$("#clue").addEventListener("click", e => { const b = e.target.closest("[data-fb]"); if(!b || b.disabled || !fbOn()) return;
  if(fbLocal(b)) return; if(b.dataset.fb === "change") fbChange(+b.dataset.i); else if(b.dataset.fb === "go") fbGo(); });
$("#clue").addEventListener("input", e => { const k = e.target.dataset.fbv; if(k == null) return; FB.typed[k] = e.target.value;
  if(FB.err[k]){ delete FB.err[k]; const p = e.target.closest(".fbrow").querySelector(".fberr"); if(p) p.textContent = ""; } });
$("#clue").addEventListener("keydown", e => { if(e.key === "Enter" && e.target.dataset.fbv != null){ e.preventDefault(); fbTry(+e.target.dataset.fbv); } });
