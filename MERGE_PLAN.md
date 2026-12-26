# Merge Plan: Dead Tide × BO1 Zombies Co-op

This document describes what lives in **`avpetro/dead-tide`** versus **`AllanLotta/bo1-zombies-coop`**, why assets could not be copied verbatim, what was added natively to Dead Tide, and how to build, test, and push.

## Repository Comparison

| Aspect | `avpetro/dead-tide` | `AllanLotta/bo1-zombies-coop` |
| --- | --- | --- |
| Type | Standalone Three.js + Cloudflare Workers co-op zombie FPS | Chrome extension + WebSocket relay wrapper for `vel.gg/bsz` |
| Assets / 3D Models | Full procedural + Blender `.dtm` geometry, textures, audio, maps | **None** — no extractable 3D models, maps, textures, or sounds |
| Core Gameplay | Crisp mouse-aiming FPS, waves, shop, perks, squads, server sim | Memory-patching + console command relay for the external `vel.gg` WASM engine |
| Reusable Ideas | Base engine & architecture | BO1 weapon roster, Wonder Weapon archetypes, Fun Mode controls, Gamepad API mapping, dark card UI |

> **Important:** Because `bo1-zombies-coop` is a Chrome extension/relay for `vel.gg` with no extractable 3D assets, we implemented **BO1-inspired procedural weapons, Wonder Weapon mechanics, Three.js VFX, Fun Mode controls, and optional gamepad support** directly inside Dead Tide while keeping Dead Tide's crisp mouse-aiming intact.

## File Map

### New Modules (`src/tide/`)

| File | Responsibility |
| --- | --- |
| `src/tide/bo1-arsenal.js` | BO1 weapon metadata, Pack-a-Punch names/multipliers/emissive colors, and helpers (`isWonderWeapon`, `papName`, `bo1WeaponMeta`). |
| `src/tide/bo1-fun.js` | Pure, DOM-free Fun Mode state machine & validation (shared between Node tests and Cloudflare Workers). |
| `src/tide/bo1-fx.js` | GPU-friendly Three.js VFX for Ray Gun plasma splash, Wunderwaffe chain lightning, Thundergun shockwave, Winter's Howl frost burst, and PaP emissive shimmer. |
| `src/tide/bo1-ui.js` | Shadow DOM-isolated collapsible **BO1 Fun Mode & Arsenal** overlay card (`F9` or corner pill), callback-driven via `createBo1Panel({ onAction, getState })`. |
| `src/tide/gamepad.js` | Optional PlayStation / Xbox Gamepad API support with radial deadzone, aim curve, ADS scaling, and passive no-op when no controller is connected. |

### Updated Modules

| File | Change |
| --- | --- |
| `src/tide/shared.js` | Added BO1 weapons (`raygun`, `thundergun`, `wunderwaffe`, `freezegun`, `galil`, `commando`, `rpk`, `spas`) with `splash`, `knockback`, `chain`, `chill`, `wonder`, `bo1` flags while keeping all existing Dead Tide weapons untouched. |
| `src/tide/gear.js` | Added higher-detail procedural 3D first-person weapon viewmodels for the BO1 arsenal (glowing coils/rings, wide air barrel, vented cryo chamber, rails/drums/stocks). |
| `src/match.js` | Integrated Wonder Weapon combat effects (splash, knockback cone, chain lightning, cryo slow) and optional Fun Mode message handling backed by `bo1-fun.js`. |
| `src/tide/render.js` | Moody BO1-inspired rim/fill lighting contrast and optional `bo1-fx.js` VFX hook. |
| `src/tide/post-fx.js` | Refined tone mapping / bloom balance to keep aiming visibility crisp over the reticle. |
| `src/tide/client.js` | Coordinator wiring for `bo1-ui.js`, `gamepad.js` (when a pad is connected), and Wonder Weapon FX triggers. |

### Documentation

| File | Responsibility |
| --- | --- |
| `MERGE_PLAN.md` | This overview, architecture rationale, file map, and run/test/push guide. |

## How to Build, Run, and Test

Dead Tide uses bare module imports (for example, `'tide/bo1-ui.js'`), validated and bundled by `build.py`:

```bash
cd /home/antigravity/dead-tide

# Build portable public/index.html, hosted/index.html, and Cloudflare simulation
python3 build.py
# or:
npm run build

# Run the Node test suite
npm test

# Run locally with Wrangler (builds automatically via predev)
npm run dev
```

## Optional Controller Controls (`gamepad.js`)

Active **only** when a controller is connected via the browser Gamepad API; mouse/keyboard aiming is never blocked or altered otherwise.

| Input (PS / Xbox) | Action |
| --- | --- |
| Left Stick | Move (analog, 16% radial deadzone) |
| Right Stick | Look (12% deadzone, 1.6 aim curve, halved while ADS) |
| `R2` / `RT` | Fire |
| `L2` / `LT` | Aim Down Sights (ADS) |
| `Square` / `X` | Reload |
| `Cross` / `A` | Jump |
| `Circle` / `B` | Crouch (tap) / Prone (hold) |
| `Triangle` / `Y` | Next weapon |
| `L3` | Toggle sprint (releases near stick center) |
| `R3` | Melee |
| `L1` / `R1` (`LB` / `RB`) | Special / Grenade |
| D-Pad | Weapon slots 1–4 |
| `Options` / `Start` | Pause |

## Pushing Changes to GitHub

```bash
cd /home/antigravity/dead-tide
git status
git add src/tide/bo1-arsenal.js src/tide/bo1-fun.js src/tide/bo1-fx.js src/tide/bo1-ui.js src/tide/gamepad.js \
  src/tide/shared.js src/tide/gear.js src/tide/render.js src/tide/post-fx.js src/tide/client.js src/match.js MERGE_PLAN.md
git commit -m "feat: add BO1-inspired arsenal, Wonder Weapon VFX, Fun Mode UI, and optional gamepad support"
git push origin main
```

If pushing to your own fork, add it as a remote first (`git remote add fork <url> && git push fork main`).
