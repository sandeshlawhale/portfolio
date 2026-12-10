import { getBaseUrl } from "./baseUrl";

const API_URL = getBaseUrl();

export const getAllResumes = async () => {
    const res = await fetch(`${API_URL}/api/resumes`, {
        cache: "no-store",
    });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.message || "Failed to fetch resumes");
    }
    return res.json();
};

export const getResumeById = async (id: string) => {
    const res = await fetch(`${API_URL}/api/resumes/${id}`, {
        cache: "no-store",
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to fetch resume");
    }
    return res.json();
};

export const createResume = async (formData: FormData) => {
    const res = await fetch(`${API_URL}/api/resumes`, {
        method: "POST",
        body: formData,
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create resume");
    }
    return res.json();
};

export const updateResume = async (id: string, formData: FormData) => {
    const res = await fetch(`${API_URL}/api/resumes/${id}`, {
        method: "PATCH",
        body: formData,
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to update resume");
    }
    return res.json();
};

export const deleteResume = async (id: string) => {
    const res = await fetch(`${API_URL}/api/resumes/${id}`, {
        method: "DELETE",
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to delete resume");
    }
    return res.json();
};

export const getActiveResume = async () => {
    const res = await fetch(`${API_URL}/api/resumes/active`, { cache: "no-store" });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.message || "Failed to fetch active resume");
    }
    return res.json();
};
