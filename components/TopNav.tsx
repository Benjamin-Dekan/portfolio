import Link from "next/link";
import { site } from "@/content/site";

// The same links on every page. On the home page Work, About and Contact jump
// to its sections; anywhere else they lead back to them, and the name in the
// top left leads home. The home page leaves the name out, since it opens with
// it in large type.
export function TopNav({ page }: { page: "home" | "projects" }) {
  const home = page === "home";
  const section = (id: string, label: string) =>
    home ? <a href={`#${id}`}>{label}</a> : <Link href={`/#${id}`}>{label}</Link>;

  return (
    <nav className="top wrap" aria-label="Main">
      {home ? null : (
        <Link href="/" className="top__home">
          {site.name}
        </Link>
      )}
      <ul className="top__links">
        <li>{section("work", "Work")}</li>
        <li>
          <Link href="/projects" aria-current={page === "projects" ? "page" : undefined}>
            Projects
          </Link>
        </li>
        <li>{section("about", "About")}</li>
        <li>{section("contact", "Contact")}</li>
      </ul>
    </nav>
  );
}
