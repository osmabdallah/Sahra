"""Builds sahra/index.html from the original v9.47 page plus the 10.0 changes in this folder.

Run:  python3 apply.py  (from this folder)
Reads ../base/index-v9.47.html, writes ../index.html.
Changes: keeps only Jeopardy Night, Bidding Wars and Hot Seat on the title screen (the other modes' buttons move into a hidden
#oldModes holder so their code still loads without errors), and adds The Crowd Says and Top Ten Clash.
"""
import json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parent / "base" / "index-v9.47.html"   # the untouched v9.47 page
OUT = HERE.parent / "index.html"
VERSION = "v10.23"
# 10.2 (Osman: "rename jeopardy"): the board game's on-screen name. NAME_A/NAME_B are the two title lines; FINAL is the last-clue round.
NAME_A, NAME_B, FINAL = "Trivia", "Night", "Final Question"
KEEP = ["modeJn", "modeBid", "modeHot"]

h = SRC.read_text(encoding="utf-8")
read = lambda n: (HERE / n).read_text(encoding="utf-8")

def once(old, new, label):
    global h
    n = h.count(old)
    if n != 1:
        sys.exit(f"{label}: expected 1 match, found {n}")
    h = h.replace(old, new)

# 1. CSS, at the end of the main stylesheet (the last </style> before the page body)
body_at = h.index('<section id="titleScreen"')
css_end = h.rindex("</style>", 0, body_at)
h = h[:css_end] + "\n" + read("styles.css") + "\n" + h[css_end:]

# 2. Title screen buttons
m = re.search(r'(<div class="row modes" id="modeRow">)(.*?)(</div>)\n', h)
btns = re.findall(r'<button class="btn modebtn[^"]*" id="(\w+)"[^>]*>.*?</button>', m.group(2))
html = {i: re.search(r'<button class="btn modebtn[^"]*" id="%s"[^>]*>.*?</button>' % i, m.group(2)).group(0) for i in btns}
new_btns = (
    '<button class="btn modebtn crbtn" id="modeCr" data-phones="Phones optional: in a party each team buzzes in and answers on its phone" data-who="Teams only · 2 teams · best with 4 to 12 players" '
    'data-tip="We asked the crowd. Face-off, play or pass, three strikes and a steal. The TV is the host.">The Crowd Says</button>'
    '<button class="btn modebtn tcbtn" id="modeTc" data-phones="Phones optional: in a party each team answers on its phone" data-who="Teams only · 2 teams · best with 4 to 12 players" '
    'data-tip="Two teams take turns naming answers on a top-ten list. A right one scores, a miss is a strike.">Top Ten Clash</button>'
    '<button class="btn modebtn wcbtn" id="modeWc" data-phones="Phones optional: each team can guess on its own phone" data-who="Teams or solo · 2 to 6 teams · best with 2 to 12 players" '
    'data-tip="Guess a number nobody knows. Guesses stay hidden until every team locks in, and you score how many times off you were.">Who Is Closest?</button>'
    '<button class="btn modebtn qzbtn" id="modeQz" data-phones="Phones optional: solo here, or a party where everyone answers on their own phone" data-who="Solo or everyone for themselves · best with 3 to 20 players" '
    'data-tip="Pick a category. Four answers, one tap on your own phone. The faster you\'re right, the more you score. Wrong scores nothing.">Quickfire</button>'
)
# 10.4 (Osman): home order is Trivia Night, Hot Seat, Top Ten Clash, The Crowd Says, Bidding Wars
ORDER = ["modeJn", "modeHot", "modeTc", "modeCr", "modeBid", "modeWc", "modeQz"]   # 10.17: Who Is Closest? joins at the end; 10.23: Quickfire after it
html.update({i: re.search(r'<button class="btn modebtn[^"]*" id="%s"[^>]*>.*?</button>' % i, new_btns).group(0) for i in ("modeCr", "modeTc", "modeWc", "modeQz")})
row = "".join(html[i] for i in ORDER)
old = "".join(html[i] for i in btns if i not in KEEP)
h = h[:m.start()] + m.group(1) + row + m.group(3) + "\n" + \
    '      <!-- 10.0: retired modes. Their code still runs at load and binds these buttons, so they wait here, hidden. -->\n' + \
    '      <div id="oldModes" hidden>' + old + "</div>\n" + h[m.end():]

# 3. The two screens, before Tenable's
once("  <!-- 7.82: Tenable (src/tenable.js).",
     '  <!-- 10.0: The Crowd Says (additions/crowd.js) -->\n'
     '  <section id="cro" hidden>\n'
     '    <div class="mtools crtools"><button class="crb ghost small sndbtn" aria-pressed="true">Sound on</button><button class="crb ghost small" id="crHome">Main menu</button></div>\n'
     '    <div id="crBody"></div>\n'
     '  </section>\n'
     '  <!-- 10.0: Top Ten Clash (additions/clash.js) -->\n'
     '  <section id="tco" hidden>\n'
     '    <div class="mtools tctools"><button class="tcb ghost small sndbtn" aria-pressed="true">Sound on</button><button class="tcb ghost small" id="tcHome">Main menu</button></div>\n'
     '    <div id="tcBody"></div>\n'
     '  </section>\n'
     '  <!-- 10.17: Who Is Closest? (additions/closest.js) -->\n'
     '  <section id="wco" hidden>\n'
     '    <div class="mtools wctools"><button class="wcb ghost small sndbtn" aria-pressed="true">Sound on</button><button class="wcb ghost small" id="wcHome">Main menu</button></div>\n'
     '    <div id="wcBody"></div>\n'
     '  </section>\n'
     '  <!-- 10.23: Quickfire (additions/quick.js) -->\n'
     '  <section id="qzo" hidden>\n'
     '    <div class="mtools qztools"><button class="qzb small sndbtn" aria-pressed="true">Sound on</button><button class="qzb small" id="qzHome">Main menu</button></div>\n'
     '    <div id="qzBody"></div>\n'
     '    <div class="qzfoot" id="qzBar"><button class="qzb go" id="qzParty">Create party</button><button class="qzb" id="qzStart">Start</button><button class="qzb go" id="qzNext" hidden>Next question</button>'
     '<button class="qzb go" id="qzAgain" hidden>Play again</button><button class="qzb" id="qzNew" hidden>New category</button></div>\n'
     '  </section>\n'
     "  <!-- 7.82: Tenable (src/tenable.js).", "sections")

# 4. The game code, after Riddle Me This and before the title backgrounds
once("/* 7.10 (Omar): a drawn background for every mode but Jeopardy Night.",
     read("photofix.js") + "\n" + read("crowd-data.js") + "\n" + read("crowd.js") + "\n" + read("clash-lists.js") + "\n" + read("clash-any.js") + "\n" + read("clash.js") + "\n" + (HERE.parent / "party" / "num.js").read_text(encoding="utf-8") + "\n" + read("closest-data.js") + "\n" + read("closest.js") + "\n" + read("quick-data.js") + "\n" + read("quick.js") + "\n" + read("tour.js") + "\n" + read("store.js") + "\n" + (HERE.parent / "party" / "relay.js").read_text(encoding="utf-8") + "\n" + read("party.js") + "\n" + read("lockin.js") + "\n"
     "/* 7.10 (Omar): a drawn background for every mode but Jeopardy Night.", "code")
once("teLeave(); rdLeave();", "teLeave(); rdLeave(); crLeave(); tcLeave(); wcLeave(); qzLeave();", "showHome")

# 4b. 10.6: logo and food clues ("pack:" refs) showed a blank picture when photos/<key>.jpg and photos/<pack>.js were both missing.
#     Now they fall back through pfResolve() in additions/photofix.js, like every other photo clue.
once("loadPack(pack).then(() => showPack(key, (window.__fp || {})[key])); }; im.src = `photos/${key}.jpg`; };",
     "loadPack(pack).then(() => { const got = (window.__fp || {})[key]; if(got){ showPack(key, got); return; }\n"
     "      pfResolve(key + \".jpg\").then(u => { DIRECT[key] = {complete:true, naturalWidth:1, src:u}; showPack(key, u); }); }); }; im.src = `photos/${key}.jpg`; };", "warmRef")

# 5. Title-screen themes, groups and pages
once("  /* 8.53 (Omar): Riddle Me This. Purple and acid green",
     """  /* 10.0: The Crowd Says and Top Ten Clash */
  modeCr:{t:["The Crowd","Says"], ff:'"Fredoka","Rubik",sans-serif', fw:700, c1:"#fff3dc", c2:"#ff8a1f", k:.85, ink:"#fff3dc",
    sh:"0 .05em 0 #b85a0c,0 0 .3em rgba(255,138,31,.45)", tag:"We asked the crowd. Can your team guess what they said?", s:["#ff8a1f","#2a0f3d","#ff8a1f"],
    bg:"radial-gradient(ellipse at 50% -10%,#6b2483,transparent 60%),radial-gradient(circle,rgba(255,138,31,.12) 1.4px,transparent 2px) 0 0/30px 30px,#1d0a2b", base:"#1d0a2b",
    g:{c:6,r:4,t:["38","22","?","15","12","?","8","4"],bg:"#3a1650",ink:"#ff8a1f",bd:"#5a2577",font:'"Bebas Neue",sans-serif',rad:"14px"}},
  modeTc:{t:["Top Ten","Clash"], ff:'Anton,Impact,sans-serif', fw:400, c1:"#ff3b54", c2:"#3d8bff", k:.95, ink:"#f4f6ff",
    sh:".04em .04em 0 #000", x:"text-transform:uppercase;letter-spacing:.03em;", tag:"Two teams. One list. Name them before they do.", s:["#ffd23f","#10121f","#ffd23f"],
    bg:"linear-gradient(100deg,rgba(215,38,61,.35),transparent 40%,transparent 60%,rgba(31,95,214,.38)),repeating-linear-gradient(-45deg,#10121f 0 14px,#0d0f1a 14px 28px)", base:"#0d0f1a",
    g:{c:6,r:4,f:(r,c)=>[(r*6+c)%10+1,"#fff",c<3?"#a3142a":"#123f99"],font:'Anton,sans-serif',rad:"6px"}},
  /* 10.17: Who Is Closest? */
  modeWc:{t:["Who Is","Closest?"], ff:'"Big Shoulders Display",Impact,sans-serif', fw:900, c1:"#ffc928", c2:"#f4f1e6", k:1, ink:"#f4f1e6",
    sh:"0 .04em 0 #061a1e", tag:"Guess the number. Lock it in. See who's fewest times off.", s:["#ffc928","#0b2a30","#ffc928"],
    bg:"radial-gradient(ellipse at 50% 0%,#17525c,transparent 65%),#0b2a30", base:"#0b2a30",
    g:{c:6,r:4,t:["2×","1.1×","5×","1×","1.45×","10×","3×"],bg:"#11444c",ink:"#ffc928",bd:"#1f5f68",font:'"Big Shoulders Display",sans-serif',rad:"6px"}},
  /* 10.23: Quickfire */
  modeQz:{t:["Quickfire"], ff:'"Barlow Condensed",Impact,sans-serif', fw:800, c1:"#ffffff", c2:"#ffd23f", k:1.1, ink:"#ffffff",
    sh:"0 .04em 0 #6b1d0e", x:"text-transform:uppercase;", tag:"Four answers, one tap. Be right, and be first.", s:["#ffffff","#b23a22","#ffffff"],
    bg:"repeating-linear-gradient(0deg,transparent 0 78px,rgba(255,255,255,.22) 78px 82px),#a93620", base:"#a93620",
    g:{c:6,r:4,t:["A","B","C","D","1000","A","860","C","B","720"],bg:"#7c2413",ink:"#fff",bd:"#d98b78",font:'"Barlow Condensed",sans-serif',rad:"8px"}},
  /* 8.53 (Omar): Riddle Me This. Purple and acid green""", "TT")
h, n = re.subn(r'const TT_GROUPS = \[.*?\]\]\];', 'const TT_GROUPS = [["Games", ["modeJn", "modeHot", "modeTc", "modeCr", "modeBid", "modeWc", "modeQz"]]];   /* 10.0: was Trivia, Party, Cards & tables with 21 games */', h, count=1)
assert n == 1, "TT_GROUPS"
h, n = re.subn(r'const TT_PAGES = \[.*?\]\];', 'const TT_PAGES = [["modeJn", "modeHot", "modeTc", "modeCr", "modeBid", "modeWc", "modeQz"]];', h, count=1)
assert n == 1, "TT_PAGES"
once("const TT_PHROWS = [2, 2, 3, 3, 3, 3, 3, 2];", "const TT_PHROWS = [4, 3];   /* 10.23: seven games. Was [2, 2, 3, 3, 3, 3, 3, 2] */", "PHROWS")
once('<button class="btn small" id="grpBtn" aria-pressed="false"', '<button class="btn small" id="grpBtn" hidden aria-pressed="false"', "grpBtn")
# 10.5 (Osman: "an additional App Store interface"): Game Store button on the home screen, next to Sound (additions/store.js)
# 10.7 (Osman: "an option to join party"): party buttons before it (additions/party.js). 10.9: Create party and Join party
once('<button class="btn small sndbtn" aria-pressed="true">Sound on</button><button class="btn small" id="grpBtn"',
     '<button class="btn small" id="partyBtn" title="Start a party on this screen. Each team joins on a phone">Create party</button>'
     '<button class="btn small" id="ptJoinBtn" title="Join a party on this phone">Join party</button>'
     '<button class="btn small" id="storeBtn" title="Browse the games like an app store">Game Store</button><button class="btn small sndbtn" aria-pressed="true">Sound on</button><button class="btn small" id="grpBtn"', "storeBtn")

#      10.10 (Osman: "without the dark background (only for the bookmark)"): the tab and bookmark icon is the mark alone on a transparent background
#      (icons/sahra-round.svg and sahra-round-32.png, with a thin brown edge so it shows on light bars too). Home-screen icons keep the night sky.
#      Then (Osman: "with the background it was nicer ... make it round"): the night sky is back, cut to a circle with clear corners. Files renamed sahra-fav* → sahra-round*.
# 10.8 (Osman: "the moon logo with the stars ... so we have some branding"): new moon-and-stars icons (icons/sahra-*.png, drawn from
#      icons/sahra-mark.svg) and the same mark above Sahra on the home screen. Was icons/moon-32.png and moon-180.png with no mark.
once('<link rel="icon" type="image/png" sizes="32x32" href="icons/moon-32.png"><link rel="apple-touch-icon" href="icons/moon-180.png">',
     '<link rel="icon" type="image/png" sizes="32x32" href="icons/sahra-round-32.png"><link rel="icon" type="image/svg+xml" href="icons/sahra-round.svg">'
     '<link rel="apple-touch-icon" href="icons/sahra-180.png">', "icons")
MARK = re.sub(r"\s*\n\s*", "", (HERE.parent / "icons" / "sahra-mark.svg").read_text(encoding="utf-8")).replace('id="cut"', 'id="hmCut"').replace("url(#cut)", "url(#hmCut)") \
    .replace('id="glow"', 'id="hmGlow"').replace("url(#glow)", "url(#hmGlow)").replace("<svg ", '<svg class="homemark" aria-hidden="true" ', 1)
once('<div class="homehead" id="homeHead"><h1 class="hometitle">Sahra</h1></div>',
     '<div class="homehead" id="homeHead">' + MARK + '<h1 class="hometitle">Sahra</h1></div>', "homemark")

# 6. Counts in the version panel's Modes list
once("  modeRd: () => `${RID.length} riddles`,",
     "  modeRd: () => `${RID.length} riddles`,\n"
     "  modeCr: () => `${CRQ.length} survey questions`,\n"
     "  modeTc: () => `${TEN.n.length + TEN.f.length + TC_ANY.length} lists in ${TC_TOPICS.length} topics`,\n"
     "  modeWc: () => `${WCQ.length} questions in ${WC_TOPICS.length} topics`,\n"
     "  modeQz: () => `${QZQ.length + QZ_FLAGS().flat().length} questions in ${QZ_CATS.length} categories`,", "MODE_STATS")

# 6c. 10.20: "Lock in answers" switch in Trivia Night setup, after Free-for-all (additions/lockin.js)
once("        <!-- 6.45 (Omar): Wager mode, right after Free-for-all.",
     '        <button class="opt" id="optLock" aria-pressed="true"><span class="sw" aria-hidden="true"></span><span><b>Lock in answers</b><small>The team on turn can type its answer and lock it in. Reveal answer then shows it and ticks it if it\'s right; you can still change the tick. Locking in is never required.</small></span></button>\n'
     "        <!-- 6.45 (Omar): Wager mode, right after Free-for-all.", "optLock")

# 6b. 10.18: party/boot.js runs before anything else on the page, so a party device (index.html?pt=CODE) gets the party's saved data, random
#     numbers and clock before the game's own code starts (additions/party.js has the story). On a normal visit it does nothing.
once("<head><meta charset=utf8>", "<head><meta charset=utf8><script>\n" + (HERE.parent / "party" / "boot.js").read_text(encoding="utf-8") + "\n</script>", "boot")

# 6d. 10.21: words that still described the old Cloudflare phone modes, and the winner screens' own version history
once('data-phones="Phones optional: answer by QR code or play Free-for-all"', 'data-phones="Phones optional: in a party each team locks in its answer on its phone"', "jn phones")
h, n = re.subn(r'(id="modeHot" data-phones=")[^"]*"', r'\1Phones optional: in a party anyone can play from their phone"', h); assert n == 1, "hot phones"
h, n = re.subn(r'(id="modeBid" data-phones=")[^"]*"', r'\1Phones optional: in a party anyone can bid from their phone"', h); assert n == 1, "bid phones"
once("📺 The game is best played by screen mirroring a laptop to the TV, so everyone watches the board while one person runs it from the laptop.",
     "📺 Best with this screen on the TV. Run the board from here, or press Create party on the home screen and play from your phones.", "howto")
CHANGES = json.loads(read("changes.json"))   # 10.21: the version history on the home screen stopped at 9.47
once('const CHANGELOG = [', 'const CHANGELOG = ' + json.dumps(CHANGES, ensure_ascii=False)[:-1] + ', ', "changelog")
# 10.21: "Add team" after removing one from the middle could make two teams with the same name
once('"Team " + "ABCDEF"[c.teams.length]); hsSave()', 'nextTeam(c.teams)); hsSave()', "hs add team")
once('"Team " + "ABCDEF"[c.teams.length]); bwSave()', 'nextTeam(c.teams)); bwSave()', "bw add team")
once("const HS = {cfg:null, st:null};", 'function nextTeam(names){ return [..."ABCDEF"].map(l => "Team " + l).find(n => !names.includes(n)) || "Team"; }\nconst HS = {cfg:null, st:null};', "nextTeam")
# 10.21: the old phone modes need a server this site doesn't have. body.norelay hides their switches (styles.css) unless /api answers
once('.catch(() => { RELAY = false; });', '.catch(() => { RELAY = false; }).then(() => { document.body.classList.toggle("norelay", RELAY !== true); if(RELAY !== true && S.ffa){ S.ffa = false; syncFfaOpt(); } });', "norelay")

# 6e. 10.21: answers that changed since the page was built (additions/facts.json)
FACTS = json.loads(read("facts.json"))
for old, new, n in FACTS["swap"]:
    assert h.count(old) == n, f"facts: expected {n}, found {h.count(old)}: {old[:60]}"
    h = h.replace(old, new)
i = h.index("const DATA = ") + len("const DATA = ")
data, end = json.JSONDecoder().raw_decode(h, i)
for cat, lvl, q, a in FACTS["add"]:
    data[cat][lvl].append([q, a])
h = h[:i] + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + h[end:]

# 6f. 10.21: a comment had swallowed the rest of this line, so after Hot Seat the app stayed in Hot Seat (its colours, and its rules in Trivia Night)
once("closeCard(); hsUnlink();   // 9.37 Object.assign(S, S.preMode || {});", "closeCard(); hsUnlink();   /* 9.37 */ Object.assign(S, S.preMode || {});", "hsLeave")

# 7. Version
h = h.replace(">v9.47<", f">{VERSION}<").replace("· v9.47`", f"· {VERSION}`").replace('textContent = "v9.47"', f'textContent = "{VERSION}"')

# 8. Rename Jeopardy Night everywhere it shows (titles, buttons, setup, tips, version history). Ids and storage keys don't use the name, so saved games still load.
NAME = f"{NAME_A} {NAME_B}"
for old, new in [("Final Jeopardy", FINAL), ("Jeopardy<br><span>Night</span>", f"{NAME_A}<br><span>{NAME_B}</span>"),
                 ("Jeopardy <span>Night</span>", f"{NAME_A} <span>{NAME_B}</span>"), ("Jeopardy Night", NAME),
                 ('"Joga" : "Jeopardy"', f'"Joga" : "{NAME_A}"'), ("Classic Jeopardy look", "Classic quiz-show look"), ("Jeopardy", NAME)]:
    h = h.replace(old, new)
assert "Jeopardy" not in h and "Night Night" not in h

OUT.write_text(h, encoding="utf-8")
print("wrote", OUT, len(h), "bytes")

# 9. 10.18: tv-styles.css (10.15 to 10.16, for the TV mirror on phones) is gone: party phones now run the game page itself.
