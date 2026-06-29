# GeoWalker 🧭

> A Digital Archaeologist's Adventure — an educational exploration game built on
> the design plan in the project brief.

GeoWalker drops you into a historical location and challenges you to **explore a
360° panorama, solve hotspot puzzles, collect Compass Fragments, and find the
sealed exit.** This build ships **three fully playable levels** you can pick from
the start screen:

- 🏜 **The Great Pyramid's Secret** — Giza Plateau (_Ancient Wonders_)
- 🏛 **Blood & Glory of the Arena** — the Roman Colosseum (_Classical Cities_)
- 🌴 **The Jungle Throne** — Angkor Wat (_Lost Empires_), with a green rainforest palette

## ✨ What's implemented

| System | Status |
| --- | --- |
| Start-screen **level select** across worlds + in-game **return to menu** | ✅ |
| **Procedural audio** — per-world ambient music + interaction SFX, with a mute toggle | ✅ |
| 360° panorama navigation (drag to look, walk/travel between locations) | ✅ |
| **Two viewer modes** — real Google Street View **or** a built-in simulated panorama | ✅ |
| **Free movement** (live mode) + **fast-travel** menu (any location, any time) | ✅ |
| Hotspot system (heading-projected, pulsing icons) | ✅ |
| Three mini-game types: **Quiz**, **Riddle**, **Drag-and-drop restoration** | ✅ |
| Clue / inventory system ("Satchel") | ✅ |
| **Animated compass** — fragments snap in on each solve; a "Compass Restored" flourish on the last | ✅ |
| Compass HUD pointing toward the exit + "fog of war" (uncalibrated until first fragment) | ✅ |
| Locked exit that requires all Compass Fragments | ✅ |
| Win screen with an unlocked educational **Codex** entry | ✅ |

## 🚀 Run it

```bash
cd GeoWalker
npm install
npm run dev
```

Vite opens `http://localhost:5173` automatically. **No API key is required** —
the game runs in **Simulated Mode** out of the box.

### Enable real Google Street View (optional)

1. Get a key from the [Google Maps Platform console](https://console.cloud.google.com/google/maps-apis)
   and enable the **Maps JavaScript API**.
2. Copy `.env.example` to `.env.local` and set:
   ```
   VITE_GOOGLE_MAPS_KEY=your_key_here
   ```
   (or paste it into `INLINE_KEY` in `src/config.js`).
3. Restart `npm run dev`. The badge in-game will read **🛰 Live Street View**.

To force simulated mode even with a key present, set `VITE_FORCE_SIMULATED=true`
in `.env.local` (or `FORCE_SIMULATED = true` in `src/config.js`).

> **Securing the key (client-side keys are public):** in the Google Cloud
> Console add an **HTTP referrer restriction** listing your origins — for local
> dev that's `http://localhost:5173/*` and `http://localhost:4173/*` — plus your
> deployed domain, and set a **daily quota cap** per API to hard-limit spend.

## 🧪 Testing

A headless Playwright script plays the entire level end-to-end (solves all three
mini-games, walks the node graph, breaks the seal, asserts the win/Codex screen,
and fails on any console error):

```bash
# in one terminal:
npm run build && npm run preview -- --port 4173
# in another:
VITE_FORCE_SIMULATED=true npm run build   # test runs against the simulated viewer
npm run test:e2e
```

## 🎮 How to play

1. **Drag** anywhere on the panorama to look around (360°).
2. **Move freely:**
   - In **Live Street View**, click the road / Google's navigation arrows to walk
     around naturally, just like Google Maps.
   - In **Simulated Mode**, click the floating ground arrows to step to any location.
3. **Travel anywhere, anytime:** open the **🗺 Travel** menu (top-left) to jump
   directly to any location in the level from wherever you are.
4. **Click pulsing icons** (🔍 magnifier / 📜 tablet) to investigate a hotspot
   and trigger its mini-game. Solving it rewards a **Compass Fragment** and a clue.
   (In live mode, a location's hotspot appears once you're within ~80 m of it.)
5. Collect all **3 fragments**, travel to the **Sealed Chamber**, and **break
   the seal** to win.

Use **☰ Menu** (top of the screen) to return to the world select at any time,
and the **🔊** button to mute/unmute audio (your choice is remembered).

> Tip: the Sphinx riddle genuinely requires looking at the statue — turn around
> at the Sphinx to see its (noseless) face.

> Note: reloading live Street View many times in quick succession can briefly
> trip Google's tile rate-limit (HTTP 429), showing a black panorama. It clears
> on its own — just wait a moment and reload. Normal play stays well under it.

## 🏗 Architecture

```
src/
  config.js               # API-key detection → chooses real vs simulated mode
  data/levels.js          # Level manifest: node graph, hotspots, challenges, codex
  game/
    gameState.jsx         # useReducer + context: position, heading, inventory, phase
    geo.js                # bearings, angle math, heading→screen projection
    mapsLoader.js         # loads the Google Maps JS API once
  components/
    PanoramaViewer.jsx    # picks FallbackPanorama or StreetViewPanorama
    FallbackPanorama.jsx  # hand-built simulated 360° engine (SVG monuments)
    StreetViewPanorama.jsx# real Google Street View; movement uses our node graph
    Monuments.jsx         # stylised SVG silhouettes (pyramid, sphinx, columns…)
    HotspotOverlay.jsx    # heading-projected interactive hotspots
    NavArrows.jsx         # ground navigation arrows between graph nodes
    CompassHUD.jsx        # exit-pointing compass + fragment pips
    InventoryHUD.jsx      # collected fragments + clues
    ChallengeModal.jsx    # hosts the active mini-game
    challenges/           # QuizChallenge, RiddleChallenge, DragDropChallenge
    StartScreen.jsx / WinScreen.jsx / GameView.jsx / Toast.jsx
```

**Key idea:** both viewer modes report `{ heading, fov }` through one callback,
and every overlay (hotspots, nav arrows, monuments, the exit door) is positioned
by the same `projectHeadingToX()` projection. So the simulated and live modes
behave identically and stay perfectly aligned.

## 🗺 Adding levels

Append another level object to `src/data/levels.js` following the `GIZA_LEVEL`
shape (nodes with `mapPos` + `streetView` + `scene`, `hotspots` with a
`challenge`, and a `codex`). The engine is data-driven — no component changes
needed for new quizzes/riddles/puzzles.

## 📋 Vs. the design brief

- **Phase 1 (MVP):** ✅ Street View integration, free navigation, quiz hotspot.
- **Phase 2 (Game systems):** ✅ Clue/inventory, 3 mini-game types, compass + fog-of-war, fast-travel.
- **Phase 3 (Content/polish):** in progress — **two** polished levels across two
  worlds, atmospheric art, animated compass, and the Codex. (Remaining brief
  items: more levels, ambient audio, the .NET/Firebase backend for persistent
  scores — the data-driven engine is structured to add these.)
