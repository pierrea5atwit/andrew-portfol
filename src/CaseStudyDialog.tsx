import { useEffect, useRef } from "react";
import type { Project } from "./data";

const BEATS = [
  { key: "problem", label: "the problem" },
  { key: "built", label: "what I built" },
  { key: "role", label: "my role" },
  { key: "result", label: "the result" },
] as const;

/**
 * A native <dialog>, deliberately.
 *
 * showModal() brings focus trapping, Esc, background inertness and the top
 * layer with it. Hand-rolling those is how a11y bugs get shipped, and the top
 * layer in particular means the panel outranks the fixed canvas without any
 * z-index bookkeeping.
 *
 * Focus goes back to the card that opened it, which the parent owns, because
 * only the parent knows which card that was.
 */
export default function CaseStudyDialog({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (project && !el.open) {
      // Safari before 15.4 and older Firefox have <dialog> without showModal.
      // Unguarded, the TypeError escapes an effect with no error boundary
      // above it and React unmounts the whole tree, so one click on a card
      // blanks the entire site. Degrade to a non-modal open instead: no focus
      // trap and no Esc, but the case study is readable and closable.
      if (typeof el.showModal === "function") el.showModal();
      else el.setAttribute("open", "");
    }
    if (!project && el.open) el.close();

    // A modal <dialog> makes the document inert but does not stop it
    // scrolling, and with max-height 86vh there is backdrop gutter above and
    // below the panel that a thumb or a wheel lands on easily.
    const root = document.documentElement;
    const previous = root.style.overflow;
    if (project) root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [project]);

  // `close` fires for Esc and for the backdrop-dismiss path alike, so the
  // parent's state cannot drift out of step with the element's own.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener("close", onClose);
    return () => el.removeEventListener("close", onClose);
  }, [onClose]);

  const cs = project?.caseStudy;

  return (
    <dialog
      ref={ref}
      className="study"
      aria-labelledby="study-title"
      // A click landing on the dialog itself, rather than on the panel inside
      // it, is a click on the backdrop.
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      {project && cs && (
        <div className="study__panel">
          <button
            type="button"
            className="study__close"
            onClick={() => ref.current?.close()}
            aria-label="Close"
          >
            <span aria-hidden="true">✕</span>
          </button>

          <span className="pill">{project.tag}</span>
          <h3 id="study-title">{project.name}</h3>

          {cs.metric && (
            <p className="study__metric">
              <b>{cs.metric.value}</b>
              <span>{cs.metric.label}</span>
            </p>
          )}

          <dl className="study__beats">
            {BEATS.map(({ key, label }) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{cs[key]}</dd>
              </div>
            ))}
          </dl>

          <ul className="stack" aria-label={`${project.name} stack`}>
            {project.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>

          <div className="card__links">
            {project.repo && (
              <a href={project.repo} target="_blank" rel="noreferrer">
                Code
              </a>
            )}
            {project.live && (
              <a href={project.live} target="_blank" rel="noreferrer">
                Live
              </a>
            )}
            {!project.repo && !project.live && project.privateNote && (
              <span className="card__note">{project.privateNote}</span>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
