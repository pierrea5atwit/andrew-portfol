# Portfolio refresh — glass, themes, and project case studies

**Date:** 2026-12-26
**Owner:** Andrew Pierre
**Status:** design, awaiting approval

## Intent and why

The portfolio currently reads as a well-built personal site: terminal palette, a
hand-rolled canvas globe with a gecko walking it, a drag-rail of seven project
cards, and a filterable resume. The projects are the weak part. Each card is a
title, a blurb, a stack list and a GitHub link, which is how a student lists
coursework. The work behind several of them is considerably better than that
framing suggests, and the vault already holds the detail (EquiBirth's leakage
audit, Apollo's layer map, the soul-link tracker's screen classifier).

Two goals, then. **Make the projects read as products** — each one a short case
study with a storyline, a named role and a result. And **make the surface feel
authored on arrival** — a deliberate load sequence instead of assets popping in,
translucent layered panels instead of flat cards, a bolder green, and a light
mode that is a real second theme rather than an inversion.

The site is a hiring surface. Someone lands on it, scrolls for ninety seconds,
and leaves with an impression. Right now the impression is "competent student."
The target is "this person ships systems."

## Goals

1. A load sequence that covers genuine load and resolves into the hero with no
   visible pop-in: blank white, a horizontal green wipe, a fade to the site.
2. Every project in the rail carries a four-beat case study — problem, what I
   built, my role, the result — reachable without leaving the page.
3. Glassmorphism and layering used where they do work: translucent panels, soft
   blur, hairline borders, glowing accents.
4. A bolder, higher-contrast green palette on near-black, with a light theme that
   is separately tuned, defaults to dark, and transitions smoothly.
5. A refactor pass: `Globe.tsx` split by concern, `index.css` sectioned,
   components separated from `App.tsx`. No behaviour change from the refactor.

## Non-goals

- Changing the globe or the gecko. The walk, the projection and the scroll
  coupling stay exactly as they are. Only the palette it reads changes.
- The resume timeline visual. Previously deferred; still deferred.
- A screenshot gallery. The case studies replace the need for one, and the
  projects that matter most (Apollo, NSBE work) are private with nothing to
  screenshot.
- A CMS, a router, a backend, or a third runtime dependency.

## Anti-goals

Things that would make this a failure even if it technically works:

- **Glass as decoration.** Blur applied to panels with nothing behind them is
  cost without effect, and it is the single most common way this aesthetic goes
  wrong. Every blurred surface must have something worth seeing through it.
- **A loader that pads time.** If the sequence runs on a timer while the page is
  already ready, it is a lie and it makes the site slower. It gates on real
  readiness or it does not ship.
- **Case studies that inflate.** Two of these projects are honest about falling
  short — vGPU was unfinished, Water Quality was a first attempt. Those stories
  are better told straight. No project gets a metric it did not earn.
- **Losing the terminal identity.** Bolder green, not different green. The `$`
  prompts, the monospace, the `[tag]` pills stay.

## Constraints

- React 18 + Vite 5 + TypeScript, plain CSS custom properties, two runtime
  dependencies. Keep it that way.
- `prefers-reduced-motion` is honoured throughout, including the loader and the
  overlay.
- Must stay keyboard and screen-reader navigable. The current rail is a plain
  overflow row with `tabIndex` precisely so nothing is intercepted; the overlay
  must not undo that.
- `Globe.tsx` reads the palette from CSS custom properties **once at mount**
  (`getComputedStyle` at line 110). A theme switch has to tell it to re-read, or
  the globe keeps the old theme's colours.
- No horizontal overflow at 375px. Verified previously; must stay verified.

## Approaches

Three ways to carry a case study were considered.

**A. Richer cards in the existing rail.** Grow each card to hold all five blocks.
Cheapest, no new interaction, keeps the drag-rail. Rejected: seven cards of five
blocks each is a wall of text, the rail becomes very tall, and a taller card does
not read as more impressive.

**B. One full scroll section per project.** The rail becomes navigation and each
project gets its own screen with panels sliding in. Closest to a real product
site. Rejected: the page becomes roughly four times longer, and the globe and
gecko — the thing that makes the site distinctive — get buried under seven
screens of project copy.

**C. Compact rail, card opens into a layered case study.** *Chosen.* The rail
stays and tightens. Clicking a card opens a glass panel over the page with the
globe still turning behind it, blurred. The storyline sits inside in four beats.

C was chosen because the two headline requests point at it. A layered interface
over a live blurred backdrop is what "layered interfaces" means, and it is the
one place the blur covers something genuinely moving rather than decorating a
static background. It also keeps the landing page's length independent of how
much each project has to say.

## What gets built

### 1. The load sequence

Three phases, driven by real readiness, not a timer.

```
 phase 1          phase 2              phase 3
 ┌──────────┐     ┌──────────┐         ┌──────────┐
 │          │     │▓▓▓▓      │         │ Andrew   │
 │  blank   │ ──► │▓▓green▓▓ │  ──►    │ Pierre   │
 │  white   │     │▓▓wipe▓▓▓ │         │ ·globe·  │
 └──────────┘     └──────────┘         └──────────┘
   held until       280ms, eased         green fades
   ready            left to right        out over site
```

**Readiness** is two things resolving: the woff2 font (via `document.fonts.ready`)
and the globe's first painted frame (the canvas fires a one-shot callback). Until
both land, phase 1 holds. There is a 2000ms ceiling so a failed font or a
disabled canvas cannot strand anyone on a white screen.

The overlay lives outside `#root` in `index.html` so it paints before React
mounts and cannot itself pop in. Background is white in both themes — it is the
"before" state, not a themed surface. React removes it once phases complete.

Under `prefers-reduced-motion` the wipe is skipped: white holds until ready, then
cross-fades to the site over 120ms.

### 2. Case studies

Content extends the existing `Project` type in `data.ts`:

```ts
type CaseStudy = {
  problem: string;   // what was wrong, in the world, not in the code
  built: string;     // what I made
  role: string;      // what was mine, specifically
  result: string;    // what came of it, honestly
  metric?: { value: string; label: string };  // the one pulled-out number
};
```

The storylines, settled in conversation and from the vault:

| Project | Metric pulled out | Role |
|---|---|---|
| Apollo | four memory lanes behind one syscall boundary | whole system |
| EquiBirth AI | 0.92 → 0.66 AUC | designed the model flow: classifier selection and dataflow |
| Pokémon AI Agent | +22% win prediction | whole system |
| Johto Soul Link | live co-edit, two players | whole system |
| InterviewAI Coach | *(none — presented to the co-op office)* | whole system |
| vGPU Under Load | 30% runtime variance, measured | research and measurement |
| Water Quality Classifier | *(none — first Python project)* | team, scorer design |
| FSH | *(none — coursework)* | whole system |

Three of these were settled in conversation against the honesty anti-goal:

- **Apollo publishes no test count.** 845 was the vault's figure on 2026-11-14 and
  it moves with every commit on a private repo, so an interviewer asking in a
  month gets a stale number. The architectural claim is durable and says more.
- **vGPU's 30% is a measurement**, confirmed by Andrew, not the premise it was
  testing. It stands as the headline. The copy still states plainly that the
  project was unfinished and that physical compute beat virtual.
- **EquiBirth reads `0.92 → 0.66`**, matching the precision already published in
  `data.ts`. The exact 0.919 / 0.657 figures live in the body text.

Two projects carry no metric on purpose. InterviewAI was a prototype nobody used;
its result is that it was presented to the co-op office's representatives, and
that it came out of peer-mentoring experience as a way to practise STAR answers.
Water Quality was a 2025 hackathon project in digital agriculture and Andrew's
first Python and ML work; the story is the first-project story, which is more
interesting than the model. vGPU states plainly that it was unfinished and that
the finding was physical compute beating virtual.

**Johto Soul Link is a new eighth card.** It was not previously in the rail. The
vault flags its screen-watch → text classification → PokeAPI pipeline as the
interesting piece and distinct from "built a nuzlocke tracker."

It ships with a **Live link only**. Verified 2026-12-26:
`nuzlocke-tracker.vercel.app` returns 200, while the repo
`pierrea5atwit/nuzlocke-tracker` is zero bytes — the code was never pushed. A
card with one link is fine; a dead `Code` link is not. If the source is pushed
later, the card gains the second link with a one-line data change.

### 3. The overlay

```
┌───────────────────────────────────────────────┐
│ ░░░ globe, blurred, still turning ░░░      ✕  │
│   ┌─────────────────────────────────────┐     │
│   │  [ML research]                      │     │
│   │  EquiBirth AI                        │     │
│   │                                      │     │
│   │     0.919 → 0.657                    │     │
│   │     honest AUC after the leak closed  │    │
│   │                                      │     │
│   │  the problem                          │    │
│   │  --  ...                              │    │
│   │  what I built                         │    │
│   │  --  ...                              │    │
│   │  my role                              │    │
│   │  --  ...                              │    │
│   │  the result                           │    │
│   │  --  ...                              │    │
│   │                                      │     │
│   │  [Python] [LightGBM] [pandas]         │    │
│   │  Code →                               │    │
│   └─────────────────────────────────────┘     │
└───────────────────────────────────────────────┘
```

- A `<dialog>` element, so focus trapping, `Esc` and inertness come from the
  platform rather than hand-rolled key handlers.
- Opened from the card, which becomes a `<button>` wrapping the content. The
  existing `Code` / `Live` links stay as links and stop propagation, so a click
  on a link still goes to the repo.
- Backdrop is `backdrop-filter: blur(14px)` plus a dark wash. The globe keeps
  running behind it but **drops to roughly 12fps while open** — the reader is
  reading, not watching, and this is what pays for the blur.
- Entry: the panel scales from 0.97 and fades over 180ms, the backdrop blur ramps
  from 0. Reduced motion gets opacity only.
- Returns focus to the originating card on close.

### 4. Palette and themes

Both themes are authored, neither is derived. Tokens stay the same names so
nothing downstream changes.

Every token gets a value in both themes. The globe paints with `--accent` and
`--dim` (`Globe.tsx:110-112`), so a missing `--dim` would leave the light-mode
wireframe invisible.

```
                dark (default)          light
--bg            #050806                 #eef3ee
--surface       rgba(16,28,21,.55)      rgba(255,255,255,.62)
--surface2      rgba(22,38,29,.72)      rgba(255,255,255,.80)
--border        rgba(53,255,138,.14)    rgba(15,143,69,.18)
--border-hi     rgba(53,255,138,.34)    rgba(15,143,69,.34)
--fg            #d8f5e2                 #0c1710
--muted         #8fb3a0                 #41604e
--dim           #4e6a5b                 #8aa795
--accent        #35ff8a                 #0f8f45
--amber         #e0ab45                 #8a5a10
--glow          0 0 24px rgba(53,255,138,.18)
                                        0 0 24px rgba(15,143,69,.12)
```

Dark goes darker and the accent goes bolder, which is what makes the glass edges
and the globe read. Light is a separately authored set tuned against `#eef3ee`,
not an inversion — the greens darken substantially to hold contrast, and the
glass flips from a light film on dark to a white film on light.

Contrast, checked against each theme's `--bg`: `--fg` and `--muted` clear 4.5:1
in both. `--accent` on light is 4.6:1, which carries link text. **`--dim` in
light is roughly 2.3:1 and is decorative only** — the globe wireframe and
underline colours. It must not be used for text in either theme, which is already
true today.

- `data-theme="dark" | "light"` on `<html>`, set before first paint by a tiny
  inline script in `index.html` so there is no flash.
- Initial value: stored preference, else `prefers-color-scheme`, else dark.
- Persisted to `localStorage`.
- The transition is on `background-color`, `color` and `border-color` only, 220ms
  eased. Not `all` — transitioning everything is what makes theme switches feel
  cheap and janky.
- **The globe is told to re-read its palette.** A `theme` value from context
  re-runs the `getComputedStyle` block without re-mounting the canvas or
  restarting the walk, so the gecko does not jump.
- **The toggle is a small fixed control in the top corner**, not a row item and
  not a sticky header. The hero nav scrolls away immediately, which would leave
  no persistent control; a sticky header would be a new layout surface competing
  with the fixed canvas for stacking order and needing its own 375px work. A
  fixed toggle is persistent and costs neither. Labelled, `aria-pressed`,
  keyboard reachable, and it sits above the canvas but below the overlay.

### 5. Glass, applied with a rule

Real `backdrop-filter` blur only where something moves behind it: **the overlay
backdrop, and the rail cards, which already carry `blur(7px)` today
(`index.css:281`) and sit above `[data-globe-end]` over the live globe.** Below
that marker the background is static, so "glass" there is layered gradients, a
hairline top border catching light, and an inner shadow. Visually equivalent, no
per-frame GPU cost.

**No glass panels in the hero.** An earlier draft implied wrapping the hero copy
in translucent containers; the hero is bare text over the canvas today, and
inventing containers there is a large change to the most-seen screen that was
never asked for. The hero stays as it is.

Eight blurred cards compositing over a rAF canvas is the one real performance
risk in this plan, and it is unmeasured. The existing 7px is the ceiling, not a
starting point — a frame-time probe runs before and after, and if the rail costs
more than ~2ms a frame the cards drop to the gradient treatment. Measured, not
assumed.

Cards get a genuine hover state: a 2px lift, the border brightening toward
`--accent`, the `>` prompt sliding right, and the accent glow coming up. The
caret in the hero heading blinks like a terminal cursor.

### 6. Scroll reveal

`IntersectionObserver` with a shared observer, adding a class once and
unobserving — not a scroll handler, and not re-triggering as you scroll back.
Sections and resume entries rise 12px and fade in, staggered 40ms. Disabled
entirely under reduced motion, where everything starts visible.

### 7. Refactor

No behaviour change, and **no new dependency, dev or runtime.** The project has
no test harness; adding Vitest to characterize a closure-heavy rAF loop driving
canvas output is a larger job than the cut itself and would land untested test
code under the refactor's name.

Instead the globe split is treated as the regression risk it is: it lands as its
own commit, alone, before anything else touches the canvas, as a strictly
mechanical move of code with no logic edits. Verification is before/after
screenshots at identical scroll offsets with the spin seeded deterministically,
plus the frame-time probe from §5 showing the same p50 and p95.

- `Globe.tsx` (559 lines) splits into `globe/projection.ts` (sphere → screen,
  the lat/lon wireframe), `globe/gecko.ts` (the spine chain and walk cycle), and
  `Globe.tsx` (the component, the rAF loop, scroll coupling, painting). The
  existing `sphere.ts` vector math stays as it is.
- `index.css` (635 lines) gets section banners and is reordered: tokens, reset,
  typography, layout, hero, rail, card, overlay, resume, footer, media queries.
  No rules change.
- `ProjectCard` moves out of `App.tsx` into `ProjectCard.tsx`, alongside new
  `CaseStudyDialog.tsx`, `ThemeToggle.tsx` and `Loader.tsx`.

## What's left to the builder

- Exact easing curves and the precise durations within the ranges given.
- The wording of each case study's four beats, drafted from the vault and the
  conversation. **This work stops at Andrew's sign-off, not at merge** — all
  eight drafts go to him, he reads them, then it ships. "Done" for this item is
  "drafted and approved," which is a different milestone from the rest.
- Whether the metric block sits above or below the storyline on narrow screens.
- How the rail "tightens" — likely a shorter card now that the blurb is a teaser
  rather than the whole story.
- File layout within `src/globe/`.

## Calls made in this document

Flagged so they can be checked while reading:

- **Johto Soul Link added as an eighth rail card.** Andrew said both Pokémon
  projects can stay; this is how.
- **Water Quality stays in the rail**, reframed as a first-project story, rather
  than being dropped as previously suggested. His answer gave it a story.
- **The loader background is white in both themes**, not themed.
- **The globe throttles rather than pauses** behind the overlay.
- **No screenshot gallery**, on the grounds that case studies supersede it.
- **No glass in the hero**, no sticky header, no test dependency, and `--dim`
  stays decorative-only. Each argued in place above.

## Out of scope, authorized separately

Andrew approved fixing the public repo descriptions in the same conversation
(`"duhhhh"` on `nuzlocke-tracker`, `"ai slop"` on `meridian-cal`, `"desc"` on
`Interview_Web_App`, plus the blanks). That is GitHub metadata, not this
codebase, and it ships as its own piece of work rather than inside this refresh.

## Verification

- `npm run build` clean, zero failed resources.
- Both themes screenshotted at 1440 and 375, no horizontal overflow at 375.
- Overlay opened by keyboard alone, `Esc` closes, focus returns to the card.
- Theme toggled with the globe mid-walk: colours change, the gecko does not jump.
- Reduced-motion emulated: no wipe, no reveal, no float, site fully visible.
- Loader measured against a throttled network, and with fonts blocked, to confirm
  the 2000ms ceiling releases it.
