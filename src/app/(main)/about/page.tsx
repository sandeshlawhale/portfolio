import Link from "next/link";
import PageReady from "@/components/home/page-ready";
import PageHead from "@/components/page/page-head";
import NextStop from "@/components/page/next-stop";
import Fadeup from "@/components/ui/fadeup";
import Footer from "@/components/footer/footer";
import AboutSide from "@/components/about/about-side";
import Chapter, { Prose } from "@/components/about/chapter";

// Self-explanatory rows: no dates or labels to keep up to date. Give a row an href once it has
// its own case study page and its title becomes a link.
const MILESTONES: { what: string; why: string; href?: string }[] = [
  {
    what: "TruScholar",
    why: "My first internship as a full-stack dev, and the first time my code went to production.",
  },
  {
    what: "Sometimes freelancing",
    href: "/projects/fithub-gym",
    why: "A website and admin panel for a local gym (members, plans, payments, PDF receipts), and an online store for a salon. The salon owner even left me a review.",
  },
  {
    what: "The 9-to-5",
    why: "Keeping Linux servers up and running.",
  },
];

/** What I'm building right now. Swap this when the project changes; the chapter reads the same. */
const NOW = {
  name: "Kliprix",
  href: "https://kliprix.vercel.app",
  cta: "Try it",
  what: "It takes a long video or stream and hands back vertical shorts, with captions, a title and the text to post them with. It runs on your own computer with whatever AI you already use (Gemini, Claude, OpenAI or a local model). Free, open source, no account, no watermark.",
};

const WORKING_WITH = ["Claude", "LangChain", "Python", "n8n"];

/** The words that carry an off-screen line, picked out in ink against the muted rest */
function Hi({ children }: { children: React.ReactNode }) {
  return <em className="not-italic text-ink">{children}</em>;
}

const OFF_SCREEN: { k: string; name: string; line: React.ReactNode }[] = [
  {
    k: "A",
    name: "Anime",
    line: (
      <>
        <Hi>Code Geass</Hi> and <Hi>Steins;Gate</Hi>. I started a blog about this stuff, so technically it&apos;s how I
        got here.
      </>
    ),
  },
  {
    k: "G",
    name: "Games",
    line: (
      <>
        <Hi>Hollow Knight</Hi>. I keep going back. Every run is &quot;the last one&quot;.
      </>
    ),
  },
  {
    k: "S",
    name: "Sketching",
    line: (
      <>
        Most screens start as a <Hi>messy drawing on paper</Hi>.
      </>
    ),
  },
  {
    k: "W",
    name: "The gym",
    line: (
      <>
        The one place where I <Hi>don&apos;t have to fix anything</Hi>.
      </>
    ),
  },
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
          meta="Writing code since 2021"
          intro="I write code, mostly at night. This is the long version, starting with an anime blog and ending somewhere around my next launch."
        />

        <div className="px-gutter grid w-full gap-x-[clamp(40px,6vw,120px)] gap-y-[clamp(48px,7vw,96px)] pt-[clamp(56px,8vw,120px)] md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <AboutSide />

          <div>
            <Chapter
              id="about-started"
              lead="I had an anime blog"
              accent="and way too many questions about it."
            >
              <Prose>
                <p>
                  Back in 2021 I ran{" "}
                  <a href="https://world4otakus.blogspot.com/" target="_blank" rel="noopener noreferrer">
                    World4Otakus
                  </a>
                  , a little anime blog on Blogger. Somewhere between posts I got more curious about how the site
                  worked than about what I was writing on it. That question took over.
                </p>
                <p>
                  First HTML, CSS and JavaScript, then React, Node.js and MongoDB, until I could build the whole thing
                  myself: the page, the server behind it and the database behind that.
                </p>
              </Prose>
            </Chapter>

            <Chapter
              id="about-products"
              lead="Building for actual people"
              accent="is a different sport."
            >
              <Prose>
                <p>
                  A client doesn&apos;t care which framework you picked. They care that the receipt downloads and the
                  page loads on their phone. Here&apos;s where I learned that.
                </p>
              </Prose>
              <Fadeup delay={0.15} duration={0.9}>
                <ol className="mt-9 border-t border-line">
                  {MILESTONES.map((m) => (
                    <li key={m.what} className="grid gap-y-1 border-b border-line py-[18px]">
                      <h3
                        className="font-display text-[clamp(20px,1.8vw,26px)] font-medium leading-[1.2] tracking-[-0.015em]"
                        style={{ fontVariationSettings: '"wdth" 92' }}
                      >
                        {m.href ? (
                          <Link href={m.href} className="underline decoration-line underline-offset-4 hover:decoration-signal">
                            {m.what}
                          </Link>
                        ) : (
                          m.what
                        )}
                      </h3>
                      <span className="max-w-[60ch] text-[15.5px] text-mutedText">{m.why}</span>
                    </li>
                  ))}
                </ol>
              </Fadeup>
            </Chapter>

            <Chapter
              id="about-ai"
              lead="Currently I'm building"
              accent={`${NOW.name}.`}
            >
              <Prose>
                <p>
                  {NOW.what}{" "}
                  <a href={NOW.href} target="_blank" rel="noopener noreferrer">
                    {NOW.cta} ↗
                  </a>
                </p>
                <p>
                  Before that I built <Link href="/projects/smartinvoiceai">SmartInvoiceAI</Link>, which reads an
                  invoice and pulls out the numbers so nobody has to type them again, and an{" "}
                  <Link href="/projects/ai-interview-tool">AI interview tool</Link> that grills you on a topic
                  and asks follow-ups based on your answers.
                </p>
              </Prose>
              <Fadeup delay={0.15} duration={0.9}>
                <ul aria-label="What I'm working with" className="mt-7 flex flex-wrap gap-2">
                  {WORKING_WITH.map((t) => (
                    // Flat tags, not outlined pills: the outlined ones on this site are buttons
                    <li key={t} className="inline-flex min-h-9 items-center rounded-full bg-surface px-4 text-[15px]">
                      {t}
                    </li>
                  ))}
                </ul>
              </Fadeup>
            </Chapter>

            <Chapter
              id="about-beyond-code"
              lead="Off screen, it's mostly"
              accent="bugs and time travel."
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
                        className="font-display mt-3 text-[clamp(20px,1.8vw,25px)] font-medium leading-[1.2] tracking-[-0.015em] text-balance text-mutedText"
                        style={{ fontVariationSettings: '"wdth" 92' }}
                      >
                        {o.line}
                      </p>
                    </div>
                  ))}
                </div>
              </Fadeup>
            </Chapter>

            <Chapter
              id="about-looking-ahead"
              lead="Next up:"
              accent="launching something of my own."
            >
              <Prose>
                <p>
                  I want to put out a product people actually use. Maybe that&apos;s Kliprix, maybe Kliprix is what
                  teaches me how to build it. Still figuring that part out, and I&apos;m okay with that.
                </p>
                <p>
                  I&apos;m also looking for places where I can pitch in and do my best work. If you&apos;re building
                  something and could use an extra pair of hands, or you just want to argue about the Steins;Gate
                  ending, my inbox is open.
                </p>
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
