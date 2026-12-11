import { MyData } from "@/constants/data";
import SectionHead from "@/components/home/section-head";
import LabLeetCode from "./lab-leetcode";
import { LabCopy } from "./lab-card";
import LabEggs from "./lab-eggs";

const PROMPT = "sandesh@portfolio:~$";
const LS = ["fithub", "smartinvoice", "interview-prep", "walllist", "trueno-wheels"];

/** Cards that are on their way: shown now so the Lab has room for them, linked once they ship. */
const SOON = [
  { tag: "Coming soon", title: "Sketchbook", text: "Pages from my sketchbook. The hand behind the code." },
  { tag: "Coming soon", title: "Notes", text: "Short write-ups on what I learn building with LLMs." },
];

/**
 * Side projects and the site's hidden bits, as a 12-column bento: two wide-and-narrow rows.
 * The cards themselves stay still: no fade-in on scroll and no lift on hover. Only a card's title
 * links out, and that title glows in the accent colour on hover.
 */
export default function LabSection() {
  return (
    <section id="lab" aria-labelledby="lab-title" className="px-gutter w-full pb-[clamp(80px,12vw,160px)]">
      <SectionHead id="lab-title" title="Lab" meta="Side quests" />

      <div className="grid gap-3.5 pt-7 md:grid-cols-12">
        <div className="md:col-span-8">
          <div className="lab-card">
            <p className="font-mono text-[13px] leading-[1.8] text-mutedText" aria-hidden>
              <span className="text-signal">{PROMPT}</span> whoami
              <br />
              full-stack developer
              <br />
              <span className="text-signal">{PROMPT}</span> ls ./projects
              <br />
              <span className="whitespace-pre-wrap">{LS.join("  ")}</span>
            </p>
            <LabCopy
              title="Terminal edition ↗"
              href={MyData.retro}
              text={
                <>
                  The whole portfolio as a shell. Type <code className="font-mono">help</code>.
                </>
              }
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <LabLeetCode />
        </div>

        {/* The easter egg tracker sits between the two cards still on their way */}
        {[SOON[0], "eggs" as const, SOON[1]].map((card) =>
          card === "eggs" ? (
            <div key="eggs" className="md:col-span-4">
              <LabEggs />
            </div>
          ) : (
            <div key={card.title} className="md:col-span-4">
              <div className="lab-card">
                <span className="label-mono text-mutedText">{card.tag}</span>
                <LabCopy title={card.title} text={card.text} />
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
}
