# Rail Depth and Resume Hover Marks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the project rail respond to scroll position instead of bobbing on a timer, and make a hovered resume entry become a glass panel with its company or language mark faded in on the right.

**Architecture:** Two independent features over the existing component tree. The rail work is CSS-only plus three new elements in `ProjectCard`; the depth effect rides on `animation-timeline: view()` inside `@supports`, with the rest state as the fallback. The marks work adds one new module, `src/marks.ts`, that resolves a `MarkId` on a resume entry to a vendored SVG or a typographic ghost — the only new indirection in the change.

**Tech Stack:** React 18, Vite 5, TypeScript 5, plain CSS custom properties. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-27-rail-and-hover-marks-design.md`

**Branch:** `2026-12-27-rail-and-marks`, cut from `2026-12-27-portfolio-refresh` so that branch can still merge on its own.

## Global Constraints

- **Exactly two runtime dependencies**: `react`, `react-dom`. No new runtime or dev dependency, for any reason. `package.json` is not edited.
- **No test harness.** Every "test" below is a browser probe against the dev server, run through the Browser pane's `javascript_tool`. There is no `npm test`.
- WCAG AA contrast (4.5:1) for text, in both themes.
- `prefers-reduced-motion` is honored.
- Both themes authored separately; nothing hardcoded that should be a token.
- No em-dashes in rendered copy.
- **Asset budget: under 10 KB total, static, self-hosted.** No CDN at runtime, no network call from the live site.
- Scroll-driven CSS animation is progressive enhancement only.
- **No `backdrop-filter` on the resume entry panel.** `.ground` is opaque (`src/index.css:488`); a blur there composites every frame and reveals nothing. The rail cards and dialog backdrop keep theirs.
- A company logo appears only where Andrew worked for that company. **The NVIDIA mark is not shipped**, though a clean vector exists.

## Review Focus

Failure modes the spec implies that no task's happy path exercises. Each has a test pinned to the task that owns the code.

1. **No `animation-timeline` support** (Firefox ESR, older Safari): the rail must render every card at rest, visible and clickable, and hide the position bar rather than leave an empty track. — Task 6
2. **Keyboard focus instead of hover**: a keyboard user never hovers, so `:focus-within` must produce the same panel and mark as `:hover`, on both rail cards and resume entries. — Task 3
3. **The 940–1100px band**: marks begin at 720px and ghosts at 940px, exactly where the right gutter is narrowest. Text must not sit under a mark at any width. — Task 4
4. **Theme switch while a panel is showing**: the panel and the ghost must repaint from the new theme's tokens. The prior branch shipped this exact class of bug against the canvas. — Task 3
5. **A mark asset that fails to load** (renamed or dropped file): the gutter must stay empty rather than show a broken-image glyph. — Task 4

---

## File Structure

| File | Responsibility |
|---|---|
| `src/assets/logos/*.svg` (create, 6) | Vendored marks: `python`, `java`, `c`, `typescript`, `javascript`, `dynatrace` |
| `src/assets/logos/LICENSES.md` (create) | Provenance and license for the vendored marks |
| `src/marks.ts` (create) | Resolve a `MarkId` to a rendered mark. The only module that imports the SVGs |
| `src/data.ts` (modify) | `MarkId` type, `mark?` on `ResumeEntry`, per-entry assignment |
| `src/Resume.tsx` (modify) | Panel element and mark element inside `Entry` |
| `src/ProjectCard.tsx` (modify) | Index numeral, anchor block, stack chips |
| `src/App.tsx` (modify) | Rail position-bar element |
| `src/index.css` (modify) | All styling for the above |

**Probe harness, used by every task.** Start the dev server once (`.claude/launch.json`, name `portfolio`) and probe with `javascript_tool`. Two helpers the steps below assume:

```js
// Force a hover state the pane cannot produce with a real cursor.
const hover = (el) => { el.classList.add("is-hover-probe"); return el; };
// Resolve a CSS custom property or computed value.
const cs = (el, prop) => getComputedStyle(el).getPropertyValue(prop).trim();
```

`is-hover-probe` is a **temporary** class: Task 3 adds it beside the `:hover` selector, and **Task 6's final step removes it**. It must not reach the production bundle.

---

### Task 1: Vendor the logo assets

**Files:**
- Create: `src/assets/logos/python.svg`, `java.svg`, `c.svg`, `typescript.svg`, `javascript.svg`, `dynatrace.svg`
- Create: `src/assets/logos/LICENSES.md`

**Interfaces:**
- Consumes: nothing.
- Produces: six SVG files importable by Vite as URL strings via `import url from "./assets/logos/<name>.svg"`.

- [ ] **Step 1: Fetch the five language marks**

From `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/<n>/<n>-original.svg` for `python`, `java`, `c`, `typescript`, `javascript`. Pin that tag, not `@latest`.

- [ ] **Step 2: Fetch the Dynatrace mark and apply its brand color**

From `https://cdn.jsdelivr.net/npm/simple-icons@13/icons/dynatrace.svg`. simple-icons ships an uncolored single `<path>`; set `fill="#1496FF"` on it. That hex is the brand color and the mark is single-color by design, so this is the real logo rather than a tint.

- [ ] **Step 3: Verify every file is a well-formed SVG and the set is under budget**

Run: `cd src/assets/logos && wc -c *.svg && for f in *.svg; do head -c 60 "$f" | grep -q "<svg" && echo "$f ok"; done`
Expected: six `ok` lines; total under 10240 bytes.

- [ ] **Step 4: Write `LICENSES.md`**

One line per mark: file, upstream URL, pinned version, license (devicon MIT, simple-icons CC0), and a sentence noting the marks themselves remain their owners' trademarks and appear here as nominative use.

- [ ] **Step 5: Confirm the production bundle makes no request to either CDN**

Run: `npm run build && grep -rl "jsdelivr\|devicon\|simple-icons" dist/ || echo "no CDN reference"`
Expected: `no CDN reference`

- [ ] **Step 6: Commit**

```bash
git add src/assets/logos
git commit -m "Vendor six logo marks"
```

---

### Task 2: The mark registry

**Files:**
- Create: `src/marks.ts`
- Modify: `src/data.ts`

**Interfaces:**
- Consumes: the six SVG URLs from Task 1.
- Produces:
  - `export type MarkId = "python" | "java" | "c" | "typescript" | "javascript" | "dynatrace" | "ghost-liberty-mutual" | "ghost-nsbe" | "ghost-wentworth" | "ghost-hria" | "ghost-ai4all";`
  - `export type Mark = { kind: "logo"; src: string } | { kind: "ghost"; text: string };`
  - `export function markFor(id: MarkId | undefined): Mark | null` in `src/marks.ts`
  - `mark?: MarkId` on `ResumeEntry` in `src/data.ts`

- [ ] **Step 1: Add `MarkId` and the `mark` field**

`MarkId` and `mark?: MarkId` go in `src/data.ts` beside `ResumeEntry`, so content and its mark stay in the one file the project already calls the single source of truth. `markFor` lives in `src/marks.ts` because it imports assets and `data.ts` must stay asset-free.

- [ ] **Step 2: Assign `mark` on each of the 28 entries**

Exactly the spec's table. Logos: Dynatrace intern → `dynatrace`; Camp Coach, Apollo, EquiBirth, Pokémon AI Agent, NVIDIA vGPU Virtualization Research, Water Quality → `python`; NSBE Region 1 Chapter Systems, This Site → `typescript`; InterviewAI Coach, StudyTool → `javascript`; FSH → `c`; Weather App → `java`. Ghosts: Liberty Mutual → `ghost-liberty-mutual`; Young Adult Leader → `ghost-hria`; both NSBE leadership rows → `ghost-nsbe`; Career Peer Mentor, B.S. Computer Science, Coursework, Dean's List → `ghost-wentworth`; AI4ALL Research Cohort → `ghost-ai4all`. **The six skills rows get no `mark` at all.** The vGPU entry takes `python`, not an NVIDIA mark.

- [ ] **Step 3: Implement `markFor`**

Ghost text, exact strings: `Liberty Mutual`, `National Society of Black Engineers`, `Wentworth Institute of Technology`, `Health Resources in Action`, `AI4ALL`. Returns `null` for `undefined`.

**Five ghost names, not the spec's six.** The spec lists CodeWiz on the ghost allowlist *and* gives the Camp Coach entry the Python logo, which cannot both hold. Python wins: he taught Python there and the entry's own title says so. `ghost-codewiz` is therefore not defined at all, rather than defined and unreachable.

- [ ] **Step 4: Probe the full resolution table**

```js
// paste RESUME + markFor via the module graph in dev
const rows = RESUME.map(e => [e.kind, e.title, e.mark ?? null]);
[rows.length, rows.filter(r => r[2] === null).length,
 rows.filter(r => r[1].startsWith("NVIDIA"))[0][2]]
```
Expected: `[28, 6, "python"]` — 28 entries, exactly the 6 skills rows unmarked, and the vGPU row resolving to Python rather than an NVIDIA mark.

- [ ] **Step 5: Confirm every `MarkId` is reachable**

```js
new Set(RESUME.map(e => e.mark).filter(Boolean)).size
```
Expected: `11` — all eleven ids used, none orphaned. A twelfth means a `MarkId` exists that nothing renders.

- [ ] **Step 6: Commit**

```bash
git add src/marks.ts src/data.ts
git commit -m "Resolve a mark per resume entry"
```

---

### Task 3: The resume hover panel

**Files:**
- Modify: `src/Resume.tsx`, `src/index.css`

**Interfaces:**
- Consumes: nothing from Tasks 1–2.
- Produces: `.entry` gains `:hover`/`:focus-within` panel styling and the `.entry__panel` element that Task 4 positions the mark against.

- [ ] **Step 1: Add the panel element and the probe class**

A single `<div className="entry__panel" aria-hidden="true" />` as `Entry`'s first child. Style `.entry:hover .entry__panel, .entry:focus-within .entry__panel, .entry.is-hover-probe .entry__panel`.

- [ ] **Step 2: Style the panel**

Absolutely positioned, inset about `-0.6rem` inline and `0.35rem` block so consecutive entries do not share an edge; `background: var(--surface)`; `border: 1px solid var(--border-hi)`; `box-shadow: inset 0 1px 0 var(--border-hi)`; `opacity: 0` to `1` over 180ms; `z-index: 0` with `.entry > *:not(.entry__panel)` at `z-index: 1`. **No `backdrop-filter`.**

- [ ] **Step 3: Probe that the panel appears and carries no blur**

```js
const e = document.querySelectorAll(".entry")[0];
e.classList.add("is-hover-probe");
const p = e.querySelector(".entry__panel");
[cs(p, "opacity"), cs(p, "backdrop-filter"), cs(p, "background-color") !== "rgba(0, 0, 0, 0)"]
```
Expected: `["1", "none", true]`

- [ ] **Step 4: Probe keyboard focus (Review Focus 2)**

Focus the first link inside an entry and read the panel without any probe class:
```js
const e = [...document.querySelectorAll(".entry")].find(n => n.querySelector("a"));
e.querySelector("a").focus();
cs(e.querySelector(".entry__panel"), "opacity")
```
Expected: `"1"` — `:focus-within` alone raises the panel.

- [ ] **Step 5: Probe the theme switch (Review Focus 4)**

With an entry hovered via the probe class, read the panel's `background-color`, click `.theme`, wait for the transition, read it again.
Expected: the two values differ, and the second matches the light theme's `--surface`. A panel that keeps the dark value is the stale-token bug.

- [ ] **Step 6: Commit**

```bash
git add src/Resume.tsx src/index.css
git commit -m "Glass panel on a hovered resume entry"
```

---

### Task 4: Render the mark

**Files:**
- Modify: `src/Resume.tsx`, `src/index.css`

**Interfaces:**
- Consumes: `markFor(id)` and `mark?: MarkId` from Task 2; `.entry__panel` from Task 3.
- Produces: `.entry__mark` (logo) and `.entry__ghost` (text), both inside `.entry`.

- [ ] **Step 1: Render the mark**

In `Entry`, call `markFor(e.mark)`. A `logo` renders `<img className="entry__mark" src={m.src} alt="" aria-hidden="true" loading="eager" />`; a `ghost` renders `<span className="entry__ghost" aria-hidden="true">{m.text}</span>`. `null` renders nothing. Decorative in both cases: the org name is already in the heading as text.

- [ ] **Step 2: Style both, above the panel**

Absolutely positioned at the entry's right edge, vertically centered, `z-index: 2` so the mark sits above the panel rather than under its surface. Logo: `max-height: 3.25rem`, `width: auto`, opacity `0` to `0.9`, `translateX(6px)` to `0`, 220ms. Ghost: `--faint`, bold, `clamp(1.1rem, 2.6vw, 1.75rem)`, `text-transform: uppercase`, `letter-spacing: 0.04em`, `text-align: right`, `max-width: 14ch`, same fade. Both `pointer-events: none`.

- [ ] **Step 3: Gate by width**

`.entry__mark` hidden below 720px. `.entry__ghost` hidden below 940px (`--measure`). Use `display: none` so neither is laid out at all.

- [ ] **Step 4: Drop the travel under reduced motion**

Under `prefers-reduced-motion: reduce`, both keep the opacity fade and lose the `translateX`.

- [ ] **Step 5: Probe the three widths (Review Focus 3)**

At 375, 800, 1200px, hover every entry with a mark via the probe class and assert no overlap between the mark's rect and any text rect inside the same entry:
```js
const bad = [...document.querySelectorAll(".entry")].filter(e => {
  const m = e.querySelector(".entry__mark, .entry__ghost");
  if (!m || !m.offsetParent) return false;
  const r = m.getBoundingClientRect();
  return [...e.querySelectorAll("h3, p, li")].some(t => {
    const q = t.getBoundingClientRect();
    return q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom;
  });
}).map(e => e.querySelector("h3").textContent);
[window.innerWidth, bad]
```
Expected: `bad` empty at all three widths. At 375 no mark renders; at 800 logos only; at 1200 both.

- [ ] **Step 6: Probe a failed asset load (Review Focus 5)**

Point one `.entry__mark` at a missing path and confirm the gutter stays clean:
```js
const img = document.querySelector(".entry__mark");
img.src = "/nope.svg";
await new Promise(r => img.addEventListener("error", r, { once: true }));
[img.offsetParent === null || cs(img, "opacity") === "0", img.naturalWidth]
```
Expected: `[true, 0]`. If it is `[false, 0]`, add `onError` that hides the element; a broken-image glyph in the gutter is worse than no mark.

- [ ] **Step 7: Commit**

```bash
git add src/Resume.tsx src/index.css
git commit -m "Fade in a company or language mark on hover"
```

---

### Task 5: Card anchor, index numeral, stack chips

**Files:**
- Modify: `src/ProjectCard.tsx`, `src/index.css`

**Interfaces:**
- Consumes: `Project` and `CaseStudy.metric` from `src/data.ts`, unchanged.
- Produces: `.card__index`, `.card__anchor`, `.card__anchor-label`; `.stack` restyled as chips.

- [ ] **Step 1: Render the index numeral**

`<span className="card__index" aria-hidden="true">` holding `String(i + 1).padStart(2, "0")`, in the card's upper right. Decorative; the heading already names the project.

- [ ] **Step 2: Render the anchor**

Where `p.caseStudy.metric` exists, the figure is `metric.value` and the label is `metric.label`. Where it does not, the figure is `p.stack[0]` and the label is the literal string `built in`. Exact copy, no em-dashes.

- [ ] **Step 3: Drop the lead technology from the chip row when it is the anchor**

The chip row renders `p.stack` when there is a metric, and `p.stack.slice(1)` when the anchor is the lead technology, so nothing prints twice.

- [ ] **Step 4: Style anchor, numeral and chips**

Anchor figure `clamp(1.5rem, 4vw, 2rem)` in `--accent`, label beneath in `--faint` at the existing `0.68rem`; both pinned to the card's foot. Numeral large and very faint. `.stack li` takes the `.entry__tags li` treatment (`1px solid var(--border)`, `0.12rem 0.5rem`).

- [ ] **Step 5: Probe the split and the absence of duplication**

```js
const cards = [...document.querySelectorAll(".card")];
const anchors = cards.map(c => c.querySelector(".card__anchor-label").textContent.trim());
const dup = cards.filter(c => {
  const fig = c.querySelector(".card__anchor").firstChild.textContent.trim();
  return [...c.querySelectorAll(".stack li")].some(li => li.textContent.trim() === fig);
}).length;
[cards.length, anchors.filter(a => a === "built in").length, dup,
 cards.filter(c => c.querySelector(".card__index")).length]
```
Expected: `[8, 3, 0, 8]` — eight cards, exactly three on the `built in` path, no figure repeated in its own chip row, every card numbered.

- [ ] **Step 6: Confirm the dialog still shows the metric**

Open a card with a metric and assert the dialog's metric block still renders. The card duplicating it is intended; the dialog losing it is not.

- [ ] **Step 7: Commit**

```bash
git add src/ProjectCard.tsx src/index.css
git commit -m "Give each rail card an anchor and an index"
```

---

### Task 6: Rail depth and the position bar

**Files:**
- Modify: `src/App.tsx`, `src/index.css`, `src/ProjectCard.tsx`

**Interfaces:**
- Consumes: `.card` and `.rail` as they stand after Task 5.
- Produces: `.rail__bar` under the rail; the `float` keyframe and `--i` stagger are gone.

- [ ] **Step 1: Delete the `float` keyframe and its stagger**

Remove the `@keyframes float` block, the `animation`/`animation-delay` on `.card`, the `animation-play-state` line in the hover rule, and the now-dead `style={{ "--i": i }}` and its comment in `ProjectCard.tsx`. The depth effect and the bob both animate `transform`; running both is the defect.

- [ ] **Step 2: Add the position bar**

`<div className="rail__bar" aria-hidden="true"><span /></div>` immediately after the `.rail` div in `App.tsx`. The inner span's `transform: scaleX()` is driven by `animation-timeline: scroll(nearest inline)` with the bar inside the scroll container's subtree, or a named `scroll-timeline` on `.rail` otherwise.

- [ ] **Step 3: Add the depth effect**

Inside `@supports (animation-timeline: view())`: a `view-timeline` on `.card` for the inline axis, animating scale `0.94` to `1` to `0.94` and opacity `0.55` to `1` to `0.55` across the rail's visible range, with `--surface2` at center. **The accent border and `--glow` stay exclusive to `:hover`/`:focus-within`** — a centered card that looks hovered destroys hover as feedback.

- [ ] **Step 4: Reduced motion drives opacity only**

Under `prefers-reduced-motion: reduce`, the depth animation sets opacity and background but **never `transform`**. The position bar still tracks, since a width following the scrollbar is not unrequested motion.

- [ ] **Step 5: Probe the fallback (Review Focus 1)**

The pane supports `animation-timeline`, so simulate its absence by disabling the `@supports` block's rules and asserting the rest state:
```js
const cards = [...document.querySelectorAll(".card")];
[cards.every(c => cs(c, "opacity") === "1"),
 cards.every(c => cs(c, "transform") === "none" || cs(c, "transform") === "matrix(1, 0, 0, 1, 0, 0)"),
 cs(document.querySelector(".rail__bar"), "display")]
```
Expected: `[true, true, "none"]` — every card fully visible and unscaled, the bar hidden rather than an empty track.

- [ ] **Step 6: Probe that centering does not grant the hover look**

Read the centered card's `border-color` against a hovered card's.
Expected: they differ, and only the hovered one resolves to `--accent`.

- [ ] **Step 7: Confirm `float` is gone from the built bundle**

Run: `npm run build && grep -c "keyframes float" dist/assets/*.css || echo "float removed"`
Expected: `float removed`

- [ ] **Step 8: Remove the probe class**

Delete every `is-hover-probe` selector from `src/index.css`.
Run: `npm run build && grep -rc "is-hover-probe" dist/ || echo "probe class removed"`
Expected: `probe class removed`

- [ ] **Step 9: Commit**

```bash
git add src/App.tsx src/index.css src/ProjectCard.tsx
git commit -m "Drive rail depth from scroll position"
```

---

## Closing checks

Run these after Task 6, before the review package.

- [ ] **Dependencies untouched:** `git diff 2026-12-27-portfolio-refresh --stat -- package.json package-lock.json` → no output.
- [ ] **Asset budget:** `du -cb src/assets/logos/*.svg | tail -1` → under 10240 bytes.
- [ ] **No em-dashes in rendered copy:** probe `document.body.innerText.includes("\u2014")` → `false`.
- [ ] **Both themes at 375, 800 and 1200px:** `document.documentElement.scrollWidth === window.innerWidth` at each, in each theme, and zero elements overflowing outside the rail.
- [ ] **No dev probe reaches production:** `grep -rE "is-hover-probe|__globe|__bootLog|TEMPORARY" dist/` → no matches.
