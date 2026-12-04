// The hub. To add a project, add an entry here; the page lists them in order.
// Each project gets one display next to its write-up:
//   media  a screenshot or recording from public/projects/
//   sched  the threads library's scheduler, drawn as a timing trace
//   scan   one square per thing scanned, with the hits marked
//   snake  the SnakeSense illustration on a stand-in LCD
// The order follows the résumé: software first, SnakeSense last.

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
        // only for a recording: a still frame shown to people who prefer reduced motion
        still?: string;
        width: number;
        height: number;
        alt: string;
        caption: string;
      }
    | { type: "sched"; caption: string }
    | { type: "scan"; total: number; flagged: number[]; caption: string }
    | { type: "snake" };
};

export const projects: Project[] = [
  {
    slug: "barnacle",
    name: "Barnacle",
    summary:
      "A movie discovery app that lets you search for movies and filter them by the streaming services you’re actually subscribed to. Each movie page pulls the cast, backdrops and direct streaming links from TMDb in a single server-side request, so you know exactly where to watch something before committing to it.",
    specs: [
      ["Stack", "Next.js, React, TypeScript, Tailwind CSS"],
      ["Data", "TMDb API, Prisma, PostgreSQL"],
      ["Auth", "Auth.js, Google OAuth"],
      ["Status", "Live. Profiles and watchlists in progress"],
    ],
    links: [
      { label: "Open Barnacle", href: "https://barnacle-one.vercel.app" },
      { label: "Source", href: "https://github.com/Benjamin-Dekan/Barnacle" },
    ],
    display: {
      type: "media",
      src: "/projects/barnacle.webp",
      width: 1440,
      height: 923,
      alt: "Barnacle's Discover page: a grid of movie posters, with a sidebar for browsing by streaming provider.",
      caption: "Discover page",
    },
  },
  {
    slug: "os-components",
    name: "User-Space OS Components",
    summary:
      "Core parts of an operating system, built in user space in C: a preemptive threads library that schedules up to 128 threads round-robin on a 50 ms SIGALRM timer, copy-on-write thread-local storage, a FAT-style file system on a 32 MB virtual disk that persists across remounts, and a shell with pipes, I/O redirection and background jobs.",
    specs: [
      ["Language", "C"],
      ["Platform", "Linux, POSIX"],
    ],
    links: [],
    display: {
      type: "sched",
      caption: "Illustration of the scheduler: a SIGALRM every 50 ms switches to the next thread in turn.",
    },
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
  {
    slug: "snakesense",
    name: "SnakeSense",
    summary:
      "A motion-controlled Snake game on a BeagleBone Black, mapping real-time hand tilt from a 3-axis accelerometer to the snake’s direction. Userspace I²C polling through Linux i2c-dev drives 50 Hz rendering on a 4.3-inch LCD cape through Qt, with a deadband threshold tuned to filter out resting tremors.",
    specs: [
      ["Software", "C++, Qt, Linux i2c-dev"],
      ["Hardware", "BeagleBone Black, 3-axis accelerometer, LCD cape"],
    ],
    links: [{ label: "Source", href: "https://github.com/Benjamin-Dekan/Snake-Sense" }],
    display: { type: "snake" },
  },
];
