// Every project. The /projects page lists them all, grouped by area in the
// order of `areas`, each with its display beside it; within an area they
// follow the résumés. To add one, add an entry here.
//
// A display is one of:
//   media      a screenshot or recording from public/projects/
//   sched      the threads library's scheduler, drawn as a timing trace
//   scan       one square per thing scanned, with the hits marked
//   buoy       the SmartBuoy enclosure's tests, as small line drawings
//   pipeline   the MIPS pipeline forwarding a result instead of stalling
//   countdown  a seven-segment display counting down
//   snake      SnakeSense playing itself on a stand-in for its LCD
//   rooms      several rooms playing the same song in sync
//
// A project with a `feature` is also written up in the Work section on the
// home page, in the same order. The home page features the projects on the
// software résumé.

export const areas = ["Software", "Hardware", "Embedded"] as const;
export type Area = (typeof areas)[number];

export type Display =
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
  | { type: "scan"; total: number; flagged: number[]; caption: string }
  | { type: "sched" | "buoy" | "pipeline" | "countdown" | "snake" | "rooms"; caption: string };

type Feature = {
  summary: string;
  specs: [label: string, value: string][];
};

export type Project = {
  slug: string;
  name: string;
  area: Area;
  // one sentence for /projects
  line: string;
  tech: string;
  links: { label: string; href: string }[];
  display: Display;
  feature?: Feature;
};

export type FeaturedProject = Project & { feature: Feature };

export const projects: Project[] = [
  {
    slug: "barnacle",
    name: "Barnacle",
    area: "Software",
    line: "A movie discovery app that filters what to watch by the streaming services you’re actually subscribed to.",
    tech: "Next.js, TypeScript, Prisma, PostgreSQL",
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
    feature: {
      summary:
        "A movie discovery app that lets you search for movies and filter them by the streaming services you’re actually subscribed to. Each movie page pulls the cast, backdrops and direct streaming links from TMDb in a single server-side request, so you know exactly where to watch something before committing to it.",
      specs: [
        ["Stack", "Next.js, React, TypeScript, Tailwind CSS"],
        ["Data", "TMDb API, Prisma, PostgreSQL"],
        ["Auth", "Auth.js, Google OAuth"],
        ["Status", "Live. Profiles and watchlists in progress"],
      ],
    },
  },
  {
    slug: "os-components",
    name: "User-Space OS Components",
    area: "Software",
    line: "A preemptive threads library, copy-on-write thread-local storage, a FAT-style file system and a shell, all built in user space in C.",
    tech: "C, Linux, POSIX",
    links: [],
    display: {
      type: "sched",
      caption: "Illustration of the scheduler: a SIGALRM every 50 ms switches to the next thread in turn.",
    },
    feature: {
      summary:
        "Core parts of an operating system, built in user space in C: a preemptive threads library that schedules up to 128 threads round-robin on a 50 ms SIGALRM timer, copy-on-write thread-local storage, a FAT-style file system on a 32 MB virtual disk that persists across remounts, and a shell with pipes, I/O redirection and background jobs.",
      specs: [
        ["Language", "C"],
        ["Platform", "Linux, POSIX"],
      ],
    },
  },
  {
    slug: "extension-risk-scanner",
    name: "Extension Risk Scanner",
    area: "Software",
    line: "A Chromium extension that tests CSP bypass and script injection, and a Python CLI that audited 50 installed extensions and flagged 3 as malicious.",
    tech: "Python, JavaScript, Chromium DevTools",
    links: [],
    display: {
      type: "scan",
      total: 50,
      flagged: [6, 22, 39],
      caption: "Benchmarked across 50 extensions in 27 seconds. 3 were confirmed malicious.",
    },
    feature: {
      summary:
        "A proof-of-concept Chromium extension that uses declarativeNetRequest session rules to evaluate CSP bypass vectors and script-injection risk, paired with a cross-platform Python CLI that audits the manifests of installed extensions.",
      specs: [
        ["Extension", "JavaScript, declarativeNetRequest"],
        ["CLI", "Python, cross-platform"],
      ],
    },
  },
  {
    slug: "smartbuoy",
    name: "SmartBuoy",
    area: "Hardware",
    line: "Led the mechanical design for a five-person senior design team’s IoT buoy: a waterproof PETG enclosure that passed drop, load and submersion tests and a live deployment at Woods Hole.",
    tech: "Onshape, FDM 3D Printing, PETG, Power Distribution",
    links: [],
    display: {
      type: "buoy",
      caption:
        "Illustration of the drop, load and submersion tests and the live deployment at Woods Hole, with the enclosure drawn from its CAD model.",
    },
  },
  {
    slug: "mips-processor",
    name: "32-Bit MIPS Processor & Datapath",
    area: "Hardware",
    line: "A synthesizable 32-bit MIPS datapath in Verilog with hardwired control, and a 5-stage pipeline that forwards around RAW hazards instead of stalling.",
    tech: "Verilog, MIPS ISA, RTL Design, Vivado",
    links: [],
    display: {
      type: "pipeline",
      caption:
        "Illustration of forwarding: $t0 goes straight from the pipeline registers to the next two instructions, so neither has to stall.",
    },
  },
  {
    slug: "fpga-countdown-timer",
    name: "FPGA Countdown Timer",
    area: "Hardware",
    line: "A multi-digit countdown timer on a Xilinx Artix-7, with prescaled clocks, a display-multiplexing FSM, Double Dabble BCD conversion and a debounced start/pause button.",
    tech: "Verilog, Vivado, RTL Design, FSM",
    links: [],
    display: {
      type: "countdown",
      caption: "Illustration of the countdown on a seven-segment display",
    },
  },
  {
    slug: "snakesense",
    name: "SnakeSense",
    area: "Embedded",
    line: "A motion-controlled Snake game on a BeagleBone Black, steered by tilting a 3-axis accelerometer read over I²C and drawn at 50 Hz on an LCD cape.",
    tech: "C++, Qt, Linux (i2c-dev), BeagleBone",
    links: [{ label: "Source", href: "https://github.com/Benjamin-Dekan/Snake-Sense" }],
    display: {
      type: "snake",
      caption: "Illustration of the game on the 4.3-inch LCD cape",
    },
  },
  {
    slug: "remote-audio",
    name: "Remote Audio Playback Controller",
    area: "Embedded",
    line: "A Raspberry Pi 4 media server for synchronized multi-room playback across the home network, controlled from a touchscreen that boots straight into a Chromium kiosk.",
    tech: "Raspberry Pi, Logitech Media Server, Navidrome, Squeezelite",
    links: [],
    display: {
      type: "rooms",
      caption: "Illustration of multi-room playback: every room’s player stays at the same point in the song.",
    },
  },
];

export const featured = projects.filter((p): p is FeaturedProject => p.feature !== undefined);
