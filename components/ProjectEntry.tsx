import type { ReactNode } from "react";
import type { Display as DisplayData, Project } from "@/content/projects";
import { BuoyTests } from "./BuoyTests";
import { Countdown } from "./Countdown";
import { Pipeline } from "./Pipeline";
import { RoomSync } from "./RoomSync";
import { ScanGrid } from "./ScanGrid";
import { SchedTrace } from "./SchedTrace";
import { SnakeDemo } from "./SnakeDemo";

// One project, laid out the same way on the home page and on /projects: its
// name, what the page has to say about it (the children), its links, and its
// display beside them.

function Display({ display }: { display: DisplayData }) {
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
    case "scan":
      return <ScanGrid total={display.total} flagged={display.flagged} caption={display.caption} />;
    case "sched":
      return <SchedTrace caption={display.caption} />;
    case "buoy":
      return <BuoyTests caption={display.caption} />;
    case "pipeline":
      return <Pipeline caption={display.caption} />;
    case "countdown":
      return <Countdown caption={display.caption} />;
    case "snake":
      return <SnakeDemo caption={display.caption} />;
    case "rooms":
      return <RoomSync caption={display.caption} />;
  }
}

// the project's outside links (the live app, its source), each opening in a new tab
function Links({ links }: { links: Project["links"] }) {
  if (links.length === 0) return null;

  return (
    <ul className="project__links">
      {links.map((link) => (
        <li key={link.href}>
          <a href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label}
            <span aria-hidden="true"> ↗</span>
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function ProjectEntry({ project, children }: { project: Project; children: ReactNode }) {
  return (
    <article className="project" aria-labelledby={`${project.slug}-title`}>
      <div className="project__text">
        <h3 id={`${project.slug}-title`}>{project.name}</h3>
        {children}
        <Links links={project.links} />
      </div>
      <div className="project__display">
        <Display display={project.display} />
      </div>
    </article>
  );
}
