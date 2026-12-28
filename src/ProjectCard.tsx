import { type Project } from "./data";

/**
 * The card body is a button that opens the case study; the Code and Live
 * anchors stay anchors.
 *
 * A button cannot legally contain an anchor, so the two are siblings rather
 * than nested, and the links sit outside the pressable region. That is why
 * there is no stopPropagation here: the links were never inside the button to
 * propagate from, which is sturdier than catching the event after the fact.
 */
export default function ProjectCard({
  p,
  i,
  onOpen,
}: {
  p: Project;
  i: number;
  onOpen: (p: Project) => void;
}) {
  /* The card's visual anchor. Five of the eight earned a number; the other
     three lead with the language they were written in instead. Inventing a
     metric for those would make the five real ones worthless, which is the
     same reason `CaseStudy.metric` is optional in the first place. */
  const metric = p.caseStudy.metric;
  const figure = metric ? metric.value : p.stack[0];
  const label = metric ? metric.label : "built in";
  /* Without the slice the lead technology would print twice: once as the
     anchor, once as the first chip. */
  const chips = metric ? p.stack : p.stack.slice(1);

  return (
    <article
      className={p.featured ? "card card--featured" : "card"}
      // Staggers the idle float so the rail does not bob in unison.
      style={{ "--i": i } as React.CSSProperties}
    >
      <button
        type="button"
        className="card__open"
        onClick={() => onOpen(p)}
        aria-label={`${p.name}: read the case study`}
      >
        <span className="card__index" aria-hidden="true">
          {String(i + 1).padStart(2, "0")}
        </span>

        <span className="pill">{p.tag}</span>
        <h3>{p.name}</h3>
        <p>{p.blurb}</p>

        <ul className="stack" aria-label={`${p.name} stack`}>
          {chips.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>

        <span className="card__anchor">
          <span className="card__anchor-figure">{figure}</span>
          <span className="card__anchor-label">{label}</span>
        </span>

        <span className="card__more" aria-hidden="true">
          case study
        </span>
      </button>
      <div className="card__links">
        {p.repo && (
          <a href={p.repo} target="_blank" rel="noreferrer">
            Code
          </a>
        )}
        {p.live && (
          <a href={p.live} target="_blank" rel="noreferrer">
            Live
          </a>
        )}
        {!p.repo && !p.live && p.privateNote && (
          <span className="card__note">{p.privateNote}</span>
        )}
      </div>
    </article>
  );
}
