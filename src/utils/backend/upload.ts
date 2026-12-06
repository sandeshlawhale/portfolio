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
