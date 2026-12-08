import PageReady from "@/components/home/page-ready";
import PageHead from "@/components/page/page-head";
import LocalTime from "@/components/home/local-time";
import Fadeup from "@/components/ui/fadeup";
import Footer from "@/components/footer/footer";
import { MyData } from "@/constants/data";
import EmailPill from "@/components/contact/email-pill";
import ShiftStatus from "@/components/contact/shift-status";
import ContactForm from "@/components/contact/contact-form";

/**
 * Contact: the quick ways on the left (copy the email, and what Sandesh is doing right now),
 * the message form on the right. On phones they stack in that order.
 */
export default function ContactPage() {
  return (
    <>
      <PageReady />
      <div className="w-full">
        <PageHead
          title="Let's talk"
          accent="talk"
          kicker="Contact"
          meta={<LocalTime label="Local time" />}
          intro="A project, a role, or a bug you can't shake. Write it down here and I'll write back. I read every message myself."
        />

        <div className="px-gutter grid w-full gap-x-[clamp(40px,6vw,120px)] gap-y-[clamp(40px,7vw,96px)] pt-[clamp(48px,7vw,104px)] min-[900px]:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <aside aria-label="Other ways to reach me">
            <Fadeup delay={0.1}>
              <p className="label-mono mb-[18px] text-mutedText">Fastest</p>
              <EmailPill />
              {/* Copying is the main action; some people would rather their mail app opened */}
              <a
                href={`mailto:${MyData.email}`}
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[15px] text-mutedText underline decoration-[var(--field-line)] underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
              >
                or open your mail app <span aria-hidden>↗</span>
              </a>
            </Fadeup>
            <Fadeup delay={0.2}>
              <ShiftStatus />
            </Fadeup>
          </aside>

          <section aria-label="Message">
            <Fadeup delay={0.15}>
              <ContactForm />
            </Fadeup>
          </section>
        </div>

        <div className="px-gutter w-full">
          <Footer className="mt-[clamp(96px,12vw,160px)]" />
        </div>
      </div>
    </>
  );
}
