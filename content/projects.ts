// The hub. To add a project, add an entry here; the page lists them in order.
// Each project gets one display next to its write-up:
//   media  a screenshot or recording from public/projects/
//   snake  the SnakeSense illustration on a stand-in LCD
//   scan   one square per thing scanned, with the hits marked

export type Project = {
  slug: string;
  name: string;
  summary: string;
  specs: [label: string, value: string][];
  links: { label: string; href: string }[];
  display:
    | {
        type: "media";
        src: string;
        still: string;
        width: number;
        height: number;
        alt: string;
        caption: string;
      }
    | { type: "snake" }
    | { type: "scan"; total: number; flagged: number[]; caption: string };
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
  {
    slug: "snakesense",
    name: "SnakeSense",
    summary:
      "A motion-controlled Snake game on a BeagleBone Black, mapping real-time hand tilt from a 3-axis accelerometer to the snake’s direction. Userspace I²C polling through Linux i2c-dev drives 50 Hz rendering on a 4.3-inch LCD cape through Qt, with a deadband threshold tuned to filter out resting tremors.",
    specs: [
      ["Hardware", "BeagleBone Black, 3-axis accelerometer, LCD cape"],
      ["Software", "C++, Qt, Linux i2c-dev"],
    ],
    links: [{ label: "Source", href: "https://github.com/Benjamin-Dekan/Snake-Sense" }],
    display: { type: "snake" },
  },
  {
    slug: "extension-risk-scanner",
    name: "Extension Risk Scanner",
    summary:
      "A proof-of-concept Chromium extension that uses declarativeNetRequest session rules to evaluate CSP bypass vectors and script-injection risk, paired with a cross-platform Python CLI that audits the manifests of installed extensions.",
    specs: [
      ["Extension", "JavaScript, declarativeNetRequest"],
      ["CLI", "Python, cross-platform"],
    ],
    links: [],
    display: {
      type: "scan",
      total: 50,
      flagged: [6, 22, 39],
      caption: "Benchmarked across 50 extensions in 27 seconds. 3 were confirmed malicious.",
    },
  },
];
