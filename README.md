# Sahra

Party games for the group, on one TV: Trivia Night, Bidding Wars, Hot Seat, The Crowd Says, Top Ten Clash, Who Is Closest? and Quickfire

## Run it
Open `index.html` from any static host (GitHub Pages works). The board games run with no server. The original phone modes (join codes, phone bidding, phone boards) talk to `/api/*`, which needs the Sahra Cloudflare Worker, so on a static host their switches are hidden (v10.21). Create party / Join party (v10.9, `join.html`, `additions/party.js`, `party/relay.js`) needs no server of its own: one phone per team joins by code or QR from any network and picks clues and sends answers in Trivia Night, The Crowd Says, Top Ten Clash and Who Is Closest?. Every device in the party runs the game itself in its own layout and plays the same numbered actions in the same order (v10.18, `party/boot.js`), so anyone can play it from there, Hot Seat and Bidding Wars included. In Quickfire (v10.23) every phone is its own player.

## Change it
`index.html` is generated. Don't edit it by hand.

- `base/index-v9.47.html`: the original v9.47 page, untouched.
- `additions/`: the v10 changes (new games, home screen, styles) and `apply.py`, which builds `index.html` from the base.
- `additions/facts.json`: answers that changed since the base page was built, and new clues. `additions/changes.json`: the version history on the home screen.

```
python3 additions/apply.py
```

See `IMPORT-NOTES.md` for what changed and what's still missing (photos, sounds, icons and phone pages from the original repo).
