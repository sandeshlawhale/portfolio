import { MyData } from "@/constants/data";
import Fadeup from "@/components/ui/fadeup";
import SectionHead from "@/components/home/section-head";
import LabLeetCode from "./lab-leetcode";
import { LabCopy } from "./lab-card";

const PROMPT = "sandesh@portfolio:~$";
const LS = ["fithub", "smartinvoice", "interview-prep", "walllist", "trueno-wheels"];

/** Cards that are on their way: shown now so the Lab has room for them, linked once they ship. */
const SOON = [
  { tag: "Coming soon", title: "Sketchbook", text: "Pages from my sketchbook. The hand behind the code." },
  {
    tag: "Classified",
    title: "Among Us",
    text: "There's an impostor somewhere on this page. Try clicking my portrait a few times.",
  },
  { tag: "Coming soon", title: "Notes", text: "Short write-ups on what I learn building with LLMs." },
];

/** Side projects and the site's hidden bits, as a 12-column bento: two wide-and-narrow rows. */
export default function LabSection() {
  return (
    <section id="lab" aria-labelledby="lab-title" className="px-gutter w-full pb-[clamp(80px,12vw,160px)]">
      <SectionHead id="lab-title" title="Lab" meta="Side quests" />

      <div className="grid gap-3.5 pt-7 md:grid-cols-12">
        <Fadeup className="h-full md:col-span-8">
          <a href={MyData.retro} target="_blank" rel="noopener noreferrer" className="lab-card">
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
              text={
                <>
                  The whole portfolio as a shell. Type <code className="font-mono">help</code>.
                </>
              }
            />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </Fadeup>

        <Fadeup delay={0.06} className="h-full md:col-span-4">
          <LabLeetCode />
        </Fadeup>

        {SOON.map((card, i) => (
          <Fadeup key={card.title} delay={0.12 + i * 0.06} className="h-full md:col-span-4">
            <div className="lab-card">
              <span className="label-mono text-mutedText">{card.tag}</span>
              <LabCopy title={card.title} text={card.text} />
            </div>
          </Fadeup>
        ))}
      </div>
    </section>
  );
}
