import WorkForm from "@/components/admin/work-form";
import { getWorkById } from "@/utils/api/work";
import { notFound } from "next/navigation";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function EditWorkPage({ params }: PageProps) {
    const { id } = await params;
    const work = await getWorkById(id);

    if (!work) {
        notFound();
    }

    return <WorkForm initialData={work} isEdit={true} />;
}
