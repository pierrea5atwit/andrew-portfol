# Rail depth and hover marks — design

**Date:** 2026-12-27
**Status:** awaiting Andrew's approval
**Builds on:** `docs/superpowers/specs/2026-12-26-portfolio-refresh-design.md`
(approved, implemented on branch `2026-12-27-portfolio-refresh`)

---

## Intent and the why

Two complaints, from Andrew, about the refresh as shipped on the branch:

1. **"The side-scrolling visuals are still kind of ugly & uneventful."** The
   project rail works mechanically but carries no visual interest. Eight cards
   of identical size and weight, a third of each one empty, and the only motion
   is a 7.5s bob on a timer that every card performs identically.
2. **The resume list is flat.** He wants hovering an entry to darken its panel
   into glass and fade in the mark of that company, org, or dominant language
   to the **right** of the text, where it cannot compete with reading.

Both are about the same thing: the site currently asks you to *read* it and
gives you nothing for *moving through* it. Motion on a timer is decoration;
motion that answers your scroll or your cursor is feedback. That is the whole
why, and it decides the hundred small calls below.

A third item Andrew named in the same message — rewording the case-study
dialog copy — is **tracked but out of scope here**. It is a copy pass on
`src/data.ts` with no structural change, and bundling it would make this
branch unreviewable.

## Goals

- The rail responds to scroll position: the card you are looking at is the
  card that is emphasized, and that emphasis is driven by where the rail
  actually is, not by a clock.
- Each card has a visual anchor so the eight read as distinct objects rather
  than eight copies of one box.
- A resume entry under the cursor becomes a glass panel, darkened against the
  page, with the relevant mark faded in on the right.
- Nothing regresses: the themes, the load curtain, the dialogs, the contrast
  floors, and the two-dependency constraint all survive untouched.

## Non-goals

- Reworking the case-study dialog copy (tracked separately).
- Touch-device equivalents of hover. Touch has no hover; the panel and mark
  simply do not appear, and the entry reads exactly as it does today.
- Any change to the globe, the loader, the theme system, or the dialogs.
- A logo for every entry. See **Marks** below.

## Anti-goals

Things that would make this a failure even if it technically worked:

- **Motion that makes the rail harder to use.** If depth effects mean you
  cannot tell what you are about to click, or the card you want keeps sliding
  out from under you, the feature is worse than the bob it replaced.
- **Decorative glass.** The refresh's own design doc already names this, and
  its rule stands: real `backdrop-filter` only where the backdrop moves. It
  does not move here. `.ground` is opaque (`src/index.css:488`) precisely so
  the globe is behind you once you are past it, and the file already carries
  the comment "blurring it would cost a GPU composite every frame and reveal
  nothing". The entry panel therefore reads as glass **without a blur**, by
  the means `.ground` itself uses.
- **A logo wall.** Twelve brand marks in twelve brand palettes, on a site
  whose entire identity is one green on near-black, would read as a sponsor
  banner. The marks are large, faint, and one at a time.
- **Fabricated logos.** An approximation of a real organization's mark,
  traced from memory, misrepresents that organization. Where no clean vector
  exists, there is no logo.
- **Metrics invented to fill a slot.** Three projects deliberately have no
  metric. Cards without one get a different anchor, not a fake number.

## Constraints

Inherited from the refresh design, all still binding:

- **Exactly two runtime dependencies**: `react`, `react-dom`. No new runtime
  or dev dependency, for any reason. `package.json` is not edited.
- **No test harness.** Every verification in the plan is a browser probe.
- WCAG AA contrast (4.5:1) for text, in both themes.
- `prefers-reduced-motion` is honored.
- Both themes authored separately; nothing hardcoded that should be a token.
- No em-dashes in rendered copy.

New to this change:

- **Asset budget: under 10 KB total, static, self-hosted.** Measured: the six
  logo SVGs ship at about 6.1 KB raw combined (five language marks plus
  Dynatrace; the NVIDIA mark is not shipped). No CDN at runtime, no network call from
  the live site, no build step beyond Vite's existing asset handling.
- Scroll-driven CSS animation is progressive enhancement only. Where the
  browser lacks it, the rail renders at its rest state and nothing is broken.

## Approaches

### The rail

**A — Keep horizontal, add depth (chosen).** Cards gain a real anchor and
scroll position drives their emphasis: the centered card is at full scale,
full glass, accent border; cards toward the edges recede in scale and opacity.
A position bar under the rail shows where you are in the eight. Costs: relies
on `animation-timeline`, so it needs a correct fallback; the shift-wheel
awkwardness on desktop remains.

**B — Drop it for a mosaic grid.** Vertical scroll only, Apollo and EquiBirth
as wide featured cards. Fixes the shift-wheel problem outright and gives the
featured projects room. Costs: the rail's compactness, and the globe loses the
stretch of clear scroll the refresh design gave it deliberately.

**C — One full-width panel at a time.** Snap-scrolled slides, each with room
for the whole story. Most dramatic. Costs: eight screens of sideways scroll
standing between a visitor and the resume.

**Andrew chose A.** It is also what I would pick: the rail's problem is that
the cards are under-designed and the motion is meaningless, and B and C both
rebuild the layout to fix something that is not the layout's fault.

### The marks

**Full-color real logos (chosen by Andrew)** over monochrome-tinted logos,
typographic ghosts, or languages-only. Most recognizable; strongest tension
with the palette, which the presentation rules below are written to manage.

Not every mark exists. Verified on 2026-12-27 by HTTP probe:

| Mark | Source | Result |
|---|---|---|
| Python, Java, C, TypeScript, JavaScript | devicon `*-original.svg` | available, true multi-color |
| Dynatrace | simple-icons, filled `#1496FF` | available (single-color mark by design) |
| NVIDIA | simple-icons, filled `#76B900` | available, **deliberately not used** |
| Liberty Mutual, NSBE, Wentworth, CodeWiz, HRiA, AI4ALL | — | **none public as vector** |

**Andrew's rule for company marks, decided 2026-12-27:** a company logo appears
only where he actually worked for that company. Dynatrace qualifies. NVIDIA
does not — he researched their hardware, he was never employed by them — so
the NVIDIA mark is not shipped at all, even though a clean vector exists. This
is a sharper rule than the one I proposed and it replaces it: **a mark means
either "I worked here" or "I built this in that".**

**My call, for Andrew to override:** the six that exist ship as logos; the six
that do not get the typographic ghost — the org name set large in the site's
own mono face at the same low opacity, in the same position. The hover state
is therefore consistent for every entry, and no organization's mark is
approximated. Supplying a real SVG for any of the six later is a one-line
data change.

## The design

### Rail cards

Each card gains two things and converts a third:

- **An anchor.** Where the project has a metric, it is pulled out large near
  the card's foot — the figure in `--accent` at `clamp(1.5rem, 4vw, 2rem)`,
  its label beneath in `--faint`. Five of eight have one. **The three without
  a metric (InterviewAI, Water Quality, FSH) instead set their lead technology
  large in that same slot** — "JavaScript", "Python", "C" — under a `built in`
  label, so the card keeps a bottom-heavy focal point and no number is
  invented. The chip row below it carries the remaining stack items only, so
  the lead technology is not printed twice. The metric also still appears
  inside the case-study dialog; the card duplicating it is intended, since
  most visitors will never open the dialog.
- **An index numeral.** `01`–`08`, large and very faint in the card's upper
  right, so the row reads as an ordered sequence rather than a heap. Purely
  decorative, hidden from assistive tech — the card's heading already names it.
- **Stack words become bordered chips** (the `.entry__tags` treatment, already
  in the stylesheet), replacing the current bare comma-free list, so the
  card's lower half has texture instead of grey runs.

### Rail motion

The `float` keyframe bob is **removed**, not layered over. It animates
`transform`, and so does the depth effect; two rules fighting over one
property is the bug, not a tuning problem.

In its place, inside `@supports (animation-timeline: view())`:

- Each card carries a `view-timeline` on the inline axis of the rail. At the
  center of the rail's visible range a card sits at scale 1, `--surface2` and
  full opacity. Toward either edge it recedes to roughly scale 0.94 and
  opacity 0.55.
- **The centered state stops short of the hover state.** `.card:hover` already
  owns the accent border, the `--glow` shadow and a 2px lift
  (`src/index.css:349`). If being centered granted those too, the card you are
  looking at would look permanently hovered and hover would stop meaning
  anything. Centering therefore drives scale, opacity and surface only; the
  accent border and glow stay exclusive to hover and focus.
- A **position bar** under the rail: a thin track whose accent fill is driven
  by `animation-timeline: scroll(nearest inline)`, so it reports how far
  through the eight you are.

**Fallback, where scroll-driven animation is unsupported:** every card renders
at its rest state — scale 1, `--surface`, `--border-hi` — which is today's
appearance minus the bob. The position bar is hidden rather than left empty.

**Under `prefers-reduced-motion: reduce`:** the depth effect drives **opacity
and border-color only, never `transform`**. Scroll-linked scaling is a
vestibular trigger even though it is not autonomous motion. The position bar
still tracks, since a width that follows the scrollbar is not motion the
reader did not ask for.

### Resume hover panels

On `:hover` and `:focus-within`, an entry becomes a panel:

- A glass surface fades in behind the content — a translucent layered fill
  over `--surface`, a `--border-hi` hairline, and an inner top highlight,
  inset slightly from the row so consecutive entries do not share an edge.
  This is the darkening Andrew asked for: at rest the entry has no background
  whatsoever, so the panel *is* the state change.

  **No `backdrop-filter`.** What is behind a resume entry is `.ground`, which
  is opaque by design, so a blur would composite every frame of every hover
  and reveal nothing underneath. Over an opaque backdrop a real blur and a
  layered translucent fill are visually indistinguishable; the fill is the one
  that costs nothing. The rail cards and the dialog backdrop keep their real
  blur, because the globe genuinely moves behind those.
- The mark fades in **absolutely positioned at the right edge**, vertically
  centered, capped at about `3.25rem` tall, reaching roughly 0.9 opacity with
  a few pixels of inward travel. It sits **above** the panel, not under it: a
  full-color logo dimmed through a translucent surface reads as mud, and the
  whole point of choosing full color was that the mark be recognizable. Entry text is already capped at 62–78ch and
  the row is far wider, so at desktop widths the mark occupies space no word
  reaches. It is decorative and hidden from assistive tech — the org name is
  already in the heading as text.
- **Below 720px the mark does not render at all.** There is no hover on touch
  and no clear right gutter at that width.
- `prefers-reduced-motion` keeps the fades (opacity transitions are not
  vestibular triggers) but drops the mark's travel.

**Which entries get what: an explicit map, not a rule.** Every entry gets the
glass panel, because it is a useful affordance for reading a long list. The
*mark* is assigned per entry by hand, because a rule keyed on `org` misfires
badly against the real data — several `org` values are not organizations at
all ("Cloud Computing, Wentworth", "Region 1 Membership Chair", "Group
hackathon project"), and six entries have no `org` to key on at all.

| Entry | Mark |
|---|---|
| Data Analytics & Engineering Intern · Dynatrace | Dynatrace logo |
| Camp Coach · CodeWiz Needham | Python logo |
| Apollo, EquiBirth, Pokémon AI Agent, Water Quality | Python logo |
| NSBE Region 1 Chapter Systems, This Site | TypeScript logo |
| NVIDIA vGPU Virtualization Research | Python logo (**not** the NVIDIA mark) |
| InterviewAI Coach, StudyTool | JavaScript logo |
| FSH: A POSIX Shell | C logo |
| Weather App | Java logo |
| Software Engineering Intern · Liberty Mutual | ghost: Liberty Mutual |
| Young Adult Leader · HRiA | ghost: Health Resources in Action |
| Membership Chair, Vice President (NSBE ×2) | ghost: NSBE |
| Career Peer Mentor, B.S. CS, Coursework, Dean's List | ghost: Wentworth |
| AI4ALL Research Cohort (education) | ghost: AI4ALL |
| **Focus, AI & Engineering, Analytics & Data, Languages, Tools, Spoken** | **none** |

Ghosts are drawn from a **five-name allowlist of real organizations** — Liberty
Mutual, NSBE, Wentworth, Health Resources in Action, AI4ALL — and never
generated from an arbitrary `org` string. (An earlier draft listed CodeWiz
here as well, which contradicted the table above: the Camp Coach entry takes
the Python logo, since teaching Python is what the entry is.) The six skills rows get no
mark at all: Focus, Languages, Tools and Spoken have no single dominant
anything, and a gutter reading "LANGUAGES" is noise. The Wentworth ghost
repeats across four entries, which is repetitive and also simply true; I am
not suppressing it to look varied.

**Ghosts are suppressed below `--measure` (940px); logos still render from
720px.** A 3.25rem logo fits the roughly 100px gutter left at tablet widths.
"National Society of Black Engineers" does not, and shrinking it to fit would
make it illegible rather than faint.

### Assets

The six SVGs are vendored into the repo as files under `src/assets/logos/`
and imported, so Vite hashes and caches them and the live site makes no
third-party request. They are fetched once, now, at design time — not pulled
from a CDN at build or runtime.

## What is left to the builder

- Exact easing curves, blur radius, and the precise scale/opacity endpoints of
  the depth effect, within the ranges above. Tune by eye against both themes.
- Whether the index numeral sits inside the card's padding or bleeds under it.
- The ghost's exact type size and tracking, so that a long name
  ("National Society of Black Engineers") and a short one ("CodeWiz") both sit
  comfortably in the same gutter.
- The data shape that carries a mark per entry. A slug on `ResumeEntry`
  resolved through one map is the obvious call; the builder may find better.
- Whether the rail's `drag, or shift + scroll` hint stays once the position
  bar exists.

## Calls made in this document

Flagged so Andrew can check them while reading, rather than discovering them
in the diff:

1. **Logos for six, typographic ghosts for six named organizations**, and no
   mark at all for everything else. No approximated marks. Overridable by
   handing me a real SVG.
9. **The entry panel uses no `backdrop-filter`.** My first draft justified one
   by saying the globe moves behind the resume. It does not — `.ground` is
   opaque on purpose. The layered fill is visually identical there and free.
10. **The mark sits above the panel**, not behind its surface.
11. **Marks are assigned by an explicit per-entry map**, not derived from the
    `org` string, which produces nonsense for about six entries and strands
    the NVIDIA logo entirely.
12. **Being the centered rail card does not grant the hover treatment.**
13. **Ghosts are suppressed below 940px**; logos render from 720px.
14. **The rail's assets ship vendored, pinned, with a license note** (devicon
    MIT, simple-icons CC0) in the assets directory.
2. **Reworded case-study copy is a separate piece of work**, not part of this
   branch.
3. **The `float` bob is deleted**, not retained alongside the depth effect.
4. **Cards without a metric get their stack as the anchor.** No invented
   numbers.
5. **Skills rows get no mark at all**; education rows repeat the Wentworth
   ghost.
6. **Reduced motion drops the scale, keeps the opacity.**
7. **The mark is hidden below 720px** rather than relocated.
8. **Logos are vendored into the repo**, not loaded from a CDN.
