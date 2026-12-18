# rookery

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Poorya0128/rookery/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Poorya0128/rookery/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

> Badge note: owner `Poorya0128`, repo `rookery` — the GitHub repository is
> not yet created, so the rank/reward badges are placeholders until it exists
> and an entry is submitted.

ROOKERY is a rooftop card duel for desktop Chrome. You are the keeper of a
rooftop rookery; five rival birds — from Pipkin the Finch to Sovereign
Corvus — challenge your court across three perches. Every round you spend
Glint to commit cards face-up to the perches while the rival commits face
down, then press CLASH! and watch the perches resolve left to right. Suits
counter each other in a wheel (Ruby > Emerald > Sapphire > Amber > Ruby),
and four combo axes — Flock, Chorus, Twins and Prism — stack on top, so a
small card in the right place beats a royal in the wrong one. Stash a card
in the Nest and it grows stronger every round it waits. Win a duel and
draft one of three trinkets that bend the rules for the rest of the run.

Four ways to play: the 5-rival Campaign, a Quick Duel against any rival
with any deck, the UTC Daily Seed (same duel for everyone, all day), and
the endless Gauntlet, where each wave's rival arrives with more Resolve.
All art is drawn and all sound is synthesized by the game's own code; it
makes no network requests and saves progress in your browser.

## How to play

- **Select** a hand card with keys `1`–`6` (or click / drag it).
- **Play** it to a perch with `Q` / `W` / `E` (or click / drop on a perch).
  Playing costs Glint; each perch holds up to 4 cards per side.
- **Nest**: press `N` (or click the nest) to stash the selected card for
  free — it gains +1 power per round it waits. Press `0` to select the
  nested card and play it later.
- **Undo** with `Z` — until you peek or draw, which locks the round.
- **Hint** with `T` for the best line the board can see.
- **CLASH!** with `Enter`: perches resolve left to right; the margin
  becomes damage to the loser's Resolve. Reduce the rival to 0 before
  round 8 ends — or be ahead when the final judgement falls.
- `H` help, `C` codex, `O` settings, `M` mute, `Esc` pause.

## Run it

```sh
node serve.ts
# then open http://127.0.0.1:8080

# build the hand-in (writes out/dossier.json)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

# screenshots + sealed gate
node tests/capture.mjs --url http://127.0.0.1:8080
node tests/gate.mjs out
```

## Build session disclosure

ROOKERY was built in a single directed build session for the make.fun
"best card game" bounty: a detailed design guide (rules, content catalog,
layout geometry, module contracts) was written first, then AI coding
agents implemented the game module by module against that guide — pure
engine, procedural canvas art and Web Audio, flow/input, and this shell —
with screenshots captured from real seeded engine states (no mocked
boards). `vendor/makefun-game.ts` is the unchanged make.fun kit library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
