import { projects, type Project } from "@/content/projects";
import { site } from "@/content/site";
import { ScanGrid } from "./ScanGrid";
import { SchedTrace } from "./SchedTrace";
import { SnakeDemo } from "./SnakeDemo";

function Display({ display }: { display: Project["display"] }) {
  switch (display.type) {
    case "media":
      return (
        <figure className="media">
          <div className="media__frame">
            <picture>
              {display.still ? (
                <source media="(prefers-reduced-motion: reduce)" srcSet={display.still} />
              ) : null}
              <img
                src={display.src}
                width={display.width}
                height={display.height}
                alt={display.alt}
                loading="lazy"
                decoding="async"
              />
            </picture>
          </div>
          <figcaption>{display.caption}</figcaption>
        </figure>
      );
    case "sched":
      return <SchedTrace caption={display.caption} />;
    case "scan":
      return <ScanGrid total={display.total} flagged={display.flagged} caption={display.caption} />;
    case "snake":
      return <SnakeDemo />;
  }
}

function ProjectEntry({ project }: { project: Project }) {
  return (
    <article className="project" aria-labelledby={`${project.slug}-title`}>
      <div className="project__text">
        <h3 id={`${project.slug}-title`}>{project.name}</h3>
        <p className="project__summary">{project.summary}</p>
        <dl className="specs">
          {project.specs.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {project.links.length > 0 ? (
          <ul className="project__links">
            {project.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                  <span aria-hidden="true"> ↗</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="project__display">
        <Display display={project.display} />
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="wrap">
        <h2 id="work-title" className="section__title">
          Work
        </h2>
        <div className="projects">
          {projects.map((project) => (
            <ProjectEntry key={project.slug} project={project} />
          ))}
        </div>
        <p className="projects__more">
          More of my code is on{" "}
          <a href={site.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          .
        </p>
      </div>
    </section>
  );
}
