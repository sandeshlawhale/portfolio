"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import { createProject, deleteProject, updateProject } from "@/utils/api/projects";
import { getAllTestimonialsAdmin } from "@/utils/api/testimonials";
import { OtherLink, Project, Testimonial } from "@/types";
import { slugify } from "@/utils/slug";
import RichTextEditor from "./rich-text-editor";
import { DescriptionGuide } from "./description-guide";
import {
    DangerZone,
    Field,
    FormBar,
    FormHeader,
    IconButton,
    Panel,
    Select,
    TextInput,
    Toggle,
    buttonClass,
} from "./kit";

interface ProjectFormProps {
    initialData?: Project;
    isEdit?: boolean;
}

// Choices for the facts row on a project's page
const TYPES = ["Web app", "Mobile app"];
const STATUSES = ["Live", "In development"];
// Keeps an older saved value selectable until it is changed
const withCurrent = (list: string[], current: string) => (current && !list.includes(current) ? [...list, current] : list);

export default function ProjectForm({ initialData, isEdit = false }: ProjectFormProps) {
    const router = useRouter();
    const [saving, setSaving] = useState(false);

    // Basics
    const [name, setName] = useState(initialData?.name || "");
    const [category, setCategory] = useState(initialData?.category || "Web app");
    const [shortDescription, setShortDescription] = useState(initialData?.shortDescription || "");
    const [description, setDescription] = useState<string>(initialData?.description || "");
    const [draft, setDraft] = useState(initialData?.draft || false);
    const [featured, setFeatured] = useState(initialData?.featured || false);

    // Facts row
    const [date, setDate] = useState(initialData?.quickInfo?.date || "");
    const [team, setTeam] = useState(initialData?.quickInfo?.team || "Solo");
    const [company, setCompany] = useState(initialData?.quickInfo?.company || "");
    const [status, setStatus] = useState(initialData?.quickInfo?.status || "Live");

    // Links
    const [github, setGithub] = useState(initialData?.links?.github || "");
    const [live, setLive] = useState(initialData?.links?.live || "");
    const [otherLinks, setOtherLinks] = useState<OtherLink[]>(initialData?.links?.other || []);

    // Tech stack chips
    const [techStack, setTechStack] = useState<string[]>(initialData?.techStack || []);
    const [techInput, setTechInput] = useState("");

    // Cover image
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(typeof initialData?.image === "string" ? initialData.image : null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Case study
    const [slug, setSlug] = useState(initialData?.slug || "");
    const [gallery, setGallery] = useState<string[]>(initialData?.gallery || []);
    const [galleryFiles, setGalleryFiles] = useState<{ file: File; preview: string }[]>([]);
    const galleryInputRef = useRef<HTMLInputElement>(null);
    const [testimonialId, setTestimonialId] = useState(initialData?.testimonial || "");
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

    useEffect(() => {
        getAllTestimonialsAdmin()
            .then((res) => setTestimonials(res.result || []))
            .catch(() => setTestimonials([]));
    }, []);

    const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        setGalleryFiles((prev) => [...prev, ...files.map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
        if (galleryInputRef.current) galleryInputRef.current.value = "";
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const removeImage = () => {
        setImageFile(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const addTech = () => {
        // Accept "React, Node.js" in one go as well as one at a time
        const items = techInput.split(",").map((t) => t.trim()).filter((t) => t && !techStack.includes(t));
        if (items.length) setTechStack([...techStack, ...items]);
        setTechInput("");
    };

    const setOtherLink = (index: number, field: "label" | "url", value: string) =>
        setOtherLinks(otherLinks.map((l, i) => (i === index ? { ...l, [field]: value } : l)));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const formData = new FormData();
            formData.append("name", name);
            formData.append("category", category);
            formData.append("shortDescription", shortDescription);
            formData.append("description", description);
            formData.append("draft", draft.toString());
            formData.append("featured", featured.toString());
            formData.append("techStack", JSON.stringify(techStack));
            formData.append("quickInfo", JSON.stringify({ date, team, company, status }));
            formData.append(
                "links",
                JSON.stringify({ github, live, other: otherLinks.filter((l) => l.label.trim() && l.url.trim()) })
            );
            if (imageFile) formData.append("image", imageFile);

            formData.append("slug", slugify(slug || name));
            formData.append("gallery", JSON.stringify(gallery));
            galleryFiles.forEach(({ file }) => formData.append("galleryFiles", file));
            formData.append("testimonial", testimonialId);

            if (isEdit && initialData?._id) {
                await updateProject(initialData._id, formData);
                toast.success("Project saved");
            } else {
                await createProject(formData);
                toast.success("Project added");
            }

            router.push("/admin/projects");
            router.refresh();
        } catch (error) {
            console.error("An error occurred while saving: ", error);
            toast.error(error instanceof Error && error.message ? error.message : "Couldn't save the project. Try again.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <FormHeader
                backHref="/admin/projects"
                backLabel="Projects"
                title={isEdit ? "Edit project" : "New project"}
                subtitle={isEdit ? initialData?.name : "Fill in what you have. Only the name and one-line summary are required."}
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6">
                <div className="space-y-4 lg:space-y-6">
                    <Panel title="Basics" description="What the project is, as shown on the Work page.">
                        <div className="space-y-5">
                            <div className="grid gap-5 md:grid-cols-2">
                                <Field label="Name" htmlFor="p-name">
                                    <TextInput id="p-name" required placeholder="Smart Invoice AI" value={name} onChange={(e) => setName(e.target.value)} />
                                </Field>
                                <Field label="Type" htmlFor="p-type">
                                    <Select id="p-type" value={category} onChange={(e) => setCategory(e.target.value)}>
                                        {withCurrent(TYPES, category).map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </Select>
                                </Field>
                            </div>
                            <Field label="One-line summary" htmlFor="p-short">
                                <TextInput
                                    id="p-short"
                                    required
                                    placeholder="What it does, in one sentence"
                                    value={shortDescription}
                                    onChange={(e) => setShortDescription(e.target.value)}
                                />
                            </Field>
                            <Field label="Full description" optional action={<DescriptionGuide />}>
                                <RichTextEditor
                                    value={description}
                                    onChange={setDescription}
                                    placeholder="The problem, how you built it, and how it turned out…"
                                />
                            </Field>
                        </div>
                    </Panel>

                    <Panel title="Facts" description="The row of small facts at the top of the case study.">
                        <div className="grid gap-5 md:grid-cols-2">
                            <Field label="Year" htmlFor="p-year" optional>
                                <TextInput id="p-year" inputMode="numeric" placeholder="2025" value={date} onChange={(e) => setDate(e.target.value)} />
                            </Field>
                            <Field label="Status" htmlFor="p-status">
                                <Select id="p-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                                    {withCurrent(STATUSES, status).map((t) => (
                                        <option key={t} value={t}>
                                            {t}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field label="Client" htmlFor="p-client" optional hint="Leave empty for personal projects.">
                                <TextInput id="p-client" value={company} onChange={(e) => setCompany(e.target.value)} />
                            </Field>
                            <Field label="Team" htmlFor="p-team" hint="Solo isn't shown on the page.">
                                <Select id="p-team" value={team} onChange={(e) => setTeam(e.target.value)}>
                                    <option value="Solo">Solo</option>
                                    <option value="Team">Team</option>
                                </Select>
                            </Field>
                        </div>
                    </Panel>

                    <Panel title="Case study" description="The project's own page. Everything here is optional; empty parts are left out.">
                        <div className="space-y-6">
                            <Field
                                label="Web address"
                                htmlFor="p-slug"
                                optional
                                hint="Leave empty to use the name. Changing it breaks links you've already shared."
                            >
                                <div className="flex items-stretch overflow-hidden rounded-xl border border-field-line bg-bg focus-within:border-signal focus-within:ring-2 focus-within:ring-signal/25">
                                    <span className="flex items-center border-r border-line bg-surface-2 px-3 font-mono text-[13px] text-ink-muted">
                                        /projects/
                                    </span>
                                    <input
                                        id="p-slug"
                                        className="min-h-12 min-w-0 flex-1 bg-transparent px-3 font-mono text-base text-ink placeholder:text-ink-muted focus:outline-none focus-visible:outline-none"
                                        placeholder={slugify(name) || "smart-invoice-ai"}
                                        autoCapitalize="none"
                                        autoCorrect="off"
                                        spellCheck={false}
                                        value={slug}
                                        onChange={(e) => setSlug(e.target.value)}
                                        onBlur={() => setSlug((v) => (v ? slugify(v) : v))}
                                    />
                                </div>
                            </Field>

                            <div>
                                <div className="flex items-center justify-between gap-3">
                                    <p className="text-[15px] font-medium text-ink-2">
                                        Gallery{" "}
                                        <span className="text-[13px] font-normal text-ink-muted">
                                            {gallery.length + galleryFiles.length || "Optional"}
                                        </span>
                                    </p>
                                    <button type="button" onClick={() => galleryInputRef.current?.click()} className={buttonClass("secondary", "min-h-10 px-4 text-sm")}>
                                        <Plus aria-hidden className="size-4" />
                                        Add images
                                    </button>
                                </div>
                                <input ref={galleryInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleGalleryChange} />
                                {gallery.length + galleryFiles.length === 0 ? (
                                    <p className="mt-3 rounded-xl border border-dashed border-line-2 px-4 py-6 text-center text-sm text-ink-muted">
                                        No images yet. They show as a swipeable gallery on the case study.
                                    </p>
                                ) : (
                                    <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
                                        {gallery.map((url, i) => (
                                            <li key={url} className="relative aspect-video overflow-hidden rounded-xl border border-line bg-surface-3">
                                                <Image src={url} alt="" fill sizes="(min-width: 768px) 20vw, 45vw" className="object-cover" />
                                                <RemoveOnImage label={`Remove gallery image ${i + 1}`} onClick={() => setGallery(gallery.filter((g) => g !== url))} />
                                            </li>
                                        ))}
                                        {galleryFiles.map(({ preview }, i) => (
                                            <li key={preview} className="relative aspect-video overflow-hidden rounded-xl border border-dashed border-signal/60 bg-surface-3">
                                                <Image src={preview} alt="" fill sizes="(min-width: 768px) 20vw, 45vw" className="object-cover" />
                                                <span className="absolute bottom-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-[12px] font-medium text-white">
                                                    Not saved yet
                                                </span>
                                                <RemoveOnImage
                                                    label={`Remove new image ${i + 1}`}
                                                    onClick={() => setGalleryFiles(galleryFiles.filter((_, j) => j !== i))}
                                                />
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </Panel>
                </div>

                {/* Side column: what you change most often sits at the top */}
                <div className="space-y-4 lg:sticky lg:top-8 lg:space-y-6">
                    <Panel title="On the site">
                        <div className="divide-y divide-line">
                            <Toggle
                                label="Draft"
                                hint="Drafts stay off the site until you switch this off."
                                checked={draft}
                                onChange={setDraft}
                                className="pb-3"
                            />
                            <Toggle label="Featured" hint="Featured projects are listed first." checked={featured} onChange={setFeatured} className="pt-3" />
                        </div>
                    </Panel>

                    <Panel title="Cover image">
                        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                        {imagePreview ? (
                            <div>
                                <div className="relative aspect-video overflow-hidden rounded-xl border border-line bg-surface-3">
                                    <Image src={imagePreview} alt="Cover preview" fill sizes="340px" className="object-cover" />
                                </div>
                                <div className="mt-3 flex gap-2">
                                    <button type="button" onClick={() => fileInputRef.current?.click()} className={buttonClass("secondary", "flex-1 min-h-10 text-sm")}>
                                        Replace
                                    </button>
                                    <button type="button" onClick={removeImage} className={buttonClass("ghost", "min-h-10 text-sm")}>
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line-2 text-center transition-colors hover:border-signal hover:bg-surface-2 cursor-pointer"
                            >
                                <ImagePlus aria-hidden className="size-6 text-ink-muted" />
                                <span className="text-[15px] font-medium text-ink">Choose an image</span>
                                <span className="text-[13px] text-ink-muted">PNG, JPG, WebP or SVG</span>
                            </button>
                        )}
                    </Panel>

                    <Panel title="Tech stack" description="Press Enter or Add after each one.">
                        {techStack.length > 0 && (
                            <ul className="mb-3 flex flex-wrap gap-1.5">
                                {techStack.map((tech) => (
                                    <li key={tech} className="flex items-center rounded-full border border-line-2 bg-bg pl-3 text-sm text-ink">
                                        {tech}
                                        <button
                                            type="button"
                                            aria-label={`Remove ${tech}`}
                                            onClick={() => setTechStack(techStack.filter((t) => t !== tech))}
                                            className="ml-0.5 inline-flex size-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:text-ink cursor-pointer"
                                        >
                                            <X aria-hidden className="size-3.5" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <div className="flex gap-2">
                            <label htmlFor="p-tech" className="sr-only">
                                Add a technology
                            </label>
                            <TextInput
                                id="p-tech"
                                placeholder="e.g. Next.js"
                                value={techInput}
                                onChange={(e) => setTechInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        addTech();
                                    }
                                }}
                                enterKeyHint="enter"
                            />
                            <button type="button" onClick={addTech} className={buttonClass("secondary", "min-h-12")}>
                                Add
                            </button>
                        </div>
                    </Panel>

                    <Panel title="Links">
                        <div className="space-y-5">
                            <Field label="Live site" htmlFor="p-live" optional>
                                <TextInput id="p-live" inputMode="url" placeholder="https://" value={live} onChange={(e) => setLive(e.target.value)} />
                            </Field>
                            <Field label="GitHub" htmlFor="p-github" optional>
                                <TextInput
                                    id="p-github"
                                    inputMode="url"
                                    placeholder="https://github.com/…"
                                    value={github}
                                    onChange={(e) => setGithub(e.target.value)}
                                />
                            </Field>

                            <div className="border-t border-line pt-5">
                                <p className="text-[15px] font-medium text-ink-2">
                                    Other links <span className="text-[13px] font-normal text-ink-muted">Optional</span>
                                </p>
                                <ul className="mt-3 space-y-3">
                                    {otherLinks.map((link, i) => (
                                        <li key={i} className="rounded-xl border border-line bg-bg p-3">
                                            <div className="flex items-center gap-2">
                                                <label htmlFor={`p-other-label-${i}`} className="sr-only">
                                                    Link {i + 1} name
                                                </label>
                                                <TextInput
                                                    id={`p-other-label-${i}`}
                                                    placeholder="Name, e.g. Figma"
                                                    value={link.label}
                                                    onChange={(e) => setOtherLink(i, "label", e.target.value)}
                                                    className="min-h-11 py-2"
                                                />
                                                <IconButton label={`Remove link ${i + 1}`} tone="danger" onClick={() => setOtherLinks(otherLinks.filter((_, j) => j !== i))}>
                                                    <Trash2 aria-hidden className="size-4" />
                                                </IconButton>
                                            </div>
                                            <label htmlFor={`p-other-url-${i}`} className="sr-only">
                                                Link {i + 1} address
                                            </label>
                                            <TextInput
                                                id={`p-other-url-${i}`}
                                                inputMode="url"
                                                placeholder="https://"
                                                value={link.url}
                                                onChange={(e) => setOtherLink(i, "url", e.target.value)}
                                                className="mt-2 min-h-11 py-2 font-mono text-[15px]"
                                            />
                                        </li>
                                    ))}
                                </ul>
                                <button
                                    type="button"
                                    onClick={() => setOtherLinks([...otherLinks, { label: "", url: "" }])}
                                    className={buttonClass("secondary", "mt-3 min-h-10 w-full text-sm")}
                                >
                                    <Plus aria-hidden className="size-4" />
                                    Add a link
                                </button>
                            </div>
                        </div>
                    </Panel>

                    <Panel title="Review on the case study">
                        <Field label="Show this review" htmlFor="p-testimonial" hint="Only approved reviews appear on the site.">
                            <Select id="p-testimonial" value={testimonialId} onChange={(e) => setTestimonialId(e.target.value)}>
                                <option value="">None</option>
                                {testimonials.map((t) => (
                                    <option key={t._id} value={t._id}>
                                        {t.name}
                                        {t.company ? ` · ${t.company}` : ""}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                    </Panel>
                </div>
            </div>

            {isEdit && initialData && (
                <DangerZone
                    what="project"
                    name={initialData.name}
                    onDelete={async () => {
                        try {
                            await deleteProject(initialData._id);
                            toast.success("Project deleted");
                            router.push("/admin/projects");
                            router.refresh();
                        } catch (e) {
                            toast.error("Couldn't delete the project. Try again.");
                            throw e;
                        }
                    }}
                />
            )}

            <FormBar cancelHref="/admin/projects" saving={saving} saveLabel={isEdit ? "Save changes" : "Add project"} note={draft ? "Draft: it won't show on the site" : undefined} />
        </form>
    );
}

function RemoveOnImage({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <button
            type="button"
            aria-label={label}
            title="Remove"
            onClick={onClick}
            className="absolute right-1.5 top-1.5 inline-flex size-9 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-black cursor-pointer"
        >
            <X aria-hidden className="size-4" />
        </button>
    );
}
