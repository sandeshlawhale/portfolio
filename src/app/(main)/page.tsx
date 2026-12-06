import type { Metadata } from "next";
import Hero from "@/components/hero/hero";
import HeroAbout from "@/components/hero/hero-about";
import HeroProject from "@/components/hero/hero-project";
import HeroContact from "@/components/hero/hero-contact";
import HeroExperience from "@/components/hero/hero-experience";
import Footer from "@/components/footer/footer";
import Fadeup from "@/components/ui/fadeup";
import { getFeaturedProjects, getWorks } from "@/lib/data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Rebuild the page in the background at most once a minute, so admin edits show up quickly
export const revalidate = 60;

const Home = async () => {
  const [works, projects] = await Promise.all([getWorks(), getFeaturedProjects(4)]);

  return (
    <div className="w-full relative">
      <div className="w-full max-w-3xl mx-auto py-16 flex flex-col gap-20 text-[16px]">
        <Hero />
        <HeroExperience works={works} />
        <HeroProject projects={projects} />
        <HeroAbout />
        <HeroContact />
        <Fadeup delay={0.2} duration={0.6}>
          <Footer />
        </Fadeup>
      </div>
    </div>
  );
};

export default Home;
