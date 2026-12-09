import { SearchItem } from "@/types";

export const searchIndex: SearchItem[] = [
  // 🔹 Home Page
  {
    title: "Intro - Sandesh Lawhale",
    content:
      "Home page, hero section - introducing Sandesh &  Links to my work.",
    href: "/",
  },
  {
    title: "Projects Preview",
    content: "Some selected projects and works like Chat App, Voting App...",
    href: "/#home-project",
  },
  {
    title: "Stack Preview",
    content: "React, Node.js, Firebase, MongoDB and more.",
    href: "/#home-stack",
  },
  {
    title: "About Me (Short)",
    content: "Short summary about me on the home page.",
    href: "/#home-about",
  },
  {
    title: "Contact (Home)",
    content: "Contact button at the bottom of the homepage.",
    href: "/#home-contact",
  },

  // 🔹 Projects (published case studies; addresses come from the project names)
  {
    title: "FitHub Gym",
    content: "A website and admin panel for a gym: plans and timings for visitors, members, renewals and revenue for the owner.",
    href: "/projects/fithub-gym",
  },
  {
    title: "SmartInvoiceAI",
    content: "AI invoice management: creates invoices, pulls the numbers out with OCR and tracks payments.",
    href: "/projects/smartinvoiceai",
  },
  {
    title: "AI Interview Tool",
    content: "Interview practice with an AI interviewer, built with Next.js, LangChain and Google Gemini.",
    href: "/projects/ai-interview-tool",
  },
  {
    title: "WallList",
    content: "A React Native app that turns your phone's wallpaper into a live to-do list.",
    href: "/projects/walllist",
  },
  {
    title: "Trueno Wheels",
    content: "A MERN e-commerce site for Hot Wheels collectors.",
    href: "/projects/trueno-wheels",
  },
  {
    title: "Portfolio Website",
    content: "Personal website built using React and Tailwind.",
    href: "/",
  },

  // 🔹 Stack Page
  {
    title: "Frontend Stack",
    content: "React, Tailwind CSS, HTML5, CSS3, JS",
    href: "/skills",
  },
  {
    title: "Backend Stack",
    content: "Node.js, Express.js, REST APIs",
    href: "/skills",
  },
  {
    title: "Database Stack",
    content: "MongoDB, Firebase Firestore",
    href: "/skills",
  },
  {
    title: "versioning and other",
    content: "Git, GitHub, Postman, Figma",
    href: "/skills",
  },
  {
    title: "work setup",
    content: "My current work setup and tools.",
    href: "/skills#setup",
  },

  // 🔹 About Page
  {
    title: "About Me",
    content: "My full journey and experiences as a developer.",
    href: "/about",
  },
  {
    title: "Where it started",
    content: "2021: World4Otakus, my anime blog on Blogger, and wondering how the site itself worked.",
    href: "/about#about-started",
  },
  {
    title: "Building for real people",
    content: "The TruScholar internship, freelancing for a gym and a salon, and the 9-to-5.",
    href: "/about#about-products",
  },
  {
    title: "After hours",
    content: "What I'm building right now (Kliprix, a free app that turns long videos into shorts), plus SmartInvoiceAI and an AI interview tool.",
    href: "/about#about-ai",
  },
  {
    title: "Beyond code",
    content: "Anime, Hollow Knight, sketching and the gym.",
    href: "/about#about-beyond-code",
  },
  {
    title: "Looking ahead",
    content: "Launching a product of my own, and finding places where I can pitch in.",
    href: "/about#about-looking-ahead",
  },

  // 🔹 Contact Page
  {
    title: "Contact Details",
    content: "Form, email, phone and social links.",
    href: "/contact",
  },
];
