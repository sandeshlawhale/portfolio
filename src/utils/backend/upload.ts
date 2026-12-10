import cloudinary from "@/lib/cloudinary";

/** Uploads one image to Cloudinary and returns its https URL. */
export async function uploadImage(file: File): Promise<string> {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
        cloudinary.uploader
            .upload_stream({ resource_type: "image" }, (error, res) => {
                if (error) reject(error);
                else resolve(res as { secure_url: string });
            })
            .end(buffer);
    });
    return result.secure_url;
}

/** Uploads every non-empty file sent under `key` (e.g. several gallery images). */
export async function uploadImages(formData: FormData, key: string): Promise<string[]> {
    const files = formData.getAll(key).filter((f): f is File => f instanceof File && f.size > 0);
    return Promise.all(files.map(uploadImage));
}

/**
 * The Cloudinary public id inside an image URL, or null when the URL isn't an image in this site's
 * own Cloudinary account (so files hosted anywhere else are never touched).
 * e.g. https://res.cloudinary.com/<cloud>/image/upload/v1768304899/folder/abc.png → "folder/abc"
 */
export function cloudinaryPublicId(url: string, cloudName = process.env.CLOUDINARY_CLOUD_NAME): string | null {
    if (!cloudName || typeof url !== "string") return null;
    let u: URL;
    try {
        u = new URL(url);
    } catch {
        return null;
    }
    if (u.hostname !== "res.cloudinary.com") return null;
    const parts = u.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    if (parts[0] !== cloudName || parts[1] !== "image" || parts[2] !== "upload") return null;
    let rest = parts.slice(3);
    // Skip any transformation segments (e.g. "w_800,c_fill") and the version ("v1768304899")
    const v = rest.findIndex((p) => /^v\d+$/.test(p));
    if (v !== -1) rest = rest.slice(v + 1);
    else while (rest.length > 1 && /^[a-z]{1,3}_[^,]+(,[a-z]{1,3}_[^,]+)*$/.test(rest[0])) rest = rest.slice(1);
    if (rest.length === 0) return null;
    const id = rest.join("/").replace(/\.[a-z0-9]+$/i, "");
    return id || null;
}

/**
 * Deletes images from Cloudinary. Best effort: a failure is logged and never thrown,
 * so a saved change is never undone by a cleanup problem. URLs outside this account are skipped.
 */
export async function deleteImages(urls: string[]): Promise<void> {
    const ids = [...new Set(urls.map((u) => cloudinaryPublicId(u)).filter((id): id is string => !!id))];
    const results = await Promise.allSettled(
        ids.map((id) => cloudinary.uploader.destroy(id, { resource_type: "image", invalidate: true }))
    );
    results.forEach((r, i) => {
        if (r.status === "rejected") console.error(`Could not delete image ${ids[i]} from Cloudinary:`, r.reason);
        else if (r.value?.result !== "ok" && r.value?.result !== "not found")
            console.error(`Cloudinary did not delete image ${ids[i]}:`, r.value?.result);
    });
}
