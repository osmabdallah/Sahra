/* 10.17: reading and writing big numbers, shared by the TV (additions/closest.js) and the phones (join.html).
   numRead("2.5 million"), numRead("10k"), numRead("1,200"), numRead("٢٥٠٠") -> a number, or null when it can't be read.
   unit: the question's unit, so "828m" in a question about metres is 828, not 828 million. numShow(2500000) -> "2.5 million". */
const NUM_WORDS = {k:1e3, thousand:1e3, thousands:1e3, "ألف":1e3, "الف":1e3, m:1e6, mn:1e6, mil:1e6, million:1e6, millions:1e6, "مليون":1e6,
  b:1e9, bn:1e9, billion:1e9, billions:1e9, "مليار":1e9, t:1e12, tn:1e12, trillion:1e12, trillions:1e12};
function numRead(text, unit){
  let s = String(text == null ? "" : text).toLowerCase().replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0)
    .replace(/٫/g, ".").replace(/[٬،_'’]/g, ",").replace(/[$€£~≈+]/g, " ").trim();
  if(!s || /^[-−]/.test(s)) return null;
  s = s.replace(/(\d)[ \u00a0](?=\d{3}(?!\d))/g, "$1");                       // 1 200 000
  let sum = 0, n = 0; const re = /(\d[\d.,]*|\.\d+)\s*([a-z\u0600-\u06ff²³°%]*)/g; let m;
  while((m = re.exec(s))){ let d = m[1].replace(/[.,]+$/, "");
    const dots = (d.match(/\./g) || []).length, commas = (d.match(/,/g) || []).length;
    if(dots > 1 && !commas) d = d.replace(/\./g, "");                          // 1.200.000
    else if(commas === 1 && !dots && !/,\d{3}$/.test(d)) d = d.replace(",", "."); // 2,5
    else d = d.replace(/,/g, "");
    const v = parseFloat(d); if(!isFinite(v)) return null;
    const w = m[2], u = String(unit || "").toLowerCase(), own = w && u.split(/[\s/]/)[0] === w;
    sum += v * (own ? 1 : NUM_WORDS[w] || 1); n++; }
  return n && isFinite(sum) && sum > 0 ? sum : null; }
function numShow(v){ if(v == null) return ""; const cut = (x, d) => String(+x.toFixed(d));
  for(const [k, w] of [[1e15, "quadrillion"], [1e12, "trillion"], [1e9, "billion"], [1e6, "million"]]) if(v >= k) return (v / k >= 1000 ? Math.round(v / k).toLocaleString("en-US") : cut(v / k, 2)) + " " + w;
  return v >= 100 ? Math.round(v * 10) / 10 >= 1000 ? Math.round(v).toLocaleString("en-US") : cut(v, 1) : v >= 0.01 ? cut(v, 2) : String(+v.toPrecision(2)); }
