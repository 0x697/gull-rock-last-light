# gull-rock-last-light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/0x697/gull-rock-last-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/0x697/gull-rock-last-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Light of Gull Rock** — a complete, original point and click game in one
stormy night. You are Wren, apprentice keeper of Gull Rock lighthouse. The lamp has
gone dark and the ship *Merryweather* is closing on the rocks. Read the keeper's
logbook, oil the reservoir, strike the flint, free the seized crank, and turn the
lens before the ship runs out of sea.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Click to walk. Click a hotspot to look, take, or use. Click an inventory item, then
click where to use it. Talk to Soot the cat: she remembers what you did. The game
is static files under `game/` with no network requests and no build step; all art is
drawn in code and all sound is synthesized with WebAudio.

## The puzzle

Oil in the reservoir first, then flint on the wick, then oil in the crank's axle,
then turn the crank. Wrong order gets a story answer, not a shrug. A ship meter
counts down the *Merryweather's* approach; run out of sea and she strikes the rocks.

## Shots

`screenshots/` holds four real renders of the game's own code, staged by
`game/src/shots.js` through `?shot=start|talk|crank|end`: the cover, the cat
conversation, the crank puzzle, and the lit lamp.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
