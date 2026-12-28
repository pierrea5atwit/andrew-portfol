import { useMemo, useState } from "react";
import { useReveal } from "./useReveal";
import { markFor } from "./marks";
import {
  RESUME,
  RESUME_KINDS,
  type ResumeEntry,
  type ResumeKind,
} from "./data";

type Filter = ResumeKind | "all";

/* No scroll-reveal on individual entries, deliberately. The filter remounts
   the whole list on every click, so hiding each entry and waiting for an
   observer or a measurement races the reflow: the list flashed blank on some
   filter changes and not others. A reveal belongs to a section you scroll past
   once, not to a list that re-renders under the reader's hands. The section
   below still reveals as a block. */
function Entry({ e, showKind }: { e: ResumeEntry; showKind: boolean }) {
  const mark = markFor(e.mark);

  return (
    <li className="entry">
      {/* The darkening itself. At rest the entry has no background at all, so
          the panel is the whole state change rather than a tint of one. */}
      <div className="entry__panel" aria-hidden="true" />

      {/* Decorative in both forms: the organization is already in the heading
          as text, so announcing it again would just repeat it. An image that
          fails to load hides itself rather than leaving a broken glyph in
          the gutter. */}
      {mark?.kind === "logo" && (
        <img
          className={[
            "entry__mark",
            mark.wide && "entry__mark--wide",
            mark.invertOnDark && "entry__mark--invert",
            mark.plateOnDark && "entry__mark--plate",
          ]
            .filter(Boolean)
            .join(" ")}
          src={mark.src}
          alt=""
          aria-hidden="true"
          loading="eager"
          onError={(ev) => {
            ev.currentTarget.style.display = "none";
          }}
        />
      )}
      {mark?.kind === "ghost" && (
        <span className="entry__ghost" aria-hidden="true">
          {mark.text}
        </span>
      )}

      <div className="entry__head">
        <h3>
          {e.title}
          {e.org && (
            <>
              {" "}
              <span className="at">&middot;</span>{" "}
              <span className="entry__org">{e.org}</span>
            </>
          )}
        </h3>
        {(e.when || e.where) && (
          <p className="entry__meta">
            {e.when}
            {e.when && e.where && <span className="at"> &middot; </span>}
            {e.where}
          </p>
        )}
      </div>

      {/* Only worth showing while the list is mixed. */}
      {showKind && <span className="pill entry__kind">{e.kind}</span>}

      {e.points && (
        <ul className="entry__points">
          {e.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}

      {e.tags && (
        <ul className="entry__tags">
          {e.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}

      {(e.repo || e.live || e.note) && (
        <div className="entry__links">
          {e.repo && (
            <a href={e.repo} target="_blank" rel="noreferrer">
              Code
            </a>
          )}
          {e.live && (
            <a href={e.live} target="_blank" rel="noreferrer">
              Live
            </a>
          )}
          {!e.repo && !e.live && e.note && (
            <span className="card__note">{e.note}</span>
          )}
        </div>
      )}
    </li>
  );
}

export default function Resume() {
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: RESUME.length };
    for (const e of RESUME) c[e.kind] = (c[e.kind] ?? 0) + 1;
    return c;
  }, []);

  const shown = useMemo(
    () => (filter === "all" ? RESUME : RESUME.filter((e) => e.kind === filter)),
    [filter]
  );

  return (
    <section aria-labelledby="resume" ref={useReveal<HTMLElement>()}>
      <div className="resume__head">
        <h2 id="resume">resume</h2>
      </div>

      {/* Buttons, not links: this filters in place and changes no address. */}
      <div className="filters" role="group" aria-label="Filter resume by section">
        {[{ id: "all" as const, label: "all" }, ...RESUME_KINDS].map((k) => (
          <button
            key={k.id}
            type="button"
            className="filter"
            aria-pressed={filter === k.id}
            onClick={() => setFilter(k.id)}
          >
            {k.label}
            <span className="filter__count">{counts[k.id] ?? 0}</span>
          </button>
        ))}
      </div>

      <ol className="entries" aria-label="Resume entries">
        {shown.map((e) => (
          <Entry key={e.kind + e.title} e={e} showKind={filter === "all"} />
        ))}
      </ol>
    </section>
  );
}
