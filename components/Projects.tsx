import Link from "next/link";
import { featured } from "@/content/projects";
import { site } from "@/content/site";
import { ProjectEntry } from "./ProjectEntry";

export function Projects() {
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="wrap">
        <h2 id="work-title" className="section__title">
          Work
        </h2>
        <div className="projects">
          {featured.map((project) => (
            <ProjectEntry key={project.slug} project={project}>
              <p className="project__summary">{project.feature.summary}</p>
              <dl className="specs">
                {project.feature.specs.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </ProjectEntry>
          ))}
        </div>
        <p className="projects__more">
          See <Link href="/projects">all projects</Link>. More of my code is on{" "}
          <a href={site.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          .
        </p>
      </div>
    </section>
  );
}
