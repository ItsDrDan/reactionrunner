# Reaction Runner! art brief

**v1.10 world art (2026-12-18): 24 more pictures, made in one ChatGPT chat and wired into the canvas:** `bg-zone-lab|fire|ice|spill|tunnel|bridge|neon` (16:9, the far end's floor line is at 41% of the height and the walls end at 64%; below that is plain floor), `ob-bench`, `ob-cart`, `ob-drain`, `ob-crates`, `ob-hood`, `pick-atom`, `pick-time`, `crate-catalyst`, `crate-goggles`, `crate-magnet`, `gate-bal` (2:1, the top 30% is a blank sign board that the game crops off), `gate-arches` (3:1, open arches), `prop-shelf`, `prop-eyewash`, `prop-cabinet`, `prop-flask-stand`, `panel-header`. Prompts: style block (flat cartoon, thick dark-navy outlines, bright flat colors, small white four-point sparkles; no words; cutouts on plain white) plus one line per picture, as listed in the v1.10 README entry. Full-size PNGs + the zip are in art-src/world/.

**Status (2026-12-17): all 40 pictures made in ChatGPT and wired in (30 in v1.1, the last 10 in v1.7.1: `ach-school`, `ach-stars`, `ach-fifty`, `ach-streak`, `ach-allrun`, `ach-endless`, `ach-score`, `ach-check`, `ach-fix` and the `mode-check` tile).** Badges added later without a prompt here (v1.6's `daily3`, `daily7`, v1.6.1's `lvl5`, `lvl10`) still show their emoji. The prompts are in ART-PROMPTS.md. Source PNGs stay out of git (art-src/ is ignored).

**37 pictures in all:**
- A. Logo and share picture: 2
- B. The cast: 6
- C. Mode tiles: 3
- D. Scenes: 10
- E. Badges: 15
- F. Backdrop: 1

**Best order:** A (the logo, so the Study Hub tile is done first), then B (Fizz, because the scenes show her), then C, D, E, F.

## How to use this with ChatGPT

1. Start one chat. Attach two pictures from another game as the style guide: `trailmixture/assets/logo.webp` and `trailmixture/assets/mode-school.webp`.
2. Paste the style block below once.
3. Ask for one picture per message. Paste the line for that picture and its size. For Fizz, also attach the first approved picture of her, so the look stays the same.
4. Save each file under the name in this brief. Put them all in one folder and send me the zip.

**Style block to paste:**

> Draw in the same style as the attached pictures: flat cartoon, thick dark-navy outlines, bright flat colors with simple shading, small white four-point sparkles. The setting is a bright, friendly chemistry lab turned into a running track: a long cream-and-tan checkerboard lab bench that runs into the distance, glassware on the sides, sky-blue windows. Accent colors are coral, sky blue, mint, gold and lavender. No words, letters, numbers or chemical formulas anywhere in the picture. Friendly and full of energy, never scary. Keep the main subject centered with a little empty space around it.

## The cast (read this before B and D)

**Fizz** is the runner, a living Erlenmeyer flask. Paste this description with every picture of her:

> Fizz: a clear glass Erlenmeyer flask with a thick sky-blue outline, about half full of bubbly mint-green liquid, with a dark band around her neck like a sweatband. She has big friendly eyes and a determined grin on the glass just above the liquid, short sky-blue arms and two short sky-blue legs with little running shoes. Small bubbles rise out of her open top when she runs fast. She is quick, brave and never gives up.

**The gates**, which appear in several pictures:

> A balance gate: a tall wall of warm gold wooden planks across the whole track under a dark-navy sign bar, with one narrow opening cut in the middle. The opening's shape changes (tall and thin, low and wide, tilted, or high up). A lane gate: three colored archways side by side (coral, sky blue, mint), one per lane.

**Fizz's four poses** (the game squashes the drawn flask into these shapes to fit the opening):

> Squeeze: Fizz pulled tall and thin, arms tight to her sides. Duck: Fizz squashed low and wide, knees bent. Lean: Fizz tilted sideways about 30 degrees, one arm out for balance. Jump: Fizz in the air, legs tucked up.

## A. Logo and share picture (2 pictures)

- `logo.png`: round badge, 512 × 512, transparent outside the circle. Inside: the lab-bench track running into the distance, and Fizz running toward the viewer with speed lines and bubbles flying from her top. Behind her, a gold plank wall with a narrow opening. Big, simple shapes, so it still reads at 64 px. **This is also the game's tile on the Study Hub.**
- `share.jpg`: 1200 × 630, no transparency. The link preview picture. A wide view down the track: Fizz mid-stride in the middle lane, glowing atoms floating along the lanes, and a gold balance wall ahead with a tall thin opening. Leave a plain light area in the top-right third.

## B. The cast (6 pictures)

Each one has a transparent background. The 512 × 512 pictures are portraits for lessons, hints and results (head and upper body). The pose pictures are full figure, 1024 × 1024.

| File | Size | Picture |
|---|---|---|
| `por-fizz.png` | 512 × 512 | Fizz smiling, a few bubbles rising (lesson coach) |
| `por-fizz-cheer.png` | 512 × 512 | Fizz cheering, both arms up, bubbles and sparkles bursting out (level cleared) |
| `por-fizz-oops.png` | 512 × 512 | Fizz sitting on the track, a little dizzy, liquid sloshing, a sheepish grin (knocked off) |
| `pose-squeeze.png` | 1024 × 1024 | Fizz in the squeeze pose, passing through a tall thin opening |
| `pose-duck.png` | 1024 × 1024 | Fizz in the duck pose, passing through a low wide opening |
| `pose-lean-jump.png` | 1024 × 1024 | Two Fizzes side by side: one leaning through a tilted opening, one jumping through a high opening |

## C. Mode tiles (3 pictures)

Each one is a round badge, 512 × 512, with a gold rim and transparent outside the circle.

- `mode-school.png`, **Runner School**: Fizz stopped at a gold wall with a small graduation cap on, pointing at the opening like a coach.
- `mode-run.png`, **Run Levels**: the track with a checkered finish banner far ahead and three gold stars above it.
- `mode-endless.png`, **Endless Run**: Fizz sprinting with long speed lines, a sand-timer shape in the corner.
- `mode-check.png`, **Skill Check** (v1.2): Fizz at a small school desk with a pencil and a test paper, focused and confident.

## D. Scenes (10 pictures)

Each one is a wide scene, 1536 × 1024, with no transparency. Keep the bottom third simple and fairly plain, because a text box sits there. The first 8 show at the start and end of each Runner School lesson.

1. `scene-count.png` (lesson 1, Count the atoms): Fizz at a gold wall, small glowing atoms lined up in two neat groups on either side of a seesaw that is perfectly level.
2. `scene-poly.png` (lesson 2, Polyatomic ions as units): clusters of small balls stuck together as one piece rolling along the lane like bowling balls, Fizz hopping over one.
3. `scene-burn.png` (lesson 3, Combustion): a lane lined with small friendly flames and puffs of steam, Fizz running past wearing safety goggles.
4. `scene-types.png` (lesson 4, Name the type): the track splits into three colored archways (coral, sky blue, mint); Fizz picks one.
5. `scene-predict.png` (lesson 5, Predict the product): Fizz holding up a puzzle piece that fits a gap in a row of glowing pieces.
6. `scene-act.png` (lesson 6, Does it react?): a ladder of shiny metal rungs, each rung a different metal color, the top rungs glowing brighter; Fizz climbing it.
7. `scene-sol.png` (lesson 7, Precipitate or not?): two beakers on the bench, one clear and one with a cloud of solid settling at the bottom; Fizz peering in.
8. `scene-net.png` (lesson 8, Net ionic equations): a crowd of small round ion creatures standing in the stands watching, while two ions in the middle of the track hold hands and glow. The ones watching are the spectators.
9. `scene-run.png` (a Run Level cleared): Fizz bursting through a checkered finish banner, confetti and bubbles everywhere.
10. `scene-endless.png` (an Endless Run ends): Fizz resting on the track at sunset, catching her breath, with a long trail of cleared gates behind her.

## E. Badges (15 pictures)

Each one is a round badge, 512 × 512, transparent outside the circle. Use bronze rims for badges 1–5, silver for 6–10 and gold for 11–15. One simple object per badge, big enough to read at 48 px. File names are `ach-` plus the badge key.

| # | File | Badge | Picture |
|---|---|---|---|
| 1 | `ach-first.png` | First Gate | one gold plank wall with an open doorway and a small checkered flag |
| 2 | `ach-ten.png` | Ten Gates | a row of small gold walls getting smaller into the distance |
| 3 | `ach-bal.png` | Balancer | a level seesaw with the same number of glowing balls on each side |
| 4 | `ach-type.png` | Type Spotter | three colored archways side by side, the middle one glowing |
| 5 | `ach-prod.png` | Product Pro | a test tube with a puzzle piece popping out of the top |
| 6 | `ach-act.png` | Ladder Climber | a short ladder with shiny metal rungs |
| 7 | `ach-sol.png` | Green Sheet Guru | a beaker with a white solid settling at the bottom |
| 8 | `ach-net.png` | Spectator Spotter | a pair of binoculars over two glowing round ions holding hands |
| 9 | `ach-school.png` | Graduate | a graduation cap sitting on top of a flask |
| 10 | `ach-stars.png` | Three Stars | three gold stars over a finish banner |
| 11 | `ach-fifty.png` | Fifty Gates | a medal on a ribbon with a flask on it |
| 12 | `ach-streak.png` | On Fire | a running shoe with a friendly flame trail |
| 13 | `ach-allrun.png` | Track Star | a gold trophy cup shaped like an Erlenmeyer flask |
| 14 | `ach-endless.png` | Marathon | a track looping into an infinity shape |
| 15 | `ach-score.png` | High Scorer | a gold star bursting out of a flask with bubbles |
| 16 | `ach-check.png` | Test Ready (v1.2) | a clipboard with a test paper, a big check mark and a pencil |
| 17 | `ach-fix.png` | Comeback (v1.2) | two curved arrows chasing each other around a check mark (silver rim) |

## F. Backdrop (1 picture)

- `bg-lab.png`: 1536 × 1024, no transparency, no characters. A soft, out-of-focus lab wall with shelves of glassware and a window, mostly cream and pale blue, low contrast. It sits behind the top of the page, so keep it calm and plain.

## After the art arrives (for Claude)

- Convert everything to WebP in `assets/`: portraits, badges and mode tiles at 256 px, scenes and the backdrop 1280 px wide, `share.jpg` at 1200 × 630.
- Check the alpha channel on every ChatGPT PNG (getextrema) before converting. Trail Mixture's `stop-summit.png` came with alpha all 0.
- The scene files are named after the lesson ids in `core.js`: count, poly, burn, types, predict, act, sol, net. The game already looks for `assets/scene-<id>.webp`, `scene-run.webp`, `scene-endless.webp`, `ach-<id>.webp` and `logo.webp`, so those need no code change.
- Still to wire in:
  - mode tiles go in MODES (index.html)
  - the portraits go in the lesson coach, level-done and knocked-off panels
  - the pose pictures are for the tour and Reference only; the canvas keeps drawing Fizz itself
  - share.jpg goes in og:image
- Copy the logo to `games/assets/games/reactionrunner.webp`, add `"logo"` to the reactionrunner entry in `games/data/hub.js`, and rebuild `games/data/offline.json`.
- Test in the browser at desktop and 375 px, and with real taps in the iPhone simulator. Leave `loading="lazy"` off images in lists that are built on tap.

## Next batch (not made yet; do NOT use the 2026-12-18 world-art slot for these unless it has room)
Same badge style as `ach-*` (round badge, plain white outside, soft pale-blue inside, ONE object, readable at 48 px, no words or numbers). Gold rim for all four.
- `ach-daily3`: a desk calendar page with three small check marks (Three-Day Streak).
- `ach-daily7`: a desk calendar page with a small flame on top (Week Streak).
- `ach-lvl5`: a crimson flame over a small burner (strontium flame test, Level 5).
- `ach-lvl10`: a blue-violet flame over a small burner (cesium flame test, Level 10).
When they exist, remove their ids from the `NOART` preset in index.html.
