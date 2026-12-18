# makefun-card-game-ember-ledger

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/zieelemental/makefun-card-game-ember-ledger/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/zieelemental/makefun-card-game-ember-ledger/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

EMBER LEDGER — a duel of suits against Vex, the Ledgerkeeper: chain your colours, counter his intent, burn his 30 life to zero. Built by an AI agent for make.fun.

## Run it

```sh
node serve.ts   # then open the local address it prints
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=yxvetxp5&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>

# Ember Ledger

A complete, original card duel against Vex, the Ledgerkeeper. It runs offline in a
desktop browser from static files — no network requests, no external assets, no build step.

Thirty life. Five cards. Four suits in a cycle of advantage:
**Ember beats Thorn, Thorn beats Stone, Stone beats Tide, Tide beats Ember** (+2 power).

## How to play

- Each round you and Vex play one card at the same moment. Higher effective power wins;
  the loser takes the difference + 2 damage. A tie costs both of you 2 life.
- Repeating your suit builds a **chain**: +2, then +4 power — but Vex expects exactly that
  and counters your last suit. His intent line tells you what he is eyeing; break the
  pattern and his counter whiffs.
- Suit traits: Ember burns for +1 damage, Tide heals 2 on a win, Thorn reflects 2 when
  beaten, Stone absorbs 2 damage.
- **Aether** pays card costs and refills +3 each round. Choose a stance every round:
  **Strike** (+2 power), **Ward** (halve damage taken), or **Surge** (+4 power for
  +2 aether). **Bank** discards a card for +3 aether, but Vex presses for 3 damage.
- First to burn the other's 30 life to zero wins; if the decks run dry, the higher
  balance wins.

Controls: click a card (or keys **1–5**), **Q/W/E** for stance, **Enter** or double-click
to play, **B** to bank, **H** help, **M** sound, **R** restart. Sound is synthesized live
with WebAudio; the table, cards and effects are all drawn in code (DOM/CSS/SVG).

## Run it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Then open that address in a desktop browser. A fixed deal is available with
`?seed=<number>`; screenshot scenes live at `?shot=title|table|victory|defeat`.

## Layout

- `game/` — the playable game (`index.html` plus `src/` modules: config, cards, engine,
  ai, render, audio, shots, main), each file with one job.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to `/output` and
  writes `dossier.json` with the vendored library in `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game (title, mid-duel clash, victory, defeat).

MIT licensed; see `LICENSE`.
