"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

import ProjectCard from "../card/project-card";
import Fadeup from "../ui/fadeup";
import { Button } from "../ui/button";
import { Project } from "@/types";
import { useAppContext } from "@/context/AppContext";

const HeroProject = ({ projects }: { projects: Project[] }) => {
  const router = useRouter();
  const { setDataLoaded } = useAppContext();

  // Data arrives with the page now; tell the page loader it can finish.
  useEffect(() => {
    setDataLoaded(true);
  }, [setDataLoaded]);

  if (projects.length === 0) return null;

  return (
    <section className="relative px-4 w-full flex flex-col" id="home-project">
      <Fadeup>
        <h2 className="text-2xl pb-4 font-semibold tracking-wider leading-relaxed text-primaryText">
          Featured Work
        </h2>
      </Fadeup>

      <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {projects.map((project, index) => (
              <Fadeup key={project._id} delay={index * 0.1}>
                <ProjectCard project={project} />
              </Fadeup>
            ))}
          </div>

          <Button
            onClick={() => router.push("/projects")}
            className="w-xs mx-auto"
          >
            View all <ArrowRight className="w-5 h-5 text-icon-muted" />
          </Button>
      </div>
    </section>
  );
};

export default HeroProject;
