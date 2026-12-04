import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { ProjectEntry } from "@/components/ProjectEntry";
import { TopNav } from "@/components/TopNav";
import { areas, projects } from "@/content/projects";
import { site } from "@/content/site";

// Every project on one page, grouped by area and laid out like the Work section
// on the home page. Each area has an id (#software, #hardware, #embedded) so a
// résumé can link straight to it.

const description = `All of ${site.name}’s projects: software, hardware and embedded.`;

export const metadata: Metadata = {
  title: "All projects",
  description,
  openGraph: {
    title: `All projects · ${site.name}`,
    description,
    url: "/projects",
    siteName: site.name,
    type: "website",
  },
};

export default function ProjectsPage() {
  return (
    <>
      <a className="skip-link" href="#all">
        Skip to projects
      </a>
      <header id="top">
        <TopNav page="projects" />
      </header>
      <main id="all" className="page wrap">
        <h1 className="section__title">All projects</h1>
        {areas.map((area) => {
          const id = area.toLowerCase();
          return (
            <section key={area} id={id} className="area" aria-labelledby={`${id}-title`}>
              <h2 id={`${id}-title`} className="area__title">
                {area}
              </h2>
              <div className="projects">
                {projects
                  .filter((project) => project.area === area)
                  .map((project) => (
                    <ProjectEntry key={project.slug} project={project}>
                      <p className="project__summary">{project.line}</p>
                      <p className="project__tech">{project.tech}</p>
                    </ProjectEntry>
                  ))}
              </div>
            </section>
          );
        })}
      </main>
      <Footer />
    </>
  );
}
