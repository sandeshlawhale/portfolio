import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Project from "@/models/Project";
import { uploadImage, uploadImages } from "@/utils/backend/upload";
import { slugify } from "@/utils/slug";
import { verifyAdmin, createErrorResponse } from "@/utils/backend/auth";

export async function GET(req: NextRequest) {
    try {
        await connectDB();
        const { searchParams } = new URL(req.url);
        const limit = parseInt(searchParams.get("limit") || "0");
        const draft = searchParams.get("draft");

        const query: Record<string, unknown> = {};
        if (draft !== null) {
            query.draft = draft === "true";
        }

        const projects = await Project.find(query)
            .sort({ featured: -1, createdAt: -1 })
            .limit(limit);

        return NextResponse.json({
            success: true,
            message: "Projects fetched successfully",
            result: projects,
        });
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        console.error("Error fetching projects:", errorMessage);
        return NextResponse.json(
            { success: false, message: "Server error while fetching projects", error: errorMessage },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const auth = await verifyAdmin();
        if (auth.error) {
            return createErrorResponse(auth.error, auth.status!);
        }

        await connectDB();

        const formData = await req.formData();
        const name = formData.get("name") as string;
        const shortDescription = formData.get("shortDescription") as string;
        const category = formData.get("category") as string;
        const draftStr = formData.get("draft") as string;
        const featuredStr = formData.get("featured") as string;
        const file = formData.get("image") as File | null;

        // Description parsing (string or array)
        let description = "";
        const rawDescription = formData.get("description") as string;
        if (rawDescription) {
            try {
                const parsed = JSON.parse(rawDescription);
                if (Array.isArray(parsed)) {
                    description = parsed.join("");
                } else {
                    description = parsed;
                }
            } catch {
                description = rawDescription;
            }
        }

        // TechStack parsing
        const techStackStr = (formData.get("techStack") || formData.get("techstack")) as string;
        const techStack = techStackStr ? JSON.parse(techStackStr) : [];

        // QuickInfo parsing
        const quickInfoStr = formData.get("quickInfo") as string;
        let quickInfo = quickInfoStr ? JSON.parse(quickInfoStr) : {};
        if (!quickInfoStr) {
            quickInfo = {
                role: (formData.get("role") || "") as string,
                date: (formData.get("timeline") || formData.get("date") || "") as string,
                team: (formData.get("team") || "Solo") as string,
                company: (formData.get("company") || "") as string,
                status: (formData.get("status") || "Completed") as string,
            };
        }

        // Links parsing
        const linksStr = formData.get("links") as string;
        let links = linksStr ? JSON.parse(linksStr) : {};
        if (!linksStr) {
            links = {
                github: (formData.get("gitlink") || formData.get("github") || "") as string,
                live: (formData.get("demoLink") || formData.get("live") || "") as string,
                other: formData.get("otherLink") ? JSON.parse(formData.get("otherLink") as string) : [],
            };
        }

        const imageUrl = file && file.size > 0 ? await uploadImage(file) : "";

        // Case study
        const text = (key: string) => ((formData.get(key) as string) || "").trim();
        const galleryStr = formData.get("gallery") as string;
        const gallery = [...(galleryStr ? JSON.parse(galleryStr) : []), ...(await uploadImages(formData, "galleryFiles"))];
        const testimonial = text("testimonial") || null;

        const draft = draftStr === "true";
        const featured = featuredStr === "true";

        const slug = slugify(text("slug") || name);
        if (await Project.exists({ slug })) {
            return NextResponse.json(
                { success: false, message: `Another project already uses the URL slug "${slug}"` },
                { status: 409 }
            );
        }

        const data = {
            name,
            slug,
            image: imageUrl,
            shortDescription,
            description,
            techStack,
            featured,
            draft,
            category,
            quickInfo,
            links,
            challenge: text("challenge"),
            approach: text("approach"),
            outcome: text("outcome"),
            gallery,
            testimonial,
        };

        const project = await Project.create(data);

        return NextResponse.json(
            { success: true, message: "Project created successfully", result: project },
            { status: 201 }
        );
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        console.error("Error adding project:", errorMessage);
        return NextResponse.json(
            { success: false, message: "Server error while adding project", error: errorMessage },
            { status: 500 }
        );
    }
}
