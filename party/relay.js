/* 10.9: the party relay. A tiny MQTT 3.1.1 client over a secure WebSocket (about 3 KB, instead of a 350 KB library), used by the TV (party.js)
   and the phones (join.html). Messages go through a free public MQTT broker, so a phone on mobile data and a TV on home Wi-Fi reach each other
   with no server of Sahra's own. QoS 0 only; the TV re-sends each phone's whole screen on every hello, so a lost message heals itself.
   10.18: every device connects to both brokers at once and sends everything through both, so the TV and a phone always share at least one
   even when one broker is slow or blocked on someone's network (before, a phone whose first try was slow moved to the second broker and
   could no longer find the TV: "the code does not exist"). Each message carries a random id (_r), so one that arrives twice is used once.
   For testing, ?relay=ws://127.0.0.1:8883 (or two, comma-separated) on the TV page uses local brokers and is passed on to the phones.
   Relay.open({subs, will, onUp, onDown, onMsg}) -> {pub(topic, obj, retain), close()} */
const Relay = (() => {
  const BROKERS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
  const te = new TextEncoder(), td = new TextDecoder();
  const vlen = n => { const o = []; do { let b = n % 128; n = Math.floor(n / 128); if(n > 0) b |= 128; o.push(b); } while(n > 0); return o; };
  const str = s => { const b = te.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const pkt = (h, body) => new Uint8Array([h, ...vlen(body.length), ...body]);
  // 10.18: in a party the game's clock and chance are shared between devices (party/boot.js), so the relay uses the browser's own
  const T = window.PTB ? {st:PTB.nativeTimeout, ct:PTB.nativeClear} : {st:(f, ms) => setTimeout(f, ms), ct:id => clearTimeout(id)};
  const rid = () => { try{ return [...crypto.getRandomValues(new Uint32Array(2))].map(x => x.toString(36)).join(""); }catch(e){ return Math.random().toString(36).slice(2, 12); } };
  const urls = () => { const r = new URLSearchParams(location.search).get("relay"); return r ? r.split(",") : BROKERS; };
  function open(o){ const seen = new Set(), order = [], list = urls();
    const one = list.map(url => openOne(url, {subs:o.subs, will:o.will,
      onUp(){ if(o.onUp) o.onUp(); },
      onDown(){ if(!one.some(c => c.up) && o.onDown) o.onDown(); },
      onMsg(topic, msg, ret){ if(msg && typeof msg === "object" && msg._r){ const k = topic + "|" + msg._r; if(seen.has(k)) return; seen.add(k); order.push(k); if(order.length > 3000) seen.delete(order.shift()); }
        if(o.onMsg) o.onMsg(topic, msg, ret); }}));
    return {pub(topic, obj, retain){ const m = obj && typeof obj === "object" && !Array.isArray(obj) ? Object.assign({_r:rid()}, obj) : obj; let ok = false; one.forEach(c => { if(c.pub(topic, m, retain)) ok = true; }); return ok; },
      get up(){ return one.some(c => c.up); },
      close(){ one.forEach(c => c.close()); }}; }
  function openOne(URL1, o){
    let ws = null, live = false, closed = false, bi = 0, tries = 0, buf = new Uint8Array(0), ping = null, pid = 1, ever = false;
    const id = "sahra-" + rid();
    const send = a => { try{ if(ws && ws.readyState === 1) ws.send(a); }catch(e){} };
    function go(){ if(closed) return; const url = URL1;
      try{ ws = new WebSocket(url, "mqtt"); }catch(e){ return later(); }
      ws.binaryType = "arraybuffer"; const me = ws; buf = new Uint8Array(0);
      const dead = T.st(() => { if(me === ws && !live) try{ me.close(); }catch(e){} }, 6000);
      ws.onopen = () => { const w = o.will, flags = 0x02 | (w ? 0x04 | (w.retain ? 0x20 : 0) : 0);
        const body = [...str("MQTT"), 4, flags, 0, 30, ...str(id), ...(w ? [...str(w.topic), ...str(w.msg == null ? "" : JSON.stringify(w.msg))] : [])];
        send(pkt(0x10, body)); };
      ws.onmessage = e => { if(me !== ws) return; const d = new Uint8Array(e.data), n = new Uint8Array(buf.length + d.length); n.set(buf); n.set(d, buf.length); buf = n; eat(); };
      ws.onclose = ws.onerror = () => { T.ct(dead); if(me !== ws) return; ws = null; const was = live; live = false; T.ct(ping);
        if(was && o.onDown) o.onDown(); later(); }; }
    function later(){ if(closed) return; tries++; T.st(go, Math.min(500 * tries, 4000)); }
    function eat(){ for(;;){ if(buf.length < 2) return; let n = 0, m = 1, i = 1, b;
        do { if(i >= buf.length) return; b = buf[i++]; n += (b & 127) * m; m *= 128; } while(b & 128);
        if(buf.length < i + n) return; const h = buf[0], body = buf.subarray(i, i + n); buf = buf.slice(i + n); got(h, body); } }
    function got(h, b){ const t = h >> 4;
      if(t === 2){ if(b[1] !== 0){ try{ ws.close(); }catch(e){} return; } live = true; ever = true; tries = 0;
        const s = []; (o.subs || []).forEach(x => s.push(...str(x), 0)); if(s.length){ pid = pid % 65000 + 1; send(pkt(0x82, [pid >> 8, pid & 255, ...s])); }
        T.ct(ping); const beat = () => { send(new Uint8Array([0xC0, 0])); ping = T.st(beat, 20000); }; ping = T.st(beat, 20000); if(o.onUp) o.onUp(); return; }
      if(t === 3){ const tl = (b[0] << 8) | b[1], topic = td.decode(b.subarray(2, 2 + tl)), q = (h >> 1) & 3, at = 2 + tl + (q ? 2 : 0), raw = td.decode(b.subarray(at));
        let msg = null; if(raw) try{ msg = JSON.parse(raw); }catch(e){ return; } if(o.onMsg) o.onMsg(topic, msg, !!(h & 1)); } }
    go();
    return {pub(topic, obj, retain){ if(!live) return false; send(pkt(0x30 | (retain ? 1 : 0), [...str(topic), ...te.encode(obj == null ? "" : JSON.stringify(obj))])); return true; },
      get up(){ return live; },
      close(){ closed = true; T.ct(ping); if(ws){ send(new Uint8Array([0xE0, 0])); try{ ws.close(); }catch(e){} } ws = null; live = false; }};
  }
  return {open};
})();
