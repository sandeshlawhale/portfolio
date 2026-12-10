"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ResumeForm from "@/components/admin/resume-form";
import { getResumeById } from "@/utils/api/resume";
import { EmptyState, SkeletonBlock, buttonClass } from "@/components/admin/kit";
import { Resume } from "../../page";

export default function EditResumePage() {
    const { id } = useParams();
    const [resume, setResume] = useState<Resume | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        getResumeById(id as string)
            .then(setResume)
            .catch((error) => console.error(error))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <div aria-busy="true" aria-label="Loading">
                <SkeletonBlock className="h-5 w-24" />
                <SkeletonBlock className="mt-4 h-14 w-2/3 max-w-md" />
                <SkeletonBlock className="mt-10 h-80 max-w-2xl rounded-2xl" />
            </div>
        );
    }

    if (!resume) {
        return (
            <EmptyState
                title="Résumé not found"
                body="It may have been deleted, or the link is wrong."
                action={
                    <Link href="/admin/resume" className={buttonClass("secondary")}>
                        Back to résumés
                    </Link>
                }
            />
        );
    }

    return <ResumeForm initialData={resume} isEdit />;
}
