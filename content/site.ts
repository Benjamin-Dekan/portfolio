// Everything personal lives here, so the components never need editing
// just to change a line of copy or a link.

export const site = {
  name: "Benjamin Dekan",
  // Used for absolute URLs in link previews. Change it if the site moves.
  url: "https://benjamin-dekan-portfolio.vercel.app",
  // Shown right under the name: the one place the degree is mentioned.
  school: "Computer Engineering, Boston University",
  intro: "Full‑stack developer building web apps, with a focus on ocean‑themed projects.",
  description:
    "Full-stack developer building web apps, with a focus on ocean-themed projects. Barnacle, User-Space OS Components and more.",
  email: "benjamindekan360@gmail.com",
  github: "https://github.com/Benjamin-Dekan",
  linkedin: "https://www.linkedin.com/in/benjamin-dekan",
};

// Benjamin's own words. The first line is shown large as the lead.
export const about = [
  "I’m fascinated by software at every layer, from the apps people use down to the code that talks to the hardware.",
  "I like having my hands in a little bit of everything, whether that’s building full-stack web apps with Next.js and TypeScript, automating lab robots with Python, or writing low-level C and C++ for operating systems and embedded devices.",
  "When I’m not in an IDE, you can usually find me exploring browser security internals, tinkering with FPGA designs, or just spending time by the ocean.",
];

// Kept in line with the skills on the résumé.
export const facts: [label: string, value: string][] = [
  ["Languages", "C++, C, TypeScript, JavaScript, Python, SQL"],
  ["Web & data", "Next.js, React, Node.js, PostgreSQL, Prisma, Tailwind CSS"],
  ["Tools", "Git, Docker, Linux, Vercel"],
];

export const contact = {
  heading: "Get in touch",
  body: "I am actively seeking full-time opportunities where I can contribute and grow my skills.",
};
