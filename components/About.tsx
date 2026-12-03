import { about, facts } from "@/content/site";

export function About() {
  const [lead, ...rest] = about;

  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="wrap">
        <h2 id="about-title" className="section__title">
          About
        </h2>
        <div className="about">
          <p className="about__lead">{lead}</p>
          <div className="about__body">
            {rest.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
            <dl className="specs about__facts">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
