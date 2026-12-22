# Sahra

Party games for the group, on one TV: Trivia Night, Bidding Wars, Hot Seat, The Crowd Says, Top Ten Clash and Who Is Closest?

## Run it
Open `index.html` from any static host (GitHub Pages works). The board games run with no server. Phone play (join codes, phone bidding, phone boards) talks to `/api/*`, which needs the Sahra Cloudflare Worker, so on a static host those switches won't connect. Create party / Join party (v10.9, `join.html`, `additions/party.js`, `party/relay.js`) needs no server of its own: one phone per team joins by code or QR from any network and picks clues and sends answers in Trivia Night, The Crowd Says, Top Ten Clash and Who Is Closest?. Every device in the party runs the game itself in its own layout and plays the same numbered actions in the same order (v10.18, `party/boot.js`), so anyone can play it from there.

## Change it
`index.html` is generated. Don't edit it by hand.

- `base/index-v9.47.html`: the original v9.47 page, untouched.
- `additions/`: the v10 changes (new games, home screen, styles) and `apply.py`, which builds `index.html` from the base.

```
python3 additions/apply.py
```

See `IMPORT-NOTES.md` for what changed and what's still missing (photos, sounds, icons and phone pages from the original repo).
