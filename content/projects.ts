// The hub. To add a project, add an entry here; the page lists them in order.
// Each project gets one display next to its write-up:
//   media  a screenshot or recording from public/projects/

export type Project = {
  slug: string;
  name: string;
  summary: string;
  specs: [label: string, value: string][];
  links: { label: string; href: string }[];
  display: {
    type: "media";
    src: string;
    still: string;
    width: number;
    height: number;
    alt: string;
    caption: string;
  };
};

export const projects: Project[] = [
  {
    slug: "barnacle",
    name: "Barnacle",
    summary:
      "A movie discovery app that lets you search for movies and filter them by the streaming services you’re actually subscribed to. You can pull up details like the cast, backdrops and direct streaming links, so you know exactly where to watch something before committing to it.",
    specs: [
      ["Stack", "Next.js, TypeScript, Tailwind CSS"],
      ["Data", "TMDb API, Prisma, PostgreSQL"],
      ["Auth", "Auth.js"],
      ["Status", "Live. Profiles and watchlists in progress"],
    ],
    links: [
      { label: "Open Barnacle", href: "https://barnacle-one.vercel.app" },
      { label: "Source", href: "https://github.com/Benjamin-Dekan/Barnacle" },
    ],
    display: {
      type: "media",
      src: "/projects/barnacle-discover.webp",
      still: "/projects/barnacle-discover-still.webp",
      width: 700,
      height: 448,
      alt: "Scrolling through Barnacle's Discover page, a grid of movie posters.",
      caption: "Discover page",
    },
  },
];
