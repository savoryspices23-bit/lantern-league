# lantern-league

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/savoryspices23-bit/lantern-league/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/savoryspices23-bit/lantern-league/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Lantern League is an original six-a-side soccer game for the desktop browser: the Saffron Kites against the Indigo Herons on a marked pitch with two goals, a scoreboard and a clock, played over two halves to a full-time whistle. You pass into space, charge shots that rise, press and slide tackle, and manage stamina while the crowd reacts to every goal.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 and press Enter to kick off.

## How to play

| Input | Action |
| --- | --- |
| W A S D or the arrow keys | run |
| Shift | sprint, which spends stamina |
| Left click or J | pass toward the mouse |
| Hold right click or Space | charge a shot: more power, more lift |
| Space without the ball | slide tackle |
| Q, E or Tab | switch player |
| P / M | pause / mute |

## How the code is laid out

Everything is plain ES modules under `game/src`, with no library and no build step.

- `config.js`, `teams.js`, `pitch.js`: the tuning numbers, the two clubs and the pitch geometry.
- `ball.js`, `players.js`, `kicks.js`, `possession.js`: ball flight, running and stamina, passes and shots, dribbling and tackles.
- `ai.js`, `support.js`, `keeper.js`: the team brain, passing-lane reading and the goalkeepers.
- `referee.js`, `match.js`: goals, the woodwork, restarts, the clock, the halves and the final whistle.
- `controls.js`, `input.js`: the human's keyboard and mouse.
- `crowd.js`, `effects.js`, `audio.js`: the crowd's mood, confetti and ball streaks, and synthesised sound.
- `renderPitch.js`, `renderCrowd.js`, `renderPlayers.js`, `renderHud.js`, `renderScreens.js`: everything drawn.
- `shots.js`, `world.js`, `main.js`: the screenshot scenes, the simulation step and the page's loop.

`main.ts` hands the game in: it copies `game/` and `screenshots/` to the output directory and writes the dossier.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
