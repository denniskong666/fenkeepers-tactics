# Nightbloom — Keepers of the Fen

Three woodland guardians have until nightfall to clear five floating groves.
Luma marks enemies with pollen, Bram pushes them into thorns, and Pip pulls
stragglers into range for a chain burst.

![Luma previews a pollen attack in Lantern Fen](screenshots/01-opening.jpg)

## Play offline

Open `game/index.html` in desktop Chrome. All scenery and characters are drawn
in the game. The soundtrack is synthesized in the browser. No install or
network access is needed to play.

- Click a highlighted tile to move, then select a target. Casting ends the turn.
- Press 1 or 2 to select a skill. Z undoes movement before your action.
- T shows enemy threat zones. Space guards. H opens the field guide.
- M toggles audio. Arrow keys move the cursor, and Enter confirms the action.
- The menu lets you retry a grove or choose Dawn, Dusk or Eclipse difficulty.

## Build the entry

Use Node.js 22.18 or later. Supply an empty local output directory.

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies the game and its four browser screenshots, then writes the
dossier using the unmodified make.fun kit library in `vendor/`.

## Competition

Prepared for [Make the best turn-based tactics game](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).
The links below show the competition and any official results.

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/denniskong666/fenkeepers-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/denniskong666/fenkeepers-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
