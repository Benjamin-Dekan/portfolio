import { contact, site } from "@/content/site";

export function Contact() {
  // Let a narrow screen wrap the address at the @ rather than mid-word.
  const [user, domain] = site.email.split("@");

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="wrap">
        <h2 id="contact-title" className="section__title">
          {contact.heading}
        </h2>
        <p className="contact__body">{contact.body}</p>
        <a className="contact__email" href={`mailto:${site.email}`}>
          {user}
          <wbr />@{domain}
        </a>
        <ul className="contact__links">
          <li>
            <a href={site.github} target="_blank" rel="noopener noreferrer">
              GitHub<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
