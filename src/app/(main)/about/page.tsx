import Link from "next/link";
import PageReady from "@/components/home/page-ready";
import PageHead from "@/components/page/page-head";
import NextStop from "@/components/page/next-stop";
import Fadeup from "@/components/ui/fadeup";
import Footer from "@/components/footer/footer";
import AboutSide from "@/components/about/about-side";
import Chapter, { Prose } from "@/components/about/chapter";

const MILESTONES = [
  {
    when: "Side project",
    what: "Trueno Wheels",
    why: "A full-stack e-commerce app born from a love of Initial D and Japanese car culture. Built for fun, it became the centrepiece of my first internship interview.",
  },
  {
    when: "Feb – Nov 25",
    what: "TruScholar",
    why: "Full-stack developer intern, working on production software and real business applications.",
  },
  {
    when: "Freelance",
    what: "Gym management system",
    why: "A complete gym management system for a local fitness centre, built end to end.",
  },
];

const EXPLORING = ["LLMs", "LangChain", "AI agents", "Workflow automation", "n8n"];

const OFF_SCREEN = [
  { k: "A", name: "Anime", line: "Storytelling, interaction and visual design." },
  { k: "G", name: "Games", line: "How I think about user experience and feedback." },
  { k: "S", name: "Sketching", line: "Ideas get organised on paper before they become interfaces." },
  { k: "W", name: "The gym", line: "Consistent progress always beats overnight success." },
];

/**
 * About: the long version. The portrait and chapter list stay in view on the left while five
 * chapters scroll on the right; it ends with a big link to Contact.
 */
export default function AboutPage() {
  return (
    <>
      <PageReady />
      <div className="w-full">
        <PageHead
          title="Hey, I'm Sandesh"
          accent="Sandesh"
          kicker="About"
          meta="Writing code since 2019"
          intro="Full-stack developer, now leaning into AI. How I got here, what I've built, and what I do away from the keyboard."
        />

        <div className="px-gutter grid w-full gap-x-[clamp(40px,6vw,120px)] gap-y-[clamp(48px,7vw,96px)] pt-[clamp(56px,8vw,120px)] min-[900px]:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <AboutSide />

          <div>
            <Chapter
              id="about-started"
              lead="A simple curiosity about how websites worked"
              accent="turned into late-night coding sessions."
            >
              <Prose>
                <p>
                  My journey began in 2019 with HTML, CSS and JavaScript, and an obsession with building things from
                  scratch. Every project taught me something new: not just about programming, but about
                  problem-solving, design, and how technology can make everyday tasks easier.
                </p>
                <p>
                  Over the years I moved into React, Node.js, MongoDB and modern full-stack development, and learned how
                  the frontend, backend, databases and APIs fit together into products people can actually use.
                </p>
              </Prose>
            </Chapter>

            <Chapter
              id="about-products"
              lead="Building for real users"
              accent="taught me what tutorials never could."
            >
              <Prose>
                <p>
                  Understanding what a client actually needs, balancing technical decisions with usability, and
                  shipping software that keeps working after launch day.
                </p>
              </Prose>
              <Fadeup delay={0.15} duration={0.9}>
                <ol className="mt-9 border-t border-line">
                  {MILESTONES.map((m) => (
                    <li
                      key={m.what}
                      className="grid gap-x-4 gap-y-1 border-b border-line py-[18px] min-[560px]:grid-cols-[92px_1fr]"
                    >
                      <span className="label-mono pt-1 text-mutedText">{m.when}</span>
                      <span
                        className="font-display text-[clamp(20px,1.8vw,26px)] font-medium leading-[1.2] tracking-[-0.015em]"
                        style={{ fontVariationSettings: '"wdth" 92' }}
                      >
                        {m.what}
                      </span>
                      <span className="text-[15.5px] text-mutedText min-[560px]:col-start-2">{m.why}</span>
                    </li>
                  ))}
                </ol>
              </Fadeup>
            </Chapter>

            <Chapter
              id="about-ai"
              lead="Not AI for the sake of AI."
              accent="Software that genuinely helps people."
            >
              <Prose>
                <p>
                  I still love building full-stack apps, but intelligent automation is where my curiosity lives now.
                  Projects like <Link href="/projects/smart-invoice-ai">SmartInvoiceAI</Link> showed me how AI, OCR and
                  ordinary web technology can work together to automate a real business process.
                </p>
                <p>
                  Today I&apos;m learning to build AI-powered applications that join modern web development with
                  intelligent systems. It feels like the next step for me as an engineer.
                </p>
              </Prose>
              <Fadeup delay={0.15} duration={0.9}>
                <ul aria-label="What I'm exploring" className="mt-7 flex flex-wrap gap-2">
                  {EXPLORING.map((t) => (
                    <li
                      key={t}
                      className="inline-flex min-h-10 items-center rounded-full border border-[var(--line-2)] px-4 text-[15px]"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </Fadeup>
            </Chapter>

            <Chapter
              id="about-beyond-code"
              lead="I like understanding how things work,"
              accent="on screen and off it."
            >
              <Fadeup delay={0.1} duration={0.9}>
                <div className="mt-9 grid border-t border-line sm:grid-cols-2">
                  {OFF_SCREEN.map((o) => (
                    <div
                      key={o.name}
                      className="border-b border-line py-[22px] sm:odd:border-r sm:odd:pr-6 sm:even:pl-6"
                    >
                      <span className="label-mono flex items-center gap-2.5 text-mutedText">
                        <span aria-hidden className="text-signal">
                          {o.k}
                        </span>
                        {o.name}
                      </span>
                      <p
                        className="font-display mt-3 text-[clamp(20px,1.8vw,25px)] font-medium leading-[1.2] tracking-[-0.015em] text-balance"
                        style={{ fontVariationSettings: '"wdth" 92' }}
                      >
                        {o.line}
                      </p>
                    </div>
                  ))}
                </div>
              </Fadeup>
              <Prose delay={0.15}>
                <p>All of it shapes how I build: products that work, and that people enjoy using.</p>
              </Prose>
            </Chapter>

            <Chapter
              id="about-looking-ahead"
              lead="Building the next generation of"
              accent="AI-powered software."
            >
              <Prose>
                <p>
                  Full-stack web apps, AI agents, workflow automation, developer tools: I want to keep making products
                  that solve meaningful problems, and keep growing as an engineer.
                </p>
                <p>I&apos;m always open to interesting ideas, talented people, and projects that push me to get better.</p>
              </Prose>
            </Chapter>
          </div>
        </div>

        <div className="px-gutter w-full">
          <NextStop
            href="/contact"
            label="Contact"
            title="Let's talk"
            note="Got an idea, a role, or just want to say hi? I read every message myself."
          />
          <Footer className="mt-[clamp(96px,12vw,160px)]" />
        </div>
      </div>
    </>
  );
}
