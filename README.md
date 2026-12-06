# Sahra

Party games for the group, on one TV: Jeopardy Night, Bidding Wars, Hot Seat, The Crowd Says and Top Ten Clash.

## Run it
Open `index.html` from any static host (GitHub Pages works). The board games run with no server. Phone play (join codes, phone bidding, phone boards) talks to `/api/*`, which needs the Sahra Cloudflare Worker, so on a static host those switches won't connect.

## Change it
`index.html` is generated. Don't edit it by hand.

- `base/index-v9.47.html`: the original v9.47 page, untouched.
- `additions/`: the v10 changes (new games, home screen, styles) and `apply.py`, which builds `index.html` from the base.

```
python3 additions/apply.py
```

See `IMPORT-NOTES.md` for what changed and what's still missing (photos, sounds, icons and phone pages from the original repo).
