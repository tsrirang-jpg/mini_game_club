# Mini Game Club

A responsive poker club inspired by the visual structure of pokerroom.games, using original CSS table/card artwork and Mini Game Club branding.

Run `npm run dev`, then open http://127.0.0.1:5188. No dependencies are required.

## Features

- Thai home page, game gallery, mobile navigation, rules and hand rankings.
- Six-seat Texas Hold'em and two-seat Heads-Up practice tables.
- Fold, check/call, raise, pot sizing, all-in, showdown and split pots.
- Sequential card dealing, hole-card flips, and staged flop/turn/river reveals, with reduced-motion support and cancellation when leaving the table or resizing.
- Bankroll calculator for virtual chips.
- Reference-matched table UI with a navy header, animal player badges, red card backs, gradient betting buttons, and Inter typography.
- Winner banner and payout badges, best-five card highlights, dimmed unused cards, and a Next Hand control.
- Session hand history and statistics, player-name/table-size settings, and optional sound (muted by default).

## Practice rules

This is a simplified single-player trainer: the human acts once per street; bots call or fold without reraising. Every hand starts with 1,000 virtual chips per player. No persistent bankroll, accounts, multiplayer, deposits or withdrawals. Omaha, Short Deck, Crazy Pineapple and Sit & Go currently provide rules only.

## Files

- `index.html`: page and dialogs
- `styles.css`: responsive theme and card/table artwork
- `table.css`: reference table layout, local font declarations, and result styling
- `fonts/`: Inter, Fredoka and Cinzel WOFF2 subsets with their licenses
- `app.mjs`: browser interactions
- `poker.mjs`: shuffle, hand evaluation and practice table
- `server.mjs`: local static server with explicit public routes

Inter, Fredoka and Cinzel load from the local `fonts/` directory. Thai text uses Noto Sans Thai from Google Fonts when available, with system fallbacks. Game logic runs locally in the browser.

## Render deployment

The existing Render service can use `npm ci --include=dev && npm run build` and `npm start` without changing its commands. In production, the server listens on `0.0.0.0` using Render's `PORT`. The `/health` endpoint reports readiness, the service name, and `RENDER_GIT_COMMIT` when available, so a live deployment can be matched to its source commit.
