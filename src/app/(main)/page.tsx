import type { Metadata } from "next";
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

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Rebuild the page in the background at most once a minute, so admin edits show up quickly
export const revalidate = 60;

const CURRENT = ["working", "ongoing", "current"];

const Home = async () => {
  const [works, projects, testimonials] = await Promise.all([getWorks(), getFeaturedProjects(5), getTestimonials(3)]);
  const current = works.find((w) => CURRENT.includes(w.status?.toLowerCase()));

  return (
    <div className="w-full">
      <PageReady />
      <HeroSection />
      <NowSection dayJob={current ? { role: current.role, company: current.company.name } : null} />
      <WorkIndex projects={projects.map(toSummary)} />
      <ExperienceLog works={works} />
      <TestimonialsSection testimonials={testimonials} />
      <AboutSection />
      <LabSection />
      <ContactSection />
      <div className="px-gutter w-full">
        <Footer />
      </div>
    </div>
  );
};

export default Home;
