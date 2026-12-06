import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  FALLBACK_TIMELINE_STEPS,
  fetchGitHubTimelineSteps,
  type TimelineStep,
} from "../lib/github";

function ProjectLinks({ step }: { step: TimelineStep }) {
  const hasLive = Boolean(step.url) && step.url !== step.githubUrl;

  if (!step.githubUrl && !hasLive) {
    return <span className="pg-link pg-link--none">Private repo</span>;
  }

  return (
    <>
      {hasLive ? (
        <a
          className="pg-link pg-link--live"
          href={step.url}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="hover"
        >
          Live <span aria-hidden="true">↗</span>
        </a>
      ) : null}
      {step.githubUrl ? (
        <a
          className="pg-link"
          href={step.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="hover"
        >
          Code <span aria-hidden="true">↗</span>
        </a>
      ) : null}
    </>
  );
}

function FlagshipCard({ step, index }: { step: TimelineStep; index: number }) {
  return (
    <article className="pg-card" style={{ "--pg-delay": `${index * 80}ms` } as CSSProperties}>
      <header className="pg-card-head">
        <span className="pg-card-no">{String(index + 1).padStart(2, "0")}</span>
        <div>
          <h3 className="pg-card-title">{step.label}</h3>
          <p className="pg-card-type">{step.tag}</p>
        </div>
      </header>

      {/* The outcome leads. The description is there for whoever wants it. */}
      <p className="pg-card-result">{step.result}</p>
      <p className="pg-card-desc">{step.description}</p>

      <ul className="pg-stack">
        {step.topics.slice(0, 5).map((topic) => (
          <li key={topic} className="pg-chip">
            {topic}
          </li>
        ))}
      </ul>

      <footer className="pg-card-foot">
        <ProjectLinks step={step} />
      </footer>
    </article>
  );
}

function ProjectRow({ step }: { step: TimelineStep }) {
  return (
    <li className="pg-row">
      <div className="pg-row-main">
        <h4 className="pg-row-title">{step.label}</h4>
        <p className="pg-row-type">{step.tag}</p>
        <p className="pg-row-result">{step.result}</p>
      </div>
      <div className="pg-row-links">
        <ProjectLinks step={step} />
      </div>
    </li>
  );
}

export function ProjectGrid() {
  const [steps, setSteps] = useState<TimelineStep[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasEntered, setHasEntered] = useState(false);
  const sectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let isMounted = true;

    void fetchGitHubTimelineSteps()
      .then((next) => {
        if (!isMounted) return;
        setSteps(next.length > 0 ? next : FALLBACK_TIMELINE_STEPS);
        setIsLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setSteps(FALLBACK_TIMELINE_STEPS);
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setHasEntered(true);
      },
      { threshold: 0.1 },
    );
    const node = sectionRef.current;
    if (node) observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const flagships = steps.filter((step) => step.flagship);
  const rest = steps.filter((step) => !step.flagship);

  return (
    <div
      ref={sectionRef}
      className={`pg-root${hasEntered ? " is-visible" : ""}`}
    >
      {isLoading ? (
        <p className="pg-loading">Loading projects…</p>
      ) : (
        <>
          <div className="pg-lead">
            <span className="pg-lead-label">Flagship work</span>
            <a
              className="pg-lead-link"
              href="https://github.com/Whauv"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="hover"
            >
              github.com/Whauv <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="pg-grid">
            {flagships.map((step, i) => (
              <FlagshipCard key={step.id} step={step} index={i} />
            ))}
          </div>

          {rest.length > 0 ? (
            <>
              <div className="pg-lead pg-lead--secondary">
                <span className="pg-lead-label">Also built</span>
              </div>
              <ul className="pg-list">
                {rest.map((step) => (
                  <ProjectRow key={step.id} step={step} />
                ))}
              </ul>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
