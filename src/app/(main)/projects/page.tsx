import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
import Footer from "@/components/footer/footer";
import { getProjectById, getAllProjects } from "@/utils/api/projects";
import { Metadata } from "next";
import { Project, OtherLink } from "@/types";
import { ExternalLink, Github, FolderGit2, Link2 } from "lucide-react";

interface PageProps {
  searchParams: Promise<{ id?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { id } = await searchParams;
  if (!id) return { title: "Projects" };

  const project = await getProjectById(id).catch(() => null);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  return {
    title: `${project.name} | Project Details`,
    description: project.shortDescription || "Project details",
  };
}

const ProjectsPage = async ({ searchParams }: PageProps) => {
  try {
    const { id } = await searchParams;
    const projectsData = await getAllProjects({ draft: false });
    const projects: Project[] = projectsData.result;

    if (projects.length === 0) {
      return (
        <div className="w-full h-full flex items-center justify-center text-secondaryText text-sm">
          No projects found.
        </div>
      );
    }

    // If no ID is provided, redirect to the first project
    if (!id) {
      redirect(`/projects?id=${projects[0]._id}`);
    }

    const currentProject = projects.find(p => p._id === id) || await getProjectById(id).catch(() => null);

    if (!currentProject) {
      redirect(`/projects?id=${projects[0]._id}`);
    }

    const oldProj = currentProject as unknown as {
      role?: string;
      timeline?: string;
      gitlink?: string;
      demoLink?: string;
      otherLink?: Array<{ title?: string; label?: string; link?: string; url?: string }>;
      techstack?: string[];
    };

    // Backward compatibility safe values
    const role = currentProject.quickInfo?.role || oldProj.role || "";
    const date = currentProject.quickInfo?.date || oldProj.timeline || "";
    const team = currentProject.quickInfo?.team || "Solo";
    const company = currentProject.quickInfo?.company || "";
    const status = currentProject.quickInfo?.status || "Completed";

    const githubLink = currentProject.links?.github || oldProj.gitlink || "";
    const liveLink = currentProject.links?.live || oldProj.demoLink || "";

    // Normalizing dynamic other links
    const otherLinks = currentProject.links?.other || oldProj.otherLink?.map((l) => ({
      label: l.title || l.label || "",
      url: l.link || l.url || ""
    })) || [];

    const techStackList = currentProject.techStack || oldProj.techstack || [];
    const descriptionContent = currentProject.description;

    // Filter similar projects in the same category
    const similarProjects = projects
      .filter(p => p._id !== currentProject._id && p.category === currentProject.category)
      .slice(0, 2);

    return (
      <div className="flex flex-col min-h-screen bg-bg text-ink font-sans antialiased">
        <div className="flex-1 w-full max-w-3xl mx-auto py-6 md:py-10 px-2 md:px-6 space-y-4 md:space-y-8 animate-in fade-in duration-300">

          {/* Header Area */}
          <div className="space-y-2">
            <h1 className="text-xl md:text-3xl font-bold text-primaryText">{currentProject.name}</h1>
            <p className="text-secondaryText text-sm md:text-base line-clamp-2 leading-relaxed max-w-3xl">
              {currentProject.shortDescription}
            </p>
          </div>

          {/* Hero Banner Image */}
          <div className="relative w-full aspect-[16/9] bg-primary rounded-2xl overflow-hidden border border-border group">
            {currentProject.image ? (
              <Image
                src={typeof currentProject.image === "string" ? currentProject.image : ""}
                alt={currentProject.name}
                fill
                priority
                className="object-cover transition-transform duration-500 group-hover:scale-[1.01]"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-mutedText gap-2 bg-primary">
                <FolderGit2 className="w-12 h-12 opacity-35" />
                <span className="text-sm">No Preview Image Available</span>
              </div>
            )}
          </div>

          {/* Date, Category & Minimal Links Row */}
          <div className="flex items-center justify-between text-xs md:text-sm text-mutedText">
            <div className="flex items-center gap-2">
              <span>{date}</span>
              {currentProject.category && (
                <>
                  <span className="w-1 h-1 rounded-full bg-mutedText/50"></span>
                  <span className="text-signal">{currentProject.category}</span>
                </>
              )}
            </div>

            {/* Icons-only Actions Panel */}
            <div className="flex items-center gap-4">
              {githubLink && (
                <Link
                  href={githubLink}
                  target="_blank"
                  className="text-secondaryText hover:text-signal transition-colors"
                  title="Repository"
                >
                  <Github className="w-5 h-5" />
                </Link>
              )}
              {liveLink && (
                <Link
                  href={liveLink}
                  target="_blank"
                  className="text-secondaryText hover:text-signal transition-colors"
                  title="Live Demo"
                >
                  <ExternalLink className="w-5 h-5" />
                </Link>
              )}
              {otherLinks.map((link: OtherLink, idx: number) => (
                <Link
                  key={link._id || idx}
                  href={link.url}
                  target="_blank"
                  className="text-secondaryText hover:text-signal transition-colors"
                  title={link.label}
                >
                  <Link2 className="w-5 h-5" />
                </Link>
              ))}
            </div>
          </div>

          {/* Quick Info Table */}
          <div className="overflow-hidden bg-primary/20">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <tbody>
                <tr>
                  <td className="p-3 text-mutedText font-medium w-1/3">Role</td>
                  <td className="p-3 text-ink">{role || "Developer"}</td>
                </tr>
                <tr>
                  <td className="p-3 text-mutedText font-medium">Timeline</td>
                  <td className="p-3 text-ink">{date || "Completed"}</td>
                </tr>
                <tr>
                  <td className="p-3 text-mutedText font-medium">Status</td>
                  <td className="p-3 text-ink flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    {status}
                  </td>
                </tr>
                <tr>
                  <td className="p-3 text-mutedText font-medium">Team / Company</td>
                  <td className="p-3 text-ink">{company ? `${team} (${company})` : team}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Tech Stack Badges */}
          {techStackList.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-mutedText">Technologies</h3>
              <div className="flex flex-wrap gap-2">
                {techStackList.map((tech: string) => (
                  <span
                    key={tech}
                    className="px-3 py-1 bg-primary hover:bg-secondary border border-border rounded-lg text-xs font-mono text-ink transition-colors"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Detailed Content (Full Width) */}
          <div className="w-full space-y-4 text-secondaryText text-sm md:text-base leading-relaxed">
            {descriptionContent ? (
              Array.isArray(descriptionContent) ? (
                descriptionContent.map((detail: string, index: number) => {
                  const isHtml = detail.includes("<p>") || detail.includes("<h") || detail.includes("<ul>") || detail.includes("<li>");
                  if (isHtml) {
                    return (
                      <div
                        key={`detail_${index}`}
                        className="tiptap-rendered-content space-y-4"
                        dangerouslySetInnerHTML={{ __html: detail }}
                      />
                    );
                  }
                  return <p key={`detail_${index}`}>{detail}</p>;
                })
              ) : (
                descriptionContent.includes("<p>") || descriptionContent.includes("<h") || descriptionContent.includes("<ul>") || descriptionContent.includes("<li>") ? (
                  <div
                    className="tiptap-rendered-content space-y-4"
                    dangerouslySetInnerHTML={{ __html: descriptionContent }}
                  />
                ) : (
                  <p>{descriptionContent}</p>
                )
              )
            ) : (
              <p>No description provided.</p>
            )}
          </div>

          {/* Similar Projects */}
          {similarProjects.length > 0 && (
            <div className="border-t border-border/60 space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-mutedText">Similar Projects</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {similarProjects.map((proj: Project) => (
                  <Link
                    key={proj._id}
                    href={`/projects?id=${proj._id}`}
                    className="p-3 bg-primary/20 border border-border hover:border-signal/35 hover:bg-primary/50 rounded-xl transition-all flex items-center gap-3 group"
                  >
                    <div className="relative w-12 h-12 shrink-0 rounded-md overflow-hidden bg-secondary border border-border">
                      {proj.image ? (
                        <Image
                          src={typeof proj.image === "string" ? proj.image : ""}
                          alt={proj.name}
                          fill
                          className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary text-xs text-mutedText">
                          N/A
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold text-xs md:text-sm text-secondaryText group-hover:text-signal transition-colors truncate">
                        {proj.name}
                      </span>
                      <span className="text-[10px] md:text-xs text-mutedText line-clamp-1 mt-0.5">
                        {proj.shortDescription}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

        </div>
        <Footer />
      </div>
    );
  } catch (error: unknown) {
    if (error && typeof error === "object" && "digest" in error &&
      typeof (error as { digest: unknown }).digest === "string" &&
      (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
    console.error("ProjectsPage error:", errorMessage);
    return (
      <div className="w-full min-h-screen flex flex-col items-center justify-center p-8 text-center gap-4 bg-bg text-ink">
        <h1 className="text-2xl font-bold text-red-500">Something went wrong</h1>
        <p className="text-secondaryText max-w-md">
          Failed to load projects. This is likely due to a database connection issue or missing configuration.
        </p>
        <div className="bg-secondary p-4 rounded-lg border border-red-500/20 text-xs font-mono text-red-400 max-w-xl overflow-auto">
          Error: {errorMessage}
        </div>
        <Link href="/" className="text-signal hover:underline mt-4">
          Back to Home
        </Link>
      </div>
    );
  }
};

export default ProjectsPage;
