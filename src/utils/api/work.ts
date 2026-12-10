import { getBaseUrl } from "./baseUrl";

const API_URL = getBaseUrl();

export const getAllWorks = async () => {
    const res = await fetch(`${API_URL}/api/works`, { cache: "no-store" });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.message || "Failed to fetch works");
    }
    return res.json();
};

export const getWorkById = async (id: string) => {
    const res = await fetch(`${API_URL}/api/works/${id}`, { cache: "no-store" });
    if (!res.ok) {
        return null;
    }
    const data = await res.json();
    return data.result;
};

export const createWork = async (workData: FormData) => {
    const res = await fetch(`${API_URL}/api/works`, {
        method: "POST",
        body: workData,
    });

    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to create work");
    }
    return res.json();
};

export const updateWork = async (id: string, workData: FormData) => {
    const res = await fetch(`${API_URL}/api/works/${id}`, {
        method: "PATCH",
        body: workData,
    });

    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to update work");
    }
    return res.json();
};

export const deleteWork = async (id: string) => {
    const res = await fetch(`${API_URL}/api/works/${id}`, {
        method: "DELETE",
    });

    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to delete work");
    }
    return res.json();
};
