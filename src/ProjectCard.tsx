import { type Project } from "./data";

export default function ProjectCard({ p, i }: { p: Project; i: number }) {
  return (
    <article
      className={p.featured ? "card card--featured" : "card"}
      // Staggers the idle float so the rail does not bob in unison.
      style={{ "--i": i } as React.CSSProperties}
    >
      <span className="pill">{p.tag}</span>
      <h3>{p.name}</h3>
      <p>{p.blurb}</p>
      <ul className="stack" aria-label={`${p.name} stack`}>
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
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
