# Vendored marks

Fetched once, pinned, and committed. The live site makes no request to either
CDN; see the build check in the plan that enforces this.

| File | Upstream | Version | License |
|---|---|---|---|
| `python.svg` | `devicons/devicon` `icons/python/python-original.svg` | `v2.16.0` | MIT |
| `java.svg` | `devicons/devicon` `icons/java/java-original.svg` | `v2.16.0` | MIT |
| `c.svg` | `devicons/devicon` `icons/c/c-original.svg` | `v2.16.0` | MIT |
| `typescript.svg` | `devicons/devicon` `icons/typescript/typescript-original.svg` | `v2.16.0` | MIT |
| `javascript.svg` | `devicons/devicon` `icons/javascript/javascript-original.svg` | `v2.16.0` | MIT |
| `dynatrace.svg` | `simple-icons` `icons/dynatrace.svg` | `13` | CC0-1.0 |
| `liberty-mutual.png` | supplied by Andrew, 2026-12-27 | - | see Trademarks |
| `hria.png` | supplied by Andrew, 2026-12-27 | - | see Trademarks |
| `ai4all.png` | supplied by Andrew, 2026-12-27 | - | see Trademarks |
| `wentworth.png` | supplied by Andrew, 2026-12-27 | - | see Trademarks |
| `nsbe.png` | supplied by Andrew, 2026-12-27 | - | see Trademarks |

The three PNGs are raster because none of those organizations publishes a
vector. Each was trimmed to its artwork, capped at 110px tall (they render at
52px, so this covers a 2x screen) and quantized to a few colors, taking the
three from 59 KB to 10.4 KB combined.

`wentworth.png` and `nsbe.png` are full-color crests containing black ink,
which disappears into a near-black page. Inverting them is not an option the
way it is for monochrome artwork: flipping real brand colors produces a logo
that is simply wrong. On the dark theme they sit on a light ground instead,
which is how both organizations present them on dark backgrounds. They are
also left unquantized -- reducing their ink count merged Wentworth's yellow
lions into its red chevron.

`liberty-mutual.png` had a white ground baked in, which inverted to a black
rectangle on the dark theme. Its luminance is now its alpha, so the mark is
black on transparency and `filter: invert(1)` renders it white on dark, which
is how the brand itself shows it on dark backgrounds.

`dynatrace.svg` ships with `fill="#1496FF"` added to the root element. That is
Dynatrace's own brand color, and the mark is single-color by design, so this
is the logo rather than a tint of it. simple-icons distributes its files
uncolored, which is why the attribute is not already there.

## Trademarks

The MIT and CC0 licenses above cover these **files**. They do not cover the
**marks**, which remain the trademarks of their respective owners.

They appear on this site as nominative use: each one sits beside a role its
owner's holder actually employed Andrew in, or a language a project was
actually built in. No endorsement, sponsorship, or affiliation is implied by
any of them.

A company mark appears only where Andrew worked for that company, a rule
Andrew set on 2026-12-27. This is why there is no NVIDIA mark here even though the NVIDIA vGPU research project
would seem to call for one: he studied their hardware, he was never their
employee, so that entry carries the Python mark its code was written in.
