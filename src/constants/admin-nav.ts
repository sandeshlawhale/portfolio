import { LayoutDashboard, Briefcase, FileText, FolderGit2, MessageSquareQuote, StickyNote } from "lucide-react";

// One word each so they fit the phone tab bar
export const adminNavItems = [
    { id: "dashboard", title: "Overview", icon: LayoutDashboard, href: "/admin" },
    { id: "projects", title: "Projects", icon: FolderGit2, href: "/admin/projects" },
    { id: "work", title: "Work", icon: Briefcase, href: "/admin/work" },
    { id: "resume", title: "Résumé", icon: FileText, href: "/admin/resume" },
    { id: "testimonials", title: "Reviews", icon: MessageSquareQuote, href: "/admin/testimonials" },
    { id: "notes", title: "Notes", icon: StickyNote, href: "/admin/notes" },
];
