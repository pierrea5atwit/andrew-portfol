import { useCallback, useRef, useState } from "react";
import CaseStudyDialog from "./CaseStudyDialog";
import ProjectCard from "./ProjectCard";
import Globe from "./Globe";
import Loader from "./Loader";
import { useReveal } from "./useReveal";
import ThemeToggle from "./ThemeToggle";
import { useTheme } from "./useTheme";
import Resume from "./Resume";
import { PROJECTS, LINKS, type Project } from "./data";

export default function App() {
  const [theme, toggleTheme] = useTheme();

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
      <ThemeToggle theme={theme} onToggle={toggleTheme} />
      <a className="skip" href="#main">
        Skip to content
      </a>

      <div className="content">
        <header className="hero wrap" id="main">
          <p className="eyebrow">
            pierrea5@wit (edu) <b>~/portfolio</b> &middot; testing ground
          </p>
          <h1>
            Andrew Pierre
            <span className="caret" aria-hidden="true" />
          </h1>
          <p className="lede">
            CS + Data Science at Wentworth, class of{" "}
            <span className="nowrap">&rsquo;27</span>, building local-first AI
            systems that run on your own hardware with your own data.
          </p>
          <p className="lede lede--sub">
            Hello! My name is Andrew. I like owning the whole life cycle of my
            work, and design is the part I enjoy most: how a system is shaped,
            how it is built, and who it is for. I am learning agentic AI and ML
            systems, building persistent memory and inference engines I can rely
            on, and I want to understand the systems and API calls underneath
            rather than stopping at the library that wraps them.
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

          {/* Outside the scroller: inside it the bar would be a flex item
              trailing the last card. It reads the rail through a named
              scroll timeline instead, and hides itself where that is not
              supported rather than sitting as an empty track. */}
          <div className="rail__bar wrap" aria-hidden="true">
            <span />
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
                Built with React, Vite and TypeScript. The globe is a
                hand-rolled wireframe on one canvas and the gecko walks it in
                spherical coordinates, an inverse-kinematics spine whose links
                are angles along great circles, with no 3D library involved.
              </p>
            </footer>
          </div>
        </div>
      </div>
      <CaseStudyDialog project={study} onClose={close} />
    </>
  );
}
