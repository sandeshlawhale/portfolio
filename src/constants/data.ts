const MyData = {
  name: "Sandesh Lawhale",
  sidename: "Unknown Legend ",
  retro: "https://sandeshlawhaleterminal.vercel.app",
  post: "A Full-Stack Web Developer.",
  email: "sandeshlawhale@gmail.com",
  state: "MH",
  country: "India",
  cords: "21.1466° N, 79.0889° E",
  socials: [
    {
      title: "X",
      href: "https://x.com/lawhale_sandesh",
      icon: "../assets/svg/x.svg",
    },
    {
      title: "LinkedIn",
      href: "https://linkedin.com/in/lawhalesandesh",
      icon: "../assets/svg/linkedin2.svg",
    },
    {
      title: "Github",
      href: "https://github.com/sandeshlawhale",
      icon: "../assets/svg/github.svg",
    },
    {
      title: "Instagram",
      href: "https://www.instagram.com/_exotic.sandesh",
      icon: "../assets/svg/instagram.svg",
    },
    // { title: "youtube", href: "/", icon: "../assets/svg/youtube.svg" },
  ],
  about: [
    {
      desc: "I'm Sandesh Lawhale, a detail-oriented Full-Stack Developer with expertise in the MERN stack, based in India.",
    },
    {
      desc: "With great experience, specializes in building user-friendly, scalable applications that deliver seamless performance.",
    },
    {
      desc: "Whether collaborating with teams or leading development efforts, my dedication to excellence and strong analytical skills ensure impactful and efficient solutions.",
    },
  ],
};

// Primary navigation. `key` is the number-key shortcut (press 1–4 anywhere outside a text field).
const NavLinks = [
  { id: 1, key: "1", title: "Home", href: "/" },
  { id: 2, key: "2", title: "Projects", href: "/projects" },
  { id: 3, key: "3", title: "About", href: "/about" },
  { id: 4, key: "4", title: "Contact", href: "/contact" },
];

type MainLink = { id: string; title: string; page?: string; key: string };

/** Home, the top of the home page. Alt+1 goes there. */
const HomeLink: MainLink = { id: "top", title: "Home", key: "1" };

/**
 * The site's main links, in home page order. Alt+2–6 open them (Alt+1 is Home). A link with a
 * `page` goes to that page; one without (Experience, Lab) scrolls to its section of the home page.
 */
const SectionLinks: MainLink[] = [
  { id: "work", title: "Work", page: "/projects" },
  { id: "experience", title: "Experience" },
  { id: "about", title: "About", page: "/about" },
  { id: "lab", title: "Lab" },
  { id: "contact", title: "Contact", page: "/contact" },
].map((l, i) => ({ ...l, key: String(i + 2) }));

const TechStack = {
  frontend: [
    {
      title: "React.js",
      logo: "../assets/svg/react.svg",
    },
    {
      title: "Next.js",
      logo: "../assets/svg/nextjs.svg",
    },
    {
      title: "Typescript",
      logo: "../assets/svg/typescript.svg",
    },
    {
      title: "Tailwind",
      logo: "../assets/svg/tailwind.svg",
    },
    {
      title: "Git",
      logo: "../assets/svg/github-fill.svg",
    },
  ],
  backend: [
    {
      title: "Node.js",
      logo: "../assets/svg/nodejs.svg",
    },
    {
      title: "Express.js",
      logo: "../assets/svg/express.svg",
    },
    {
      title: "MongoDb",
      logo: "../assets/svg/mongodb.svg",
    },
    {
      title: "Firebase",
      logo: "../assets/svg/firebase.svg",
    },
  ],
};

const Experience = [
  {
    id: "exp-1",
    company: {
      name: "TruScholar",
      logo: "/assets/company/truscholar.png",
      website: "https://truscholar.com"
    },
    role: "Full Stack Dev Intern",
    status: "Completed",
    location: {
      type: "On-site",
      city: "Amravati, MH."
    },
    duration: {
      start: "Feb 25",
      end: "Nov 25"
    },
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Razorpay",
      "DigiLocker API",
      "LangChain",
    ],
    responsibilities: [
      "Built frontend interfaces and REST APIs for a municipal certificate issuance, reissuance, and verification system, reducing manual processing overhead.",
      "Developed responsive dashboards and reusable UI components for a Supply Chain Management System to ensure transparent product tracking.",
      "Integrated DigiLocker after legacy verification deprecation, restoring seamless digital certificate access.",
      "Improved a wallet mobile application by fixing UI issues and integrating Razorpay for subscription-based payments."
    ]
  }
];


export { MyData, NavLinks, HomeLink, SectionLinks, TechStack, Experience };
