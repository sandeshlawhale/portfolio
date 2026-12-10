"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ExternalLink, FileText, FileUp, X } from "lucide-react";
import { createResume, updateResume } from "@/utils/api/resume";
import { Field, FormBar, FormHeader, IconButton, Panel, Segmented, TextInput, Toggle, buttonClass } from "./kit";

type Resume = {
    isActive: boolean;
    name: string;
    type: "link" | "file";
    url: string;
    _id: string;
};

interface ResumeFormProps {
    initialData?: Resume;
    isEdit?: boolean;
}

export default function ResumeForm({ initialData, isEdit = false }: ResumeFormProps) {
    const router = useRouter();
    const [saving, setSaving] = useState(false);

    const [name, setName] = useState(initialData?.name || "");
    const [type, setType] = useState<"file" | "link">(initialData?.type || "file");
    const [url, setUrl] = useState(initialData?.url || "");
    const [isActive, setIsActive] = useState(initialData?.isActive || false);
    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const removeFile = () => {
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const formData = new FormData();
            formData.append("name", name);
            formData.append("type", type);
            formData.append("isActive", String(isActive));

            if (type === "link") {
                formData.append("url", url);
            } else if (file) {
                formData.append("resume", file);
            } else if (!isEdit) {
                throw new Error("Choose a file to upload first.");
            }

            if (isEdit && initialData?._id) {
                await updateResume(initialData._id, formData);
                toast.success("Résumé saved");
            } else {
                await createResume(formData);
                toast.success("Résumé added");
            }

            router.push("/admin/resume");
            router.refresh();
        } catch (error: unknown) {
            console.error("Something went wrong while adding/updating the resume: ", error);
            toast.error(error instanceof Error && error.message ? error.message : "Couldn't save the résumé. Try again.");
        } finally {
            setSaving(false);
        }
    };

    const current = isEdit && initialData?.url && initialData.type === "file";

    return (
        <form onSubmit={handleSubmit}>
            <FormHeader
                backHref="/admin/resume"
                backLabel="Résumé"
                title={isEdit ? "Edit résumé" : "New résumé"}
                subtitle={isEdit ? initialData?.name : "Upload a file or point to one online."}
            />

            <div className="mx-auto max-w-2xl space-y-4 lg:mx-0 lg:space-y-6">
                <Panel>
                    <div className="space-y-6">
                        <Field label="Name" htmlFor="r-name" hint="Only you see this. Something like “Full-stack, Dec 2026”.">
                            <TextInput id="r-name" required value={name} onChange={(e) => setName(e.target.value)} />
                        </Field>

                        <div className="space-y-2">
                            <p id="r-type" className="text-[15px] font-medium text-ink-2">
                                Where it lives
                            </p>
                            <Segmented
                                label="Where it lives"
                                value={type}
                                onChange={setType}
                                options={[
                                    { value: "file", label: "Upload a file" },
                                    { value: "link", label: "Link to it" },
                                ]}
                            />
                        </div>

                        {type === "file" ? (
                            <div className="space-y-2">
                                <input
                                    ref={fileInputRef}
                                    id="r-file"
                                    type="file"
                                    accept=".pdf,.doc,.docx"
                                    className="hidden"
                                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                                />
                                {file ? (
                                    <div className="flex items-center gap-3 rounded-xl border border-signal/40 bg-bg p-3">
                                        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-ink-muted">
                                            <FileText aria-hidden className="size-5" />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-[15px] font-medium text-ink">{file.name}</p>
                                            <p className="text-[13px] text-ink-muted">
                                                {(file.size / 1024 / 1024).toFixed(2)} MB · uploads when you save
                                            </p>
                                        </div>
                                        <IconButton label="Remove this file" onClick={removeFile}>
                                            <X aria-hidden className="size-4" />
                                        </IconButton>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line-2 px-4 py-10 text-center transition-colors hover:border-signal hover:bg-surface-2 cursor-pointer"
                                    >
                                        <FileUp aria-hidden className="size-6 text-ink-muted" />
                                        <span className="text-[15px] font-medium text-ink">{current ? "Choose a replacement file" : "Choose a file"}</span>
                                        <span className="text-[13px] text-ink-muted">PDF or Word, up to 10 MB</span>
                                    </button>
                                )}
                                {current && !file && (
                                    <p className="text-[13px] text-ink-muted">
                                        The current file stays unless you choose a new one.{" "}
                                        <a href={initialData.url} target="_blank" rel="noreferrer" className="text-ink underline underline-offset-4">
                                            Open it
                                        </a>
                                    </p>
                                )}
                            </div>
                        ) : (
                            <Field label="Address" htmlFor="r-url" hint="A Google Drive, Dropbox or website link people can open.">
                                <div className="flex gap-2">
                                    <TextInput
                                        id="r-url"
                                        type="url"
                                        inputMode="url"
                                        required
                                        placeholder="https://"
                                        value={url}
                                        onChange={(e) => setUrl(e.target.value)}
                                    />
                                    {url && (
                                        <a
                                            href={url}
                                            target="_blank"
                                            rel="noreferrer"
                                            aria-label="Open this link"
                                            title="Open this link"
                                            className={buttonClass("secondary", "min-h-12 px-4")}
                                        >
                                            <ExternalLink aria-hidden className="size-4" />
                                        </a>
                                    )}
                                </div>
                            </Field>
                        )}
                    </div>
                </Panel>

                <Panel>
                    <Toggle
                        label="Make this the active résumé"
                        hint="The résumé buttons on the site open the active one. Turning this on replaces the current one."
                        checked={isActive}
                        onChange={setIsActive}
                    />
                </Panel>
            </div>

            <FormBar cancelHref="/admin/resume" saving={saving} saveLabel={isEdit ? "Save changes" : "Add résumé"} />
        </form>
    );
}
