"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus } from "lucide-react";
import { createWork, deleteWork, updateWork } from "@/utils/api/work";
import RichTextEditor from "./rich-text-editor";
import { DangerZone, Field, FormBar, FormHeader, Panel, Select, TextArea, TextInput, buttonClass } from "./kit";

type Company = { name: string; logo: string; website: string };
type Location = { type: "On-site" | "Remote" | "Hybrid" | string; city: string };
type Duration = { start: string; end: string };
type ExperienceStatus = "Completed" | "Ongoing" | "Working" | string;

type Experience = {
    _id: string;
    company: Company;
    location: Location;
    duration: Duration;
    role: string;
    status: ExperienceStatus;
    technologies: string[];
    responsibilities: string[];
    createdAt: string;
    updatedAt: string;
    __v: number;
};

interface WorkFormProps {
    initialData?: Experience;
    isEdit?: boolean;
}

const isHtml = (s: string) => /<(p|h\d|ul|ol|li)[\s>]/.test(s);

export default function WorkForm({ initialData, isEdit = false }: WorkFormProps) {
    const router = useRouter();
    const [saving, setSaving] = useState(false);

    const [companyName, setCompanyName] = useState(initialData?.company?.name || "");
    const [companyWebsite, setCompanyWebsite] = useState(initialData?.company?.website || "");
    const [role, setRole] = useState(initialData?.role || "");
    const [status, setStatus] = useState(initialData?.status || "Completed");
    const [locationType, setLocationType] = useState(initialData?.location?.type || "On-site");
    const [city, setCity] = useState(initialData?.location?.city || "");
    const [startDate, setStartDate] = useState(initialData?.duration?.start || "");
    const [endDate, setEndDate] = useState(initialData?.duration?.end || "");
    const [technologies, setTechnologies] = useState(initialData?.technologies?.join(", ") || "");
    const [responsibilities, setResponsibilities] = useState<string>(() => {
        const list = initialData?.responsibilities;
        if (!list) return "";
        if (!Array.isArray(list)) return list;
        // Older entries saved one plain line per item; turn them into paragraphs for the editor
        return isHtml(list[0] || "") ? list[0] : list.map((line) => `<p>${line}</p>`).join("");
    });

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(initialData?.company?.logo || null);
    const fileInputRef = useRef<HTMLInputElement>(null);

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const formData = new FormData();
            formData.append("companyName", companyName);
            formData.append("companyWebsite", companyWebsite);
            formData.append("role", role);
            formData.append("status", status);
            formData.append("locationType", locationType);
            formData.append("city", city);
            formData.append("startDate", startDate);
            formData.append("endDate", endDate);
            formData.append(
                "technologies",
                JSON.stringify(technologies.split(",").map((t) => t.trim()).filter(Boolean))
            );
            formData.append("responsibilities", JSON.stringify([responsibilities]));
            if (imageFile) formData.append("logo", imageFile);

            if (isEdit && initialData?._id) {
                await updateWork(initialData._id, formData);
                toast.success("Work entry saved");
            } else {
                await createWork(formData);
                toast.success("Work entry added");
            }

            router.push("/admin/work");
            router.refresh();
        } catch (error) {
            console.error("Error saving work experience: ", error);
            toast.error("Couldn't save the work entry. Try again.");
        } finally {
            setSaving(false);
        }
    };

    const techCount = technologies.split(",").map((t) => t.trim()).filter(Boolean).length;

    return (
        <form onSubmit={handleSubmit}>
            <FormHeader
                backHref="/admin/work"
                backLabel="Work"
                title={isEdit ? "Edit work entry" : "New work entry"}
                subtitle={isEdit ? `${initialData?.role} · ${initialData?.company?.name}` : undefined}
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6">
                <div className="space-y-4 lg:space-y-6">
                    <Panel title="The role">
                        <div className="space-y-5">
                            <Field label="Job title" htmlFor="w-role">
                                <TextInput id="w-role" required placeholder="Full-stack developer" value={role} onChange={(e) => setRole(e.target.value)} />
                            </Field>
                            <div className="grid gap-5 md:grid-cols-2">
                                <Field label="Company" htmlFor="w-company">
                                    <TextInput id="w-company" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                                </Field>
                                <Field label="Company website" htmlFor="w-website" optional>
                                    <TextInput
                                        id="w-website"
                                        inputMode="url"
                                        placeholder="https://"
                                        value={companyWebsite}
                                        onChange={(e) => setCompanyWebsite(e.target.value)}
                                    />
                                </Field>
                            </div>
                        </div>
                    </Panel>

                    <Panel title="When and where">
                        <div className="grid gap-5 md:grid-cols-2">
                            <Field label="Started" htmlFor="w-start">
                                <TextInput id="w-start" required placeholder="Feb 2022" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                            </Field>
                            <Field label="Ended" htmlFor="w-end" hint="Write “Present” if you're still there.">
                                <TextInput id="w-end" required placeholder="Present" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                            </Field>
                            <Field label="City" htmlFor="w-city">
                                <TextInput id="w-city" required value={city} onChange={(e) => setCity(e.target.value)} />
                            </Field>
                            <Field label="Work mode" htmlFor="w-mode">
                                <Select id="w-mode" value={locationType} onChange={(e) => setLocationType(e.target.value)}>
                                    <option value="Remote">Remote</option>
                                    <option value="Hybrid">Hybrid</option>
                                    <option value="On-site">On-site</option>
                                </Select>
                            </Field>
                        </div>
                    </Panel>

                    <Panel title="What you did" description="Responsibilities and results. Lists work well here.">
                        <RichTextEditor
                            value={responsibilities}
                            onChange={setResponsibilities}
                            placeholder="What you were responsible for, what you shipped, what changed because of it…"
                        />
                    </Panel>
                </div>

                <div className="space-y-4 lg:sticky lg:top-8 lg:space-y-6">
                    <Panel title="Status">
                        <Field label="This job is" htmlFor="w-status">
                            <Select id="w-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                                <option value="Ongoing">Ongoing</option>
                                <option value="Working">Working</option>
                                <option value="Completed">Completed</option>
                            </Select>
                        </Field>
                    </Panel>

                    <Panel title="Company logo" description="Square images look best.">
                        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                aria-label={imagePreview ? "Replace logo" : "Choose a logo"}
                                className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-line-2 bg-bg transition-colors hover:border-signal cursor-pointer"
                            >
                                {imagePreview ? (
                                    <Image src={imagePreview} alt="" fill sizes="80px" className="object-contain p-2" />
                                ) : (
                                    <ImagePlus aria-hidden className="size-6 text-ink-muted" />
                                )}
                            </button>
                            <div className="flex flex-col items-start gap-1">
                                <button type="button" onClick={() => fileInputRef.current?.click()} className={buttonClass("secondary", "min-h-10 text-sm")}>
                                    {imagePreview ? "Replace" : "Choose a logo"}
                                </button>
                                {imagePreview && (
                                    <button type="button" onClick={removeImage} className={buttonClass("ghost", "min-h-10 text-sm")}>
                                        Remove
                                    </button>
                                )}
                            </div>
                        </div>
                    </Panel>

                    <Panel title="Tech" description="Separate each one with a comma.">
                        <label htmlFor="w-tech" className="sr-only">
                            Technologies used
                        </label>
                        <TextArea
                            id="w-tech"
                            required
                            rows={4}
                            placeholder="React, TypeScript, Node.js"
                            value={technologies}
                            onChange={(e) => setTechnologies(e.target.value)}
                        />
                        <p className="mt-2 font-mono text-[12px] text-ink-muted">{techCount === 1 ? "1 item" : `${techCount} items`}</p>
                    </Panel>
                </div>
            </div>

            {isEdit && initialData && (
                <DangerZone
                    what="work entry"
                    name={`${initialData.role} at ${initialData.company.name}`}
                    onDelete={async () => {
                        try {
                            await deleteWork(initialData._id);
                            toast.success("Work entry deleted");
                            router.push("/admin/work");
                            router.refresh();
                        } catch (e) {
                            toast.error("Couldn't delete the work entry. Try again.");
                            throw e;
                        }
                    }}
                />
            )}

            <FormBar cancelHref="/admin/work" saving={saving} saveLabel={isEdit ? "Save changes" : "Add work entry"} />
        </form>
    );
}
