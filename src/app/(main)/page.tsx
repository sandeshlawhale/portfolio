import type { Metadata } from "next";
import { pageMetadata } from "@/utils/seo";
import HeroSection from "@/components/home/hero-section";
import NowSection from "@/components/home/now-section";
import WorkIndex from "@/components/home/work-index";
import ExperienceLog from "@/components/home/experience-log";
import AboutSection from "@/components/home/about-section";
import ContactSection from "@/components/home/contact-section";
import LabSection from "@/components/lab/lab-section";
import TestimonialsSection from "@/components/home/testimonials-section";
import PageReady from "@/components/home/page-ready";
import Footer from "@/components/footer/footer";
import { getFeaturedProjects, getTestimonials, getWorks, toSummary } from "@/lib/data";

export const metadata: Metadata = pageMetadata({
  title: "Sandesh Lawhale | Full-Stack Developer",
  absoluteTitle: true,
  description:
    "Sandesh Lawhale is a full-stack developer in Nagpur, India, building web apps with Next.js, TypeScript and Node.js, lately with LLMs and automation built in.",
  path: "/",
});

// Rebuild the page in the background at most once a minute, so admin edits show up quickly
export const revalidate = 60;

const Home = async () => {
  const [works, projects, testimonials] = await Promise.all([getWorks(), getFeaturedProjects(4), getTestimonials(3)]);

  return (
    <div className="w-full">
      <PageReady />
      <HeroSection />
      <NowSection />
      <WorkIndex projects={projects.map(toSummary)} />
      <ExperienceLog works={works} />
      <TestimonialsSection testimonials={testimonials} />
      <AboutSection />
      <LabSection />
      <ContactSection />
      <div className="px-gutter w-full">
        {/* No gap above the footer here: its divider is the ground the contact skyline stands on */}
        <Footer className="mt-0" />
      </div>
    </div>
  );
};

export default Home;
