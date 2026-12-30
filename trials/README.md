# Banneret

**A turn-based tactics RPG made for a phone held upright.** You lead a small company across a hand-built world, one grid battle at a time, in the spirit of the Fire Emblem games of the Game Boy Advance, with a story, people, art and music of its own.

### [▶ Play it in the browser](https://danielgebhardt.github.io/fe/)

Free, with no account and nothing to download first.

<p align="center">
  <img src="docs/title.webp" width="24%" alt="The title screen: a young squire holds a red banner with a white bird in a green field">
  <img src="docs/world.webp" width="24%" alt="The world map, with roads, towns and the next chapter to march to">
  <img src="docs/forecast.webp" width="24%" alt="A battle on the map, with the forecast of an attack: damage, hit and crit for both sides">
  <img src="docs/fight.webp" width="24%" alt="A fight seen from the side: a mounted paladin's javelin hits an armored knight">
</p>

## What's in it

- **A complete story**: a prologue and 26 chapters, about 20 hours long.
- **More on the side**: 15 side battles and a 12-floor tower where every floor has a rule of its own, about 30 hours with everything.
- **Battles that differ**: besides beating everyone, you seize a fort, hold out for eight turns, sneak past guards or keep ahead of the tide.
- **Weapons that answer each other**: sword beats axe, axe beats lance, lance beats sword, and magic has a triangle too. The forecast shows what a fight will do before you agree to it.
- **People who grow**: they level up, choose what to become when they are promoted, and grow close to those they fight beside.
- **Your choice of stakes**: in Classic, whoever falls is gone for good. In Casual, they are back for the next battle.
- **Kind to your time**: the game saves after every step, so you can close it in the middle of a battle. You can also go back to the start of a turn.

## How to play

Tap one of your people, tap where to go, then choose what to do. Tap a foe in reach to see the forecast first; nothing is final until you press the big button. Hold a finger on anyone to read about them, and tap the ⚠ button to see where foes can strike. The game explains the rest as it comes up.

**Install it like an app.** It then opens full screen and plays offline.

- **Android (Chrome)**: open the menu and choose *Add to Home screen* or *Install app*.
- **iPhone (Safari)**: tap *Share*, then *Add to Home Screen*.

It also plays sideways and in a computer's browser. The browser needs WebGL 2, which current ones have. Saves stay on your device; a game can be copied as text to move it to another one.

## Spoilers

The story is in this repository. To play without knowing it, stay out of files that start with `SPOILERS`, and out of `src/story/`, `tests/`, `tools/`, `e2e/` and `CLAUDE.md`. Pull requests and this page are meant to be safe.

## How it's made

TypeScript, [Three.js](https://threejs.org) and Vite. **The repository holds no art or sound files for the game**: people, land, faces, music and effects are all modeled, painted or played by code. The scenes are 3D, drawn small and enlarged by whole pixels, which gives them their pixel-art look.

| Folder | What it does |
|---|---|
| `src/rules/` | The battle itself, with no drawing: movement, fights, the foes' decisions |
| `src/story/` | Maps, scenes and people (**spoilers**) |
| `src/game/`, `src/ui/` | Playing a battle, the world map, saves, menus |
| `src/gfx/`, `src/world/`, `src/figure/`, `src/art/` | The renderer, the land, the people and their portraits |
| `src/audio/` | Songs written as notes, and the instruments that play them |
| `tests/`, `e2e/`, `tools/` | Rule tests, checks that play in a real browser, and tools for balance and pictures |

### Run it yourself

You need the Node version in [`.nvmrc`](.nvmrc).

```sh
npm ci
npm run dev      # http://localhost:5210
```

| Command | What it does |
|---|---|
| `npm test` | Rules, maps, story and whole battles played on paper |
| `npm run build` | Type check and build into `dist/` |
| `npm run e2e` | Every browser check; `npm run e2e turns round` runs only those named. Needs Playwright's Chromium (`npx playwright install chromium`) |
| `npm run format` | Prettier, which the checks on GitHub insist on |

Changes come in through pull requests, and every merge to `main` is tested and published to the live game.

[`CLAUDE.md`](CLAUDE.md) explains the code in depth (**spoilers**), and [`SECOND-GAME.md`](SECOND-GAME.md) says what another game of this kind can start from.

## More games

Banneret is one of several: see [the games page](https://danielgebhardt.github.io/games/).
