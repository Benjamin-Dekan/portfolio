import { site } from "@/content/site";
import { HullDrawing3D } from "./HullDrawing3D";

export function Hero() {
  return (
    <header className="hero" id="top">
      <nav className="top wrap" aria-label="Main">
        <ul className="top__links">
          <li><a href="#work">Work</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </nav>

      <div className="hero__intro wrap">
        <h1 className="display">{site.name}</h1>
        <p className="hero__school">{site.school}</p>
        <p className="hero__lede">{site.intro}</p>
        <ul className="hero__links">
          <li><a href={`mailto:${site.email}`}>Email</a></li>
          <li><a href={site.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
          <li><a href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
        </ul>
      </div>

      <div className="hero__drawing wrap">
        <HullDrawing3D />
      </div>
    </header>
  );
}
