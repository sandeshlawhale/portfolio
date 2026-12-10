export const getBaseUrl = () => {
    // In the browser, always call the site the page came from, so the admin's session cookie
    // goes along with the request (a different host or port wouldn't carry it).
    if (typeof window !== "undefined") {
        return "";
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (apiUrl && apiUrl !== "undefined") {
        return apiUrl;
    }

    // On the server
    if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
        return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
    }

    if (process.env.VERCEL_URL) {
        return `https://${process.env.VERCEL_URL}`;
    }

    return "http://localhost:5051";
};
