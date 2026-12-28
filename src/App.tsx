import { useCallback, useRef, useState } from "react";
import CaseStudyDialog from "./CaseStudyDialog";
import ProjectCard from "./ProjectCard";
import Globe from "./Globe";
import Loader from "./Loader";
import { useReveal } from "./useReveal";
import { useTheme } from "./useTheme";
import Resume from "./Resume";
import Gallery from "./Gallery";
import SiteNav from "./SiteNav";
import { useRoute } from "./useRoute";
import { PROJECTS, LINKS, type Project } from "./data";

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [route, go] = useRoute();

  // The open case study. null means closed; the globe throttles while it is
  // set, which is what pays for the backdrop blur.
  const revealWork = useReveal<HTMLElement>();
  const revealFooter = useReveal<HTMLElement>();

  const [study, setStudy] = useState<Project | null>(null);
  // Which card opened it, so focus can go back where it came from.
  const opener = useRef<HTMLElement | null>(null);

  const open = useCallback((p: Project) => {
    opener.current = document.activeElement as HTMLElement | null;
    setStudy(p);
  }, []);

  const close = useCallback(() => {
    setStudy(null);
    opener.current?.focus();
    opener.current = null;
  }, []);

  // One promise, created on the first render and never replaced, that the
  // canvas resolves when it has painted and the curtain waits on.
  const firstFrame = useRef<{ promise: Promise<void>; resolve: () => void }>();
  if (!firstFrame.current) {
    let resolve!: () => void;
    const promise = new Promise<void>((r) => {
      resolve = r;
    });
    firstFrame.current = { promise, resolve };
  }

  // Featured first, then the rest, in one rail.
  const ordered = [
    ...PROJECTS.filter((p) => p.featured),
    ...PROJECTS.filter((p) => !p.featured),
  ];

  return (
    <>
      <Loader firstFrame={firstFrame.current.promise} />
      <Globe
        theme={theme}
        onFirstFrame={firstFrame.current.resolve}
        throttled={study !== null}
      />
      <a className="skip" href="#main">
        Skip to content
      </a>

      <SiteNav route={route} go={go} theme={theme} onToggle={toggleTheme} />

      {route === "gallery" ? (
        <div className="content">
          <Gallery />
        </div>
      ) : (
      <div className="content">
        <header className="hero wrap" id="main">
          <div className="hero__rule" />

          {/* The name set the way the gallery title is, so the two pages
              read as one site rather than two. Mono carries the data
              around it; the serif carries the name. */}
          <h1 className="hero__title hero__title--home">
            Andrew <span className="gold">Pierre</span>
          </h1>

          <div className="hero__meta">
            <p className="hero__meta-l">
              CS + Data Science &middot; Wentworth{" "}
              <span className="nowrap">&rsquo;27</span>
            </p>
            <p className="hero__meta-r">
              pierrea5@wit <span className="dim">(edu)</span> &middot;{" "}
              <b>~/portfolio</b>
            </p>
          </div>

          <div className="hero__body">
            <p className="lede">
              Exploring software engineering, system design, data analytics
              and applications of AI models.
            </p>
            <p className="lede lede--sub">
              Welcome! My name is Andrew. I am currently learning agentic AI
              and ML systems, and I want to gain experience developing
              inference engines and forward-deployed software, bringing
              users&rsquo; goals to life.
            </p>
            <p className="lede lede--sub">
              Outside of work I keep a small gallery of photos I wanted to
              share. Stick around for more updates, and reach me on LinkedIn
              or by email.
            </p>

            <nav className="links" aria-label="Elsewhere">
              <a href={LINKS.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
              <a href={LINKS.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <a href={LINKS.email}>Email</a>
            </nav>

            <p className="hint">
              Move your cursor! The gecko chases it around the globe!!{" "}
              <span aria-hidden="true">&#129422;</span>
            </p>
          </div>
        </header>

        <section className="work" aria-labelledby="work" ref={revealWork}>
          <div className="wrap work__head">
            <h2 id="work">selected work</h2>
            <p className="rail__hint" aria-hidden="true">
              drag<span className="rail__hint-desk">, or shift + scroll</span>
            </p>
          </div>

          {/* A plain overflow row: trackpad, touch, keyboard and screen
              readers all work without any scroll interception. */}
          <div
            className="rail"
            role="region"
            aria-label="Projects, scrollable horizontally"
            tabIndex={0}
          >
            {ordered.map((p, i) => (
              <ProjectCard key={p.name} p={p} i={i} onOpen={open} />
            ))}
          </div>


          <p className="more wrap">
            <a href={LINKS.github} target="_blank" rel="noreferrer">
              Everything else on GitHub
            </a>
          </p>
        </section>

        {/* Solid ground below the globe. The canvas reads this element's
            offset to know when it should have finished setting. */}
        <div className="ground" data-globe-end>
          <div className="wrap">
            <Resume />

            <footer ref={revealFooter}>
              <p>
                B.S. Computer Science, minor in Data Science and Applied Math,
                expected Dec. 2027.
              </p>
              <p>
                Built with React, Vite and TypeScript. The gecko follows your mouse.
              </p>
            </footer>
          </div>
        </div>
      </div>
      )}
      <CaseStudyDialog project={study} onClose={close} />
    </>
  );
}
