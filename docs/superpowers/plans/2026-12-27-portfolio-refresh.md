# Portfolio Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the portfolio's seven flat project cards into eight layered case studies over a live blurred globe, behind a real load sequence, in two authored themes.

**Architecture:** `Globe.tsx` splits into pure constants/geometry plus a gecko factory and a renderer taking an explicit view struct, keeping the single canvas and single rAF loop. Themes are CSS custom properties switched by `data-theme` on `<html>`, with the canvas re-reading its palette on change. Case studies are content in `data.ts` rendered into a native `<dialog>` over a `backdrop-filter` backdrop.

**Tech Stack:** React 18, Vite 5, TypeScript 5, plain CSS custom properties. No new dependency, runtime or dev.

**Spec:** `docs/superpowers/specs/2026-12-26-portfolio-refresh-design.md`

## Global Constraints

- No new dependency, runtime or dev. Runtime stays exactly `react` + `react-dom`.
- `prefers-reduced-motion: reduce` disables the wipe, the scroll reveal, the card float and the dialog's transform. Nothing is reduced to "faster"; it is removed.
- No horizontal overflow at 375px. `document.documentElement.scrollWidth === window.innerWidth` at every stage.
- Every palette token has a value in both themes. `--dim` is decorative-only in both (2.3:1 on light) and must never carry text.
- Copy carries no em-dashes. En dashes only in date ranges.
- No project gets a metric it did not earn. Apollo publishes no test count. vGPU's 30% is a measurement. EquiBirth reads `0.92 → 0.66`.
- Keyboard and screen-reader navigation must survive: the rail stays a plain overflow row, nothing intercepts scroll.

## Verification model

**This project has no test harness, and the spec forbids adding one.** Every
"test" step below is a browser probe run against the dev server in the browser
pane, or a build. Probes are written as the exact expression to evaluate and the
exact result that means it passed. An executor without a browser pane cannot
verify this plan and should stop rather than mark steps done.

Standing commands:
- Build: `npm --prefix C:/Users/andpi/Downloads/portfolio run build`
- Dev server: `preview_start` with name `portfolio` (already in `.claude/launch.json`, port 5174)

## Review Focus

Failure modes the spec implies that no task's happy path exercises. Each has a test pinned to the task that owns the code.

1. **The font never loads** (offline, blocked, 404). `document.fonts.ready` may never resolve, and the loader would hold white forever. Ceiling must release it. → Task 3.
2. **The canvas is unavailable** (`getContext` returns null, or reduced motion short-circuits the loop). The globe's first-frame callback never fires, and the loader waits on a promise that cannot settle. → Task 3.
3. **`localStorage` throws on read** (Safari private mode, storage disabled). The inline no-flash script runs before React and an uncaught throw there kills the page, not just the theme. → Task 2.
4. **The theme is switched while the dialog is open.** The canvas palette re-read and the dialog's `backdrop-filter` composite at once, over a surface whose tokens are mid-transition. → Task 5.
5. **A long case study at 375px.** The dialog must scroll internally without scrolling the page behind it and without horizontal overflow. → Task 5.

---

## File structure

| File | Responsibility |
|---|---|
| `src/globe/constants.ts` | **new.** Geometry and gecko constants, `Proj`/`RGB`/`View` types, `hexToRgb`, `rgba`, `lerp`, `easeOut`. |
| `src/globe/geometry.ts` | **new.** Pure builders: rings, meridians, nodes. |
| `src/globe/gecko.ts` | **new.** `createGecko()` factory owning spine/feet/heading and the walk step. |
| `src/globe/render.ts` | **new.** `project`, `strokeHemisphere`, `drawGecko`, `drawGlobe`, each taking an explicit `View`. |
| `src/Globe.tsx` | component, rAF loop, scroll coupling, pointer, palette read. Shrinks to ~180 lines. |
| `src/ThemeToggle.tsx` | **new.** Fixed corner control, `aria-pressed`, persists to `localStorage`. |
| `src/useTheme.ts` | **new.** `useTheme()` returning `[theme, toggle]`, writes `data-theme`. |
| `src/Loader.tsx` | **new.** Drives `#boot` phases, removes it when done. |
| `src/ProjectCard.tsx` | **new.** Moved out of `App.tsx`, becomes a button that opens the dialog. |
| `src/CaseStudyDialog.tsx` | **new.** The `<dialog>`, the four beats, the metric block. |
| `src/data.ts` | gains `CaseStudy` type and eight `caseStudy` entries, plus the Johto card. |
| `src/index.css` | both palettes, glass, dialog, reveal, hover. Sectioned in Task 8. |
| `index.html` | `#boot` markup, inline no-flash theme script. |

---

### Task 1: Split the globe

The spec's single riskiest item. Lands alone, before anything else touches the canvas. `src/sphere.ts` is not touched.

**Files:**
- Create: `src/globe/constants.ts`, `src/globe/geometry.ts`, `src/globe/gecko.ts`, `src/globe/render.ts`
- Modify: `src/Globe.tsx`

**Interfaces:**
- Consumes: `src/sphere.ts` as it stands.
- Produces:
  ```ts
  // constants.ts
  export type RGB = [number, number, number];
  export type Proj = { sx: number; sy: number; z: number };
  export type View = {
    ctx: CanvasRenderingContext2D;
    cx: number; cy: number; R: number; spin: number;
    accent: RGB; dim: RGB; body: RGB;
  };
  export function hexToRgb(hex: string, fallback: RGB): RGB;
  export const rgba: (c: RGB, a: number) => string;
  export const lerp: (a: number, b: number, t: number) => number;
  export const easeOut: (t: number) => number;
  // plus TILT, SPIN_RATE, LATITUDES, MERIDIANS, RING_SEGMENTS,
  // MERIDIAN_SEGMENTS, NODE_COUNT, REF_R, GECKO, SEGMENTS, LINK, WIDTHS,
  // LEGS, LEG_REACH, LEG_FORWARD, KNEE_PUSH, STEP_TRIGGER, STEP_SPEED,
  // MAX_TURN, MAX_SPEED, IDLE_AFTER, WANDER_EVERY

  // geometry.ts
  export function buildRings(): V3[][];
  export function buildMeridians(): V3[][];
  export function buildNodes(): V3[];

  // gecko.ts
  export type Gecko = {
    readonly spine: V3[];
    readonly feet: V3[];
    seed(): void;
    step(dt: number, target: V3): void;
  };
  export function createGecko(): Gecko;

  // render.ts
  export function project(p: V3, view: View): Proj;
  export function drawGecko(gecko: Gecko, view: View, alpha: number): void;
  export function drawGlobe(
    rings: V3[][], meridians: V3[][], nodes: V3[],
    view: View, alpha: number
  ): void;
  ```

- [ ] **Step 1: Capture the baseline**

With the dev server running, seed the spin deterministically by temporarily
setting `spin = 1.2` after `measure()`, then capture three screenshots at
`window.scrollTo(0, 0)`, `0.5 * innerHeight`, `1.2 * innerHeight`. Save to the
scratchpad as `before-0.png`, `before-1.png`, `before-2.png`. Record the frame
probe from Step 2.

- [ ] **Step 2: Capture the frame-time baseline**

Evaluate in the page:
```js
(() => { const t = []; let n = 0; const f = (a) => { const s = performance.now();
  requestAnimationFrame(() => { t.push(performance.now() - s); if (++n < 120) f();
  else window.__base = t.sort((a,b)=>a-b); }); }; f(); return "running"; })()
```
Then read `window.__base[60]` (p50) and `window.__base[114]` (p95). Record both.

- [ ] **Step 3: Move the constants and helpers**

Create `src/globe/constants.ts` with every module-level constant, type and
helper listed in Interfaces, cut verbatim from `Globe.tsx`. Import them back into
`Globe.tsx`. Nothing else changes.

- [ ] **Step 4: Verify the move changed nothing**

Run the build. Expected: clean. Re-capture the three screenshots with the same
seed and scroll offsets; expected: pixel-identical to `before-*.png`.

- [ ] **Step 5: Commit**

```bash
git add src/globe/constants.ts src/Globe.tsx
git commit -m "Lift globe constants and helpers into their own module"
```

- [ ] **Step 6: Extract the pure geometry builders**

Create `src/globe/geometry.ts`. The three builders are the existing inline
`rings` / `meridians` / `nodes` initialisers turned into functions with no
arguments. `buildNodes` wraps `fibonacciSphere(NODE_COUNT)`.

- [ ] **Step 7: Verify, then commit**

Build clean, screenshots identical.
```bash
git add src/globe/geometry.ts src/Globe.tsx
git commit -m "Extract globe geometry builders"
```

- [ ] **Step 8: Extract the gecko**

Create `src/globe/gecko.ts`. `createGecko()` closes over `spine`, `feet` and
`heading` — currently free variables in the effect — and exposes them readonly.
`seed()` is the existing `seedGecko`. `step(dt, target)` is the gecko half of
`tick`: the turn blend toward `tangentToward(spine[0], target)` capped at
`MAX_TURN * dt`, the geodesic advance capped at `MAX_SPEED * dt`, the
follow-the-leader `constrain` pass down the spine, and the foot replanting loop.

This is the one place state moves rather than code. Keep the order of operations
inside `step` byte-identical to the current `tick` body; reordering the constrain
pass relative to the advance changes the walk.

- [ ] **Step 9: Verify the walk is unchanged**

Build clean. Then with the spin seeded and the pointer driven to a fixed point,
compare `gecko.spine[0]` after 100 stepped frames against the same figure from
the pre-split build. Expected: identical to 6 decimal places.

- [ ] **Step 10: Commit**

```bash
git add src/globe/gecko.ts src/Globe.tsx
git commit -m "Extract the gecko walk behind a factory"
```

- [ ] **Step 11: Extract the renderer**

Create `src/globe/render.ts`. Each function takes `View` instead of reading
closure state. `project` replaces the closure's `spin`/`cx`/`cy`/`R` reads with
`view.*`. `strokeHemisphere` stays module-private.

- [ ] **Step 12: Verify and commit**

Build clean, three screenshots pixel-identical, and the frame probe from Step 2
within 10% of baseline p50 and p95.
```bash
git add src/globe/render.ts src/Globe.tsx
git commit -m "Extract globe rendering behind an explicit view"
```

---

### Task 2: Themes

**Files:**
- Create: `src/useTheme.ts`, `src/ThemeToggle.tsx`
- Modify: `src/index.css`, `index.html`, `src/App.tsx`, `src/Globe.tsx`

**Interfaces:**
- Consumes: Task 1's `hexToRgb`, `RGB`.
- Produces:
  ```ts
  export type Theme = "dark" | "light";
  export function useTheme(): [Theme, () => void];
  // Globe gains an optional prop:
  export default function Globe(props: { theme?: Theme }): JSX.Element;
  ```

- [ ] **Step 1: Write the no-flash script**

In `index.html`, before `#root`, an inline `<script>` that reads
`localStorage.getItem("theme")`, falls back to
`matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"`, and
sets `document.documentElement.dataset.theme`. **The whole body is wrapped in
`try/catch`** — a throw here runs before React and takes the page with it
(Review Focus 3).

- [ ] **Step 2: Probe the throw case**

In the page console, shadow storage to throw and reload:
```js
Object.defineProperty(window, "localStorage",
  { get() { throw new Error("blocked"); } });
```
Expected: the page still renders and `document.documentElement.dataset.theme`
is `"dark"` or `"light"`, not `undefined`.

- [ ] **Step 3: Author both palettes**

In `index.css`, move the ten tokens under `:root[data-theme="dark"]` and add
`:root[data-theme="light"]`, using the spec's table values verbatim. Add
`--glow` to both. Add the 220ms transition on `background-color`, `color` and
`border-color` only.

- [ ] **Step 4: Verify contrast**

For each theme evaluate the computed `--fg`, `--muted` and `--accent` against
`--bg`. Expected: all three at or above 4.5:1 in both themes. `--dim` is
expected to fail and must not appear on any text node.

- [ ] **Step 5: Implement `useTheme()` in `src/useTheme.ts`**

Reads the value the inline script already set as its initial state, so there is
no second source of truth. Writes `data-theme` and `localStorage` on change,
both guarded.

- [ ] **Step 6: Implement `ThemeToggle` in `src/ThemeToggle.tsx`**

A fixed-position `<button>` in the top corner with `aria-pressed={theme === "light"}`
and an accessible label naming the theme it switches *to*. Sits above the canvas,
below the dialog, in the stacking order.

- [ ] **Step 7: Teach the globe to re-read its palette**

In `Globe.tsx`, move the three `hexToRgb` reads into a `readPalette()` and store
the result in a ref. Add a second `useEffect` keyed on `[theme]` that re-runs it.
The main effect keeps `[]` deps, so the canvas never remounts and the walk never
restarts.

- [ ] **Step 8: Probe the switch mid-walk**

Record `gecko.spine[0]`, toggle the theme, read it again on the next frame.
Expected: the position is continuous (no jump), and the stroke colour read back
from the canvas has changed.

- [ ] **Step 9: Commit**

```bash
git add src/useTheme.ts src/ThemeToggle.tsx src/index.css index.html src/App.tsx src/Globe.tsx
git commit -m "Add dark and light themes with a flash-free first paint"
```

---

### Task 3: The load sequence

**Files:**
- Create: `src/Loader.tsx`
- Modify: `index.html`, `src/index.css`, `src/App.tsx`, `src/Globe.tsx`

**Interfaces:**
- Consumes: Task 2's `data-theme` (the loader ignores it; white in both).
- Produces: `Globe` gains `onFirstFrame?: () => void`, called once after the first
  completed `drawGlobe`.

- [ ] **Step 1: Add the `#boot` markup**

In `index.html`, outside `#root`, a `<div id="boot" data-phase="hold">`
containing `<div id="boot-wipe">`. Styles go in `index.html`'s own `<style>`, not
`index.css`, so the overlay paints before the stylesheet loads.

- [ ] **Step 2: Fire a first-frame callback from the globe**

In `Globe.tsx`, call the prop once after the first `drawGlobe` returns, guarded
by a boolean ref. **It must also fire on the reduced-motion path and on the
`ctx === null` early return** (Review Focus 2) — those paths never reach the
loop, and a loader waiting on them would hang.

- [ ] **Step 3: Implement `Loader` in `src/Loader.tsx`**

Phases `hold → wipe → fade → gone`, written to `#boot`'s `data-phase`. Advances
when `Promise.race` settles between `Promise.all([fontsReady, firstFrame])` and
a 2000ms ceiling (Review Focus 1). `fontsReady` is `document.fonts.ready` with
its own catch, since a font failure rejects rather than hanging in some engines.
Removes `#boot` from the DOM after `fade`. Under reduced motion the `wipe` phase
is skipped: `hold → fade`.

- [ ] **Step 4: Probe the happy path**

Hard reload. Expected: `#boot` passes through `hold`, `wipe`, `fade`, then is
absent from the DOM, and `performance.now()` at removal is under 1200ms on a warm
cache.

- [ ] **Step 5: Probe the font failure**

Block the woff2 in the network panel and reload. Expected: `#boot` is gone by
2200ms and the site is readable in the fallback font.

- [ ] **Step 6: Probe the no-canvas path**

Stub `HTMLCanvasElement.prototype.getContext` to return `null` and reload.
Expected: `#boot` is still removed, and the page renders without the globe.

- [ ] **Step 7: Commit**

```bash
git add index.html src/Loader.tsx src/index.css src/App.tsx src/Globe.tsx
git commit -m "Gate the first paint behind a real load sequence"
```

---

### Task 4: Case study content

Content only. **This task ends at Andrew's sign-off, not at merge.**

**Files:**
- Modify: `src/data.ts`

**Interfaces:**
- Produces:
  ```ts
  export type CaseStudy = {
    problem: string; built: string; role: string; result: string;
    metric?: { value: string; label: string };
  };
  // Project gains: caseStudy: CaseStudy
  ```

- [ ] **Step 1: Add the type and the Johto card**

`Johto Soul Link`, tag `Live tool`, stack `["TypeScript", "React", "Redis", "PokeAPI"]`,
`live: "https://nuzlocke-tracker.vercel.app"`, **no `repo`** — the repo is zero
bytes, verified 2026-12-26, and a dead Code link is worse than one link.

- [ ] **Step 2: Draft eight case studies**

Four beats each, from the spec's table and the vault. Metrics exactly as the
spec pins them: Apollo no test count, vGPU's 30% as measured, EquiBirth
`0.92 → 0.66`, InterviewAI and Water Quality and FSH with no metric block.
InterviewAI's result is that it was presented to the co-op office's
representatives. vGPU's states plainly that it was unfinished and physical beat
virtual. Water Quality's is the first-Python-project story.

- [ ] **Step 3: Check the copy rules**

Grep the file. Expected: zero em-dashes, en dashes only inside date ranges.

- [ ] **Step 4: Hand all eight to Andrew and wait**

Do not proceed to Task 5 styling decisions that depend on final copy length
until he has replied. Build must stay clean meanwhile.

- [ ] **Step 5: Commit after sign-off**

```bash
git add src/data.ts
git commit -m "Add case studies and the soul-link card"
```

---

### Task 5: The case study dialog

**Files:**
- Create: `src/ProjectCard.tsx`, `src/CaseStudyDialog.tsx`
- Modify: `src/App.tsx`, `src/index.css`, `src/Globe.tsx`

**Interfaces:**
- Consumes: Task 4's `CaseStudy`, `Project`; Task 1's globe internals for throttling.
- Produces:
  ```ts
  export function ProjectCard(props: {
    p: Project; i: number; onOpen: (p: Project) => void;
  }): JSX.Element;
  export function CaseStudyDialog(props: {
    project: Project | null; onClose: () => void;
  }): JSX.Element;
  // Globe gains: throttled?: boolean  — caps the loop near 12fps when true
  ```

- [ ] **Step 1: Move `ProjectCard` out of `App.tsx`**

Verbatim, into its own file. Build clean, page unchanged. Commit this alone.

- [ ] **Step 2: Make the card open the dialog**

The card's body becomes a `<button>` calling `onOpen`. The existing `Code` and
`Live` anchors stay anchors and call `stopPropagation`, so a click on a link
still reaches the repo rather than opening the panel.

- [ ] **Step 3: Implement `CaseStudyDialog`**

A native `<dialog>`, opened with `showModal()` and closed with `close()`, so
focus trapping, `Esc` and background inertness come from the platform. Renders
the tag pill, the name, the metric block when present, the four beats under
`the problem` / `what I built` / `my role` / `the result`, the stack as tags, and
the links. Returns focus to the originating card on close.

- [ ] **Step 4: Style the backdrop**

`dialog::backdrop` gets `backdrop-filter: blur(14px)` plus a dark wash. Panel
enters at `scale(0.97)` and fades over 180ms; under reduced motion, opacity only.

- [ ] **Step 5: Throttle the globe while open**

Pass `throttled` from `App`. The rAF loop skips frames to approximately 12fps
when set. This is what pays for the blur.

- [ ] **Step 6: Probe keyboard only**

Tab to a card, `Enter`. Expected: dialog open, focus inside, page behind inert.
`Esc`. Expected: closed, focus back on that same card.

- [ ] **Step 7: Probe the theme switch while open** (Review Focus 4)

Open the dialog, toggle the theme. Expected: no flash of unstyled backdrop, the
globe's colours change behind the blur, and the dialog stays open with focus
intact.

- [ ] **Step 8: Probe 375px with the longest case study** (Review Focus 5)

At 375×568, open the longest one. Expected: the dialog scrolls internally, the
page behind does not scroll, and
`document.documentElement.scrollWidth === 375`.

- [ ] **Step 9: Commit**

```bash
git add src/ProjectCard.tsx src/CaseStudyDialog.tsx src/App.tsx src/index.css src/Globe.tsx
git commit -m "Open each project into a layered case study"
```

---

### Task 6: Glass, hover, and the frame budget

**Files:**
- Modify: `src/index.css`

- [ ] **Step 1: Measure the rail's cost**

Run the Task 1 Step 2 probe with the rail in view. Record p50 and p95.

- [ ] **Step 2: Apply the glass treatment**

Cards keep real `backdrop-filter`, capped at the existing `blur(7px)` — a
ceiling, not a starting point. Everything below `[data-globe-end]` gets layered
gradients, a hairline top border and an inner shadow instead, with no blur.
**No glass panels in the hero**; the hero stays bare text over the canvas.

- [ ] **Step 3: Re-measure and decide**

Run the probe again. Expected: p95 within 2ms of Step 1. If it is not, drop the
cards to the gradient treatment and record the measured numbers in the commit
message. Measured, not assumed.

- [ ] **Step 4: Add the hover and caret states**

Cards lift 2px, border brightens toward `--accent`, the `>` prompt slides right,
the glow comes up. The hero caret blinks. All of it inside
`@media (prefers-reduced-motion: no-preference)`.

- [ ] **Step 5: Commit**

```bash
git add src/index.css
git commit -m "Apply glass where something moves behind it"
```

---

### Task 7: Scroll reveal

**Files:**
- Create: `src/useReveal.ts`
- Modify: `src/App.tsx`, `src/Resume.tsx`, `src/index.css`

**Interfaces:**
- Produces: `export function useReveal<T extends HTMLElement>(): React.RefCallback<T>;`

- [ ] **Step 1: Implement `useReveal`**

One shared `IntersectionObserver` for all subscribers. Adds the class once and
unobserves, so nothing re-triggers on scroll back. Returns a ref callback.

- [ ] **Step 2: Apply it**

Sections and resume entries rise 12px and fade, staggered 40ms via `--i`.

- [ ] **Step 3: Probe reduced motion**

Emulate `prefers-reduced-motion: reduce` and reload. Expected: every section has
final opacity 1 and no transform at first paint, with no observer registered.

- [ ] **Step 4: Probe the filter interaction**

Filter the resume to `skills`, then back to `all`. Expected: entries revealed
once stay visible; newly mounted ones reveal. Nothing flickers.

- [ ] **Step 5: Commit**

```bash
git add src/useReveal.ts src/App.tsx src/Resume.tsx src/index.css
git commit -m "Reveal sections on entry"
```

---

### Task 8: Section the stylesheet

Mechanical. No rule changes.

**Files:**
- Modify: `src/index.css`

- [ ] **Step 1: Reorder under section banners**

Tokens, reset, typography, layout, hero, rail, card, dialog, resume, footer,
media queries. Rules move; none change.

- [ ] **Step 2: Verify nothing moved visually**

Screenshots at 1440 and 375 in both themes, before and after. Expected:
pixel-identical.

- [ ] **Step 3: Full verification pass**

Build clean. Zero failed resources. Both themes at 1440 and 375. No horizontal
overflow at 375. Dialog by keyboard. Theme toggle mid-walk. Reduced motion.
Loader with fonts blocked.

- [ ] **Step 4: Commit**

```bash
git add src/index.css
git commit -m "Section the stylesheet"
```
