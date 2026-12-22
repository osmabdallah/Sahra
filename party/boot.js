/* 10.18: party sync, part 1. Runs first, before any of the game's own code, and only in a party (index.html?pt=<code>).
   Osman (after 10.14 to 10.16, which sent the TV's screen to the phones): "laggy and not syncing well. Ensure that each device is independently
   connected to the game". So now every device, the TV and each phone, runs the whole game itself, in its own layout, and they stay together
   by doing the same things in the same order: every tap and every typed answer becomes an action, the TV numbers the actions, and every
   device plays them in that order (party.js). For that to give the same game everywhere, three things must be the same on every device,
   and this file sets them up before the game starts:
   - Saved data: the game reads settings, played clues and so on from localStorage. In a party every device gets the TV's copy, taken when
     the party started, in memory (a phone's own Sahra data is not touched). On the TV writes also go to its real storage.
   - Chance: Math.random is a seeded generator; each action carries a seed from the TV.
   - Time: timers, Date.now and performance.now run on a party clock. Normally it follows the real clock. A phone that joins late or reloads
     replays the actions so far on a fast-forwarded clock (with each action at the moment it happened), so timers fire in the same order
     relative to the actions, then switches to real time.
   Phones also stay silent (sounds and the host voice play on the TV only). When the TV's voice finishes a line, that becomes an action, so
   the phones move on at the same moment. */
(function(){
  const q = new URLSearchParams(location.search), code = (q.get("pt") || "").toUpperCase().replace(/[^A-Z]/g, "");
  if(!code) return;
  let boot = null; try{ boot = JSON.parse(sessionStorage.getItem("sh_ptBoot") || "null"); }catch(e){}
  if(!boot || boot.code !== code){ const u = new URL("join.html", location.href); u.search = ""; u.searchParams.set("r", code); const r = q.get("relay"); if(r) u.searchParams.set("relay", r); location.replace(u.href); return; }
  const host = !!boot.host, W = window;
  let used = null; try{ used = sessionStorage.getItem("sh_ptUsed"); }catch(e){}
  if(!host && used && used === String(boot.recvAt)){   // a phone that reloads gets a fresh copy from the TV
    const u = new URL("join.html", location.href); u.search = ""; u.searchParams.set("r", code); const r = q.get("relay"); if(r) u.searchParams.set("relay", r); location.replace(u.href); return; }

  /* ---- saved data ---- */
  const mem = new Map(Object.entries(boot.ls || {})); let real = null; try{ real = W.localStorage; }catch(e){}
  const shim = {getItem:k => mem.has(String(k)) ? mem.get(String(k)) : null,
    setItem(k, v){ k = String(k); v = String(v); mem.set(k, v); if(host && real) try{ real.setItem(k, v); }catch(e){} },
    removeItem(k){ k = String(k); mem.delete(k); if(host && real) try{ real.removeItem(k); }catch(e){} },
    clear(){ mem.clear(); }, key:i => [...mem.keys()][i] ?? null, get length(){ return mem.size; }};
  try{ Object.defineProperty(W, "localStorage", {value:shim, configurable:true}); }catch(e){}

  /* ---- chance ---- */
  let rs = (boot.seed >>> 0) || 1;
  const rnd = () => { rs = (rs + 0x6D2B79F5) >>> 0; let t = rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const nativeRand = Math.random; Math.random = rnd;

  /* ---- time ---- */
  const N = {st:W.setTimeout.bind(W), ct:W.clearTimeout.bind(W), raf:(W.requestAnimationFrame || (f => N.st(() => f(Date.now()), 16))).bind(W),
    rand:nativeRand, now:Date.now.bind(Date), pnow:performance.now.bind(performance), Date:W.Date};
  let vnow = boot.t0 || N.now(), live = false, off = 0, seq = 0, pumpT = null, frozen = null;
  const q2 = new Map(), rafs = [];   // id -> {at, fn, args, iv}
  const clock = () => frozen != null ? frozen : live ? N.now() - off : vnow;
  function due(limit, top){ let best = null; q2.forEach((t, id) => { if(t.at <= limit && id <= top && (!best || t.at < best.t.at || (t.at === best.t.at && id < best.id))) best = {id, t}; }); return best; }
  function runTo(limit){ let n = 0; const top = live ? seq : Infinity;   // run every timer due up to limit, in order, each at its own moment
    for(let b = due(limit, top); b && n < 100000; b = due(limit, top), n++){ const {id, t} = b; frozen = t.at;
      if(t.iv != null) t.at += Math.max(t.iv, 1); else q2.delete(id);
      try{ typeof t.fn === "function" ? t.fn(...t.args) : (0, eval)(String(t.fn)); }catch(e){ console.error(e); } frozen = null; }
    if(!live) vnow = Math.max(vnow, limit); }
  // animation frames only draw, and how many there are differs from device to device, so their chance comes from the device's own generator
  function frames(){ if(!rafs.length) return; const list = rafs.splice(0); const ts = clock() - (boot.t0 || 0); Math.random = N.rand;
    try{ list.forEach(r => { if(!r.dead) try{ r.fn(ts); }catch(e){ console.error(e); } }); } finally{ Math.random = rnd; } }
  function pump(){ pumpT = null; if(!live) return; runTo(clock()); plan(); }   // timers only: frames are drawn once per screen refresh, below
  function plan(){ if(!live) return; let next = Infinity; q2.forEach(t => { if(t.at < next) next = t.at; });
    if(pumpT) N.ct(pumpT); pumpT = N.st(pump, next === Infinity ? 1000 : Math.max(0, Math.min(1000, next - clock()))); }
  // a timer set from inside a timer waits at least 4 ms, as in browsers (so a "check again soon" loop moves the clock on)
  const add = (fn, ms, args, iv) => { const id = ++seq; ms = Math.max(frozen != null ? 4 : 0, +ms || 0); q2.set(id, {at:clock() + ms, fn, args, iv:iv ? Math.max(ms, 4) : null}); if(live) plan(); return id; };
  W.setTimeout = (fn, ms, ...a) => add(fn, ms, a, false);
  W.setInterval = (fn, ms, ...a) => add(fn, ms, a, true);
  W.clearTimeout = W.clearInterval = id => { q2.delete(id); };
  let rid = 0, rafOn = false; W.requestAnimationFrame = fn => { const r = {id:++rid, fn}; rafs.push(r); if(live && !rafOn){ rafOn = true; N.raf(() => { rafOn = false; if(!live) return; runTo(clock()); frames(); plan(); }); } return r.id; };
  W.cancelAnimationFrame = id => { const r = rafs.find(x => x.id === id); if(r) r.dead = true; };
  const D = N.Date;
  function PD(...a){ if(!(this instanceof PD)) return new D(clock()).toString(); return a.length ? new D(...a) : new D(clock()); }
  PD.prototype = D.prototype; PD.now = () => clock(); PD.parse = D.parse; PD.UTC = D.UTC; W.Date = PD;
  const p0 = boot.t0 || 0; performance.now = () => clock() - p0;

  /* ---- silence on the phones ---- */
  const utters = [];
  if(!host){
    try{ HTMLMediaElement.prototype.play = function(){ return Promise.resolve(); }; }catch(e){}
    const AC = W.AudioContext || W.webkitAudioContext;
    if(AC){ const Q = function(...a){ const c = new AC(...a); try{ c.suspend(); }catch(e){} c.resume = () => Promise.resolve(); return c; }; Q.prototype = AC.prototype; W.AudioContext = Q; if(W.webkitAudioContext) W.webkitAudioContext = Q; }
    if(W.speechSynthesis){ try{ W.speechSynthesis.speak = u => { utters.push(u); }; W.speechSynthesis.cancel = () => {}; }catch(e){} }
  } else if(W.speechSynthesis){ const sp = W.speechSynthesis.speak.bind(W.speechSynthesis);
    W.speechSynthesis.speak = u => { const n = utters.push(u) - 1; try{ u.addEventListener("end", () => W.PTB && W.PTB.onSpeechEnd && W.PTB.onSpeechEnd(n)); }catch(e){} sp(u); }; }

  W.PTB = {code, host, boot, real,
    seed(s){ rs = (s >>> 0) || 1; },
    rand32:() => { try{ return crypto.getRandomValues(new Uint32Array(1))[0]; }catch(e){ return (N.now() ^ (N.pnow() * 1e6)) >>> 0; } },
    now:clock, realNow:N.now, nativeTimeout:N.st, nativeClear:N.ct,
    runTo(t){ if(live) return; runTo(t); frames(); },
    goLive(t){ if(live) return; runTo(t); vnow = t; off = N.now() - t; live = true; frames(); plan(); },
    get live(){ return live; },
    speechEnd(n){ const u = utters[n]; if(!u || host) return; try{ u.dispatchEvent(new Event("end")); }catch(e){} try{ if(u.onend) u.onend(new Event("end")); }catch(e){} },
    lsDump(){ return Object.fromEntries(mem); }};
  let hasLog = false; try{ hasLog = (JSON.parse(sessionStorage.getItem("sh_ptLog") || "[]") || []).length > 0; }catch(e){}
  if(host && !hasLog) W.PTB.goLive(boot.t0 || N.now());   // a TV that reloads mid-party plays its actions again first (party.js)
})();
