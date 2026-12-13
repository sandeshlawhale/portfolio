import { getBaseUrl } from "./baseUrl";

const API_URL = getBaseUrl();

export interface AnalyticsEvent {
    type: "view" | "interaction";
    category: string;
    subCategory?: string;
    event?: string;
    metadata?: {
        device?: "desktop" | "tablet" | "mobile";
        browser?: string;
        os?: string;
    };
    duration?: number;
    visitorId?: string;
}

const VISITOR_KEY = "visitor_id";

/*
 * A random id kept in this browser, so the dashboard can count unique visitors. It says
 * nothing about who the person is. Someone who clears storage or switches browsers counts
 * as a new visitor. Returns undefined where storage is blocked.
 */
export const getVisitorId = (): string | undefined => {
    try {
        let id = localStorage.getItem(VISITOR_KEY);
        if (!id) {
            id = typeof crypto !== "undefined" && crypto.randomUUID
                ? crypto.randomUUID()
                : Math.random().toString(36).slice(2) + Date.now().toString(36);
            localStorage.setItem(VISITOR_KEY, id);
        }
        return id;
    } catch {
        return undefined;
    }
};

export const trackEvent = async (event: AnalyticsEvent) => {
    try {
        await fetch(`${API_URL}/api/analytics/track`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ ...event, visitorId: event.visitorId ?? getVisitorId() }),
        });
    } catch (error) {
        console.error("Failed to track event:", error);
    }
};

export const getAnalyticsStats = async (days = 7) => {
    const res = await fetch(`${API_URL}/api/analytics/stats?days=${days}`, {
        cache: "no-store",
    });
    if (!res.ok) {
        throw new Error("Failed to fetch analytics stats");
    }
    return res.json();
};

export const getDeviceType = (): "mobile" | "tablet" | "desktop" => {
    const ua = navigator.userAgent;
    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
        return "tablet";
    }
    if (
        /Mobile|iP(hone|od|ad)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(
            ua
        )
    ) {
        return "mobile";
    }
    return "desktop";
};
