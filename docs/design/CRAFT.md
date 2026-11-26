# Craft table look (M15)

The build reference for F86–F98. Sketchy is restyled as a quiet craft table: cream sheets torn from a pad, laid on kraft paper, with a sugar-paper mat under the drawing, gummed kraft tape, card-stock controls, a blue pen, a pear highlighter, brick-red corrections and mint for growth. It takes Hallmark's **Hum** theme (grained cream paper, torn edges with a pale fibre core, pressable card stock, three accents that never blend and mint for growth) toward a calmer table: lower chroma, a warm brown-black ink, no spring, and the handwriting Sketchy already has. **Light only.** Other variants are in the Backlog.

The target is the mockup, `docs/design/craft.html`. Open it in a browser. The hash picks the phase: `#craft-landing`, `-lobby`, `-choosing`, `-drawing`, `-close`, `-gotit`, `-reveal`, `-scoreboard`, `-final`. `O` toggles a landscape or portrait Screen. Its source sits inline: the concept is the `CONCEPTS.push({ id: 'craft', … })` script, with every class prefixed `cr-`, and its CSS is the `css` template literal (the `GRAIN`, `FIBRE`, `TEAR` and `TEAR2` data URIs are there too). To screenshot it, serve `docs/design/` over HTTP or use Playwright on a `file://` URL. The Figma file "Sketchy themes (Hum)", page "Craft table", holds the same frames. The 2026-11-26 comparison of three Hum themes chose this one (DECISIONS, "Craft table look (M15)").

The mockup is the target for the look and the layout. **The app's behaviour wins** wherever the mockup hard-codes something the app gets from data or from the spec: px sizes (the Screen is sized in `vmin` with the spec's minimums), 2–12 players, long names, settings, every phase and overlay the mockup doesn't show, timings and the secrecy rules. **The layouts and wiring stay as M12 left them**: this is a restyle. Where `SKETCHBOOK.md` set a layout (the 56 px drawer bar, two 48 px toolbar rows, the spread, tabs outside the book, the portrait top bar), it still holds; only the material changes.

## Tokens

Define these in `client/src/index.css` under `@theme` (F86) and use them as Tailwind colours (`bg-paper`, `text-ink`, `bg-card`, `shadow-edge`…). Never use a literal hex in a component. F86 changes the values of the names that already exist, so untouched files recolour at once; new names are marked **new**; `ring` is retired by F98.

| Token | Value | oklch | Use |
|---|---|---|---|
| `paper` | `#F8F5EC` | 97% 0.012 88 | every page and sheet (= `BACKGROUND_COLOR`) |
| `card` **new** | `#FCFAF4` | 98.5% 0.008 88 | cut card: tiles, tags, chips, inputs, the doodle pad, the QR card |
| `canvas` | `#FCFAF4` | 98.5% 0.008 88 | the drawing (= `CANVAS_COLOR`); **no longer pure white** |
| `desk` | `#B08A64` | 66% 0.07 65 | kraft paper behind the sheets (the Screen, the phone's top 30 px, the landing) |
| `sugar` **new** | `#C6DFEF` | 89% 0.035 236 | the sugar-paper mat between the Screen's pages |
| `dot` | `#D6D0C4` | 86% 0.018 85 | hairline rules, the ring track, bar tracks |
| `rule` | `#BFD5E2` | 86% 0.03 235 | ruled lines (guesser page, word cards) |
| `margin` | `#E6A49E` | 78% 0.08 25 | the margin line on ruled pages and the word cards' header |
| `ink` | `#261D18` | 24% 0.018 50 | text, and text on pear, coral, mint and sticky |
| `soft` | `#665B53` | 48% 0.02 60 | secondary text, input outlines |
| `pen` | `#13619D` | 48% 0.12 248 | blue: links, the focus ring, the guess caret, send, ordinals, the countdown ring, code underlines |
| `pen-deep` **new** | `#0C3F68` | | the send button's card-stock edge |
| `red` | `#B63C2E` | 53% 0.16 30 | brick red for text and lines: strikes, ✗, close!, the low timer, points in the margin |
| `coral` **new** | `#DF695C` | 66% 0.15 28 | sticker fills (points, level tags), the one loud moment |
| `hl` | `#F0D777` | 88% 0.12 95 | pear: primary card stock, the highlighter band |
| `hl-deep` **new** | `#A1790C` | 60% 0.12 85 | the pear card stock's edge and outline |
| `edge` **new** | `#9E805E` | 62% 0.06 70 | the card stock's edge and outline (secondary controls, swatches, cards) |
| `fringe` **new** | `#FDFCF7` | 99% 0.006 88 | the torn edge's pale fibre core |
| `sticky` | `#F2E9BB` | 93% 0.06 98 | award notes |
| `success` | `#1F6B41` | 47% 0.1 155 | the got-it ✓, "✓ +270", ↑n, the bar outline |
| `mint` **new** | `#95DEAE` | 84% 0.1 155 | growth: score bars |
| `amber` | `#DFB67B` | 80% 0.09 76 | the "Jun is close!" band on the drawer phone |
| `tape` | `rgb(196 156 113 / 0.92)` | 72% 0.075 68 | kraft gummed tape |
| `tape-edge` | `rgb(169 123 83 / 0.7)` | 62% 0.08 62 | (kept for the tape's torn ends if a surface needs a line) |
| `ring` | `#6F737C` | | **retired** (F98, gone from `index.css`): the spiral wire |

Also under `@theme`:

- `--shadow-card: 0 1px 2px rgb(38 29 24 / 0.08), 0 10px 22px -12px rgb(38 29 24 / 0.3)` (cards, tags, chips, discs) and `--drop-shadow-paper` as the three stacked drop shadows in the mockup's `--shadow-paper` (torn sheets; a `filter`, so it follows the torn edge). Light comes from the top left; no shadow falls up or left.
- `--radius-card: 18px`, `--radius-stock: 16px`, `--radius-input: 14px`.
- The paper textures as custom properties, not tokens: `--paper-grain` and `--paper-fibre` (the mockup's `GRAIN` and `FIBRE`), `--tear` and `--tear-2` (`TEAR`, `TEAR2`). About 1.6 KB of CSS before gzip.

**Contrast** (WCAG 2, measured 2026-11-26):

| Pair | Ratio |
|---|---|
| `ink` on `paper` / on `card` | 15.1 / 15.8 |
| `soft` on `paper` | 6.0 |
| `pen` on `paper` | 6.0 |
| `red` on `paper` | 5.2 |
| `success` on `paper` | 6.0 |
| `ink` on `hl` / on `coral` / on `mint` / on `sticky` / on `amber` | 11.5 / 4.96 / 10.5 / 13.5 / 8.8 |
| `ink` on `desk` (the code strip) | 5.2 |
| `hl-deep` on `paper` (primary outline) | 3.7 |
| `edge` on `paper` (secondary outline) | 3.4 |
| `pen` on `sugar` | 4.7 |
| 12 player colours on `paper`, lowest (olive `#5F7A12`) | 4.50 |
| 12 player colours on `card`, lowest | 4.70 |

**Player colours** stay `PLAYER_COLORS` as they are: each is ≥ 4.5:1 on the new `paper` (olive is the tightest at 4.502). `constants.test.ts` checks them against the new value.

**Drawing colours** stay `DRAW_COLORS`. On the cream canvas each ratio drops 3–5% from white; black 16.3, red 4.1, orange 2.3, yellow 1.5, green 2.2, blue 3.7, purple 5.6, brown 5.6. Orange, yellow and green were already under 3:1 on white; none crosses the 3:1 line because of the cream. `CANVAS_COLOR` becomes `#FCFAF4`; the eraser paints it, and the gallery's sheets and the lobby doodle pad use it, so everything a player draws sits on the same cream.

## Type

Unchanged from M12: **Patrick Hand** (one weight) for everything said in words, **Nunito 900** for every number and the room code. Same files, same `@font-face`, same preloads. Hierarchy still comes from size alone.

**Budget.** Fonts don't change, so F86 does **not** raise `BUDGET.playerCssAndFonts` (59 KB; measured 54.4 KB at F85). Through M15 the sketchbook utilities and the Craft ones both ship, an estimated 2 KB more CSS; F86 records the measured number in PROGRESS. If F86 measures over 59 KB anyway, it raises the budget to the measured size plus 2 KB and records the bytes in DECISIONS. **F98 tightens it**: once the sketchbook primitives are gone it sets the budget to the measured CSS+fonts plus about 5 KB, never above 59 KB, and records the numbers in PROGRESS and DECISIONS.

## Primitives (F86, `client/src/components/craft/`)

| Today (sketchbook) | Craft table | Technique (mockup class) |
|---|---|---|
| Dot-grid paper (`Paper dots`, `paper-dots`) | **Grained paper** | `paper-grain` utility: `--paper-grain`, `--paper-fibre` over `paper`. No dots. |
| Ruled paper (`Paper ruled`, `paper-ruled`) | **Lined paper** | `paper-lined`: grain, then 1 px `rule` lines every 34 px and a 2 px `margin` line at 46 px, as today. Text still sits on the lines. |
| Spiral rings (`SpiralRings`, `RINGS_ROW_PX`) | **Torn top edge** | `Sheet`: the page is torn along its top (a CSS `mask`: `--tear` repeated along the edge over a solid layer), with the pale `fringe` core 2 px proud under it, under `drop-shadow-paper`. On phones the `desk` shows in the same 30 px row the rings used (`RINGS_ROW_PX` keeps its value and is renamed `TORN_ROW_PX`). Other edges are cut straight with an 8 px radius (`.cr-sheet`). |
| Screen ring gutter (34 px) | **Sugar-paper mat** | The gutter shows a `sugar` strip with grain and fibre, inset 18 px from the pages' ends, with `shadow-card` (`.cr-mat`). Horizontal in portrait. |
| Masking tape (`Tape`) | **Kraft tape** | `KraftTape`, same places and angles as `Tape` (`tl`, `tr`, `br`, `top`, `wide`): opaque `tape` with fibre and torn ends (the tear strip as a mask at 30×4 px) (`.cr-tape`). **Never** on the drawer's pad. |
| Highlighter (`highlight`) | **Pear band** | Same utility name, new look: `hl` at 75% behind the x-height (from 0.3 em down), 4 px radius, rotated −1°; the text stays level (`.cr-hl`). The drawer's close line uses `amber`. |
| Hand-drawn border (`sketch-border`) | **Card stock** | `card-stock` utility: `radius-stock`, grain and fibre on `card`, a 1.5 px inset outline in `edge` and a 4 px solid `edge` below (`box-shadow: inset 0 0 0 1.5px edge, 0 4px 0 0 edge`). Primary: `hl` with `hl-deep`. Armed: `red` with `paper` text and a darker edge. `:active` flattens the edge to 1 px and moves it down 3 px (`translate`, `motion-safe:` only; the edge change always). No spring (`.cr-btn`). |
| Sketch button (`SketchButton`, `sketchButtonClass`) | **Card button** | `cardButtonClass(variant, full)` with the same variants (`primary`, `ghost`, `armed`) and sizes (48 px, 60 px full, 64 px tall) as today, so callers swap the import. |
| Wobbly avatar ring (`wobbly`) | **Disc** | `Avatar`: round, grain on `card`, the player colour as a 2.5 px inset ring (3 px at 64 px, 4 px at 132 px), `shadow-card` (`.cr-av`). Sizes unchanged. |
| Stamp (`Stamp`) | **Sticker** | `Sticker` (same props): a pill of `coral` with grain, Nunito 900 in `ink`, the Patrick Hand caption under it, `shadow-card`; the shape rotates −4°, the figures stay level (`.cr-sticker`). |
| Red-pen strike | **Brick strike** | Unchanged technique in `red`. |
| Index card (`index-card`) | **Word card** | Card stock with grain, the ruled header line in `margin` and faint `rule` lines; the level tag is a small `coral` sticker; tape on top (`.cr-card`). |
| Index tab (Screen player chip) | **Card tag** | `card` with grain, a 14 px radius, `shadow-card`, and the player colour as a layer 8 px wide peeking out under the left edge (`box-shadow: -8px 0 0 0 <colour>`); in portrait it peeks out above (`0 -8px 0 0`) (`.cr-tabs li`). |
| Hard offset ink shadows (`shadow-[3px_3px_0_var(--color-ink)]` and kin) | **Soft paper shadows** | `shadow-card` on cut card, `drop-shadow-paper` on torn sheets. No hard ink shadows remain after M15. |
| Dashed `dot` rules (roster, feed, lines) | **Hairlines** | 1 px solid `dot`. |
| Blanks, `CountdownRing`, `CategoryChip`, `InkReplay` | Kept | Recoloured by the tokens only. The ring track is `dot`, the value `pen`, low `red` (never while choosing). The chip is `card` with `shadow-card`. They move from `components/sketch/` to `components/craft/` in F98. |

The grain uses `feTurbulence` inside SVG data URIs, rendered once per tile and cached; put it on sheets, cards and controls, not on hundreds of small nodes. Masks need `-webkit-mask` for iOS Safari 16.4; Lightning CSS adds it.

## Surfaces

Every surface keeps the layout `SKETCHBOOK.md` gave it; this lists what changes.

**Phones** (360×560 minimum; also check 390×664 and 412×780). The `desk` shows in the top 30 px and every page is a `Sheet` torn along its top.

- **Landing** (F87): the phone page is a torn sheet on kraft. Logo "Sketchy" in Patrick Hand (the pen scribble goes), the tag line with "drawing game" on the pear band, then two card-stock cards with kraft tape: Join (the code as 4 Nunito cells on `pen` underlines, a primary card button) and Start (a ghost card button on a faint pear card). On a laptop: one large torn sheet on kraft with two columns and the umbrella replay.
- **Join form** (F87): grained paper, card-stock inputs (`card`, 14 px radius, 1.5 px `soft` outline, `pen` focus ring), avatar cells as discs ≥ 44 px, the Join card button.
- **Lobby** (F88): the guest page is lined; the host page is grained. Avatars are discs. "Room KPRW" is a sentence-case label in `soft`, not an eyebrow. The roster sits on 1 px `dot` hairlines. The doodle pad is a `canvas` card with `shadow-card` (no dashed border). Start is a full-width primary card button. The Change-avatar dialog is a sheet.
- **Drawer** (F89): Choosing shows three word cards (card stock, tape on top, a coral level sticker). Drawing keeps the 56 px bar; the 👑 Host pill is `ink` with `paper` text (Hum's chosen pill); "Jun is close!" sits on the `amber` band. The pad is the `canvas` with a 10 px radius, a 1 px `dot` line and `shadow-card`; no tape. Swatches are 40 px circles with a 2 px `card` rim, a 1.5 px `edge` ring and a 3 px `edge` below; the active one gets a 3 px `pen` outline 4 px out. Size, Eraser, Undo and Clear are card buttons.
- **Guesser** (F90): lined page with the margin line. The guess field becomes a card-stock input (`card`, 14 px radius, 1.5 px `soft` outline) with the `pen` caret, and the send button is a round `pen` card stock with a `pen-deep` edge. Tries, the brick strike, the circled "close!" and the margin points stay. Got it: the `success` ✓, "Got it!", a +points sticker, never the word; the reactions are round card buttons.
- **Results and overlays** (F91): the reveal word on the pear band; the points are a sticker. The scoreboard's big ordinal is in `pen`. The award is a `sticky` note with kraft tape. `HostDrawer` is a sheet; `PausedOverlay` and `RematchOverlay` sit on a `paper` veil.

**Screen** (sized in `vmin`; the mockup's px are for a 1280×720 or 768×1024 frame)

- **Frame** (F92): the `desk` is kraft with grain and fibre. The notebook border and hard shadow go: the spread is two torn sheets with `drop-shadow-paper`, and the gutter shows the `sugar` mat. Portrait stacks sheet, mat, sheet. The room code sits on kraft tape centred under the sheets in Nunito. Player tabs are card tags.
- **Lobby** (F92): left sheet has the logo, "Join at …", the code cells on `pen` underlines and the QR on a `card` with kraft tape; How to play is a list under a sentence-case label. Right sheet: Who's here, the hosting line, the settings line, the primary Start.
- **Host UI** (F93): the control bar is a strip of card stock along the bottom edge (auto-hide unchanged). Settings, custom words and players are grained sheets with card buttons and card-stock inputs; the `?` overlay is a lined card.
- **Turn** (F94): the drawing is the `canvas` card on the left sheet, held by kraft tape at two corners. The right sheet keeps the Nunito clock (`red` at ≤ 10 s), round/turn, the blanks, the category chip, the drawer line, "Jun got it!" on the pear band, and the feed on hairlines. Bubbles are `card` with grain, a 2.5 px border in the guesser's colour and `shadow-card`; never over the drawing.
- **Portrait and reveal** (F95): the right sheet becomes the top bar over the square, with the spec's portrait priority. The reveal word is Nunito 900 on the pear band, the largest text (≥ 12 vh).
- **Scoreboard and final** (F96): the scoreboard is one grained sheet. Bars are `mint` with grain and a 2 px `success` outline in a `dot` track, so a bar reads at 3:1+ against the paper; ↑n in `success`, ↓n in `red`; ranks in `pen`. The podium blocks are card stock in the player colour with `paper` numerals and a darker edge. Gallery sheets are `canvas` cards with kraft tape; the lightbox is a sheet. Awards are `sticky` notes with the player colour peeking out on the left.

**Admin and dev pages** (F97): `/admin`, `/dev/bots` and `DebugOverlay` take the tokens only: `paper`, `ink`, `soft`, `card` inputs, `cardButtonClass`, no grain, no torn edges, no new flourishes. `/dev/sketch` becomes `/dev/craft` and shows the Craft primitives.

## Motion

The calm table: short fades that settle, no overshoot and no spring. **Triggers, durations and caps stay as the spec says.** Keyframes are renamed from `sk-*` to plain names in F86; the `animate-*` utilities keep their names, so components don't change for this.

| Keyframe | Look | Used for (spec timing) |
|---|---|---|
| `pop` | scale 0.92 → 1 with a fade, `ease-snap` (`cubic-bezier(.22, 1, .36, 1)`), 0.3–0.4 s | got-it panel, "Jun got it!" (2 s), reveal word, toasts, the newest feed line |
| `bubble` | scale 0.9 → 1, hold, fade | wrong-guess bubbles (2 s, at most 3) |
| `float` | rise about 90 px and fade, no scale | reactions from tabs (F34 timing) |
| `move`, `grow` | rows slide from their old rank; bars grow from 0 | scoreboard reorder |
| `rise` | blocks rise 40 px and fade in, no overshoot; 3rd, then 2nd, then 1st | podium |
| `blink` | 1 s steps | the guess caret |
| `ink-draw` | strokes draw on | landing laptop only |
| press | the card stock's edge 4 → 1 px and `translate` 3 px, 0.12 s `ease-snap` | every card button |

`transition` names its properties (`translate`, `box-shadow`); never `all`. Only `transform`, `translate`, `opacity` and the card stock's `box-shadow` animate.

**Reduced motion:** every keyframe stays behind `motion-safe:`; under `prefers-reduced-motion: reduce` the content shows in its end state (or the existing `fade`), the press keeps its edge change but not the `translate`, and the caret doesn't blink. Nothing is hidden waiting for an animation.

## Rules

- Only decoration rotates: tape, the highlighter band, stickers. Gameplay text (timer, blanks, scores, names in lists, guesses) stays level.
- Patterns are flat CSS (grain and fibre data URIs, ruled lines, masks). No glass, no blur on content, no gradient between two accents. The Screen's sheets may cast `drop-shadow-paper`.
- Each accent has one job: pear for the primary action and the highlighter, blue for links, focus, the caret and the ring, brick red for corrections and the low timer, coral for stickers, mint for growth.
- Emoji stay where the app puts them: avatars (the player's own pick), 👑 in copy and the Host pill, ✏️ 🤫 👀 🔌 in copy. No emoji is added as decoration.
- Player names reach ≥ 4.5:1 on `paper` and `card`. Secondary text uses `soft`.
- The drawing canvas is `canvas` (`CANVAS_COLOR`) with a 10 px radius. The drawer's pad has no tape over it.
- Every control keeps a visible `:focus-visible` (3 px `pen` outline, 2 px offset) and a 44 px hit area.
- Copy comes from `copy.ts`. This milestone adds no copy.
- The invariants are untouched. This is a visual change only.

## Definition of done (every M15 feature)

- Its surfaces match the look of `craft.html` for the phases it names, with the layout `SKETCHBOOK.md` set. Where they differ, the app's data and the spec's rules win; a deliberate difference gets a DECISIONS row.
- The files it touches use only CRAFT.md tokens: no literal hex, no sketchbook values (`#F8F8F3`, `#26282E`, `#2846C8`, `#FFE14D`, `#D2372C`, `#DCDFE6`, `#6F737C`), no `paper-dots`, `paper-ruled`, `sketch-border`, `wobbly`, `index-card`, `SpiralRings`, `Tape`, `Stamp` or `sketchButtonClass`, and no hard ink shadow (`grep -E '_0_var\(--color-ink\)'` finds nothing in them).
- Its `*Look.test.tsx` assertions describe the Craft primitives: rewritten, not deleted, with at least as many cases.
- No overflow or scroll at the viewports it names. For phones that is at least 360×560, 390×664 and 412×780; for the Screen, 16:9 and 4:3 landscape plus 3:4 portrait.
- `/playtest` screenshots of its surfaces sit next to the mockup's (`#craft-<phase>`), saved under `.playtest/F<nn>/`, and the PROGRESS entry names what still differs.
- The `mobile-ux-reviewer` has run, and its Must-fixes are done.
- `/verify` is green and `npm run size` is within budget.
- No game behaviour, copy key, timing or invariant changes.
