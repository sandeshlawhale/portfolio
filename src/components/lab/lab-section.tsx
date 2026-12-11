import { MyData } from "@/constants/data";
import SectionHead from "@/components/home/section-head";
import LabLeetCode from "./lab-leetcode";
import { LabCopy } from "./lab-card";
import LabEggs from "./lab-eggs";
import LabNotes from "./lab-notes";

const PROMPT = "sandesh@portfolio:~$";
const LS = ["fithub", "smartinvoice", "interview-prep", "walllist", "trueno-wheels"];

/** A card that is on its way: shown now so the Lab has room for it, linked once it ships. */
const SOON = { tag: "Coming soon", title: "Sketchbook", text: "Pages from my sketchbook. The hand behind the code." };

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

        <div className="md:col-span-4">
          <div className="lab-card">
            <span className="label-mono text-mutedText">{SOON.tag}</span>
            <LabCopy title={SOON.title} text={SOON.text} />
          </div>
        </div>

        <div className="md:col-span-4">
          <LabEggs />
        </div>

        <div className="md:col-span-4">
          <LabNotes />
        </div>
      </div>
    </section>
  );
}
