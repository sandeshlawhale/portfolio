"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ProjectForm from "@/components/admin/project-form";
import { getProjectById } from "@/utils/api/projects";
import { Project } from "@/types";
import { EmptyState, SkeletonBlock, buttonClass } from "@/components/admin/kit";

export default function EditProjectPage() {
    const params = useParams();
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (typeof params.id !== "string") return;
        getProjectById(params.id)
            .then((data) => data && setProject(data))
            .catch((error) => console.log("Failed to fetch project details: ", error))
            .finally(() => setLoading(false));
    }, [params.id]);

    if (loading) return <FormSkeleton />;

    if (!project) {
        return (
            <EmptyState
                title="Project not found"
                body="It may have been deleted, or the link is wrong."
                action={
                    <Link href="/admin/projects" className={buttonClass("secondary")}>
                        Back to projects
                    </Link>
                }
            />
        );
    }

    return <ProjectForm initialData={project} isEdit={true} />;
}

function FormSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading">
            <SkeletonBlock className="h-5 w-24" />
            <SkeletonBlock className="mt-4 h-14 w-2/3 max-w-md" />
            <div className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
                <SkeletonBlock className="h-96 rounded-2xl" />
                <SkeletonBlock className="hidden h-64 rounded-2xl lg:block" />
            </div>
        </div>
    );
}
