import { StaticImageData } from "next/image";

export interface OtherLink {
  label: string;
  url: string;
  _id?: string;
}

export interface QuickInfo {
  role?: string;
  date?: string;
  team?: string;
  company?: string;
  status?: string;
}

export interface Links {
  github?: string;
  live?: string;
  other?: OtherLink[];
}

export interface Project {
  _id: string;
  name: string;
  slug?: string;
  image?: string | StaticImageData;
  shortDescription: string;
  description: string; // Rich Text HTML string
  techStack: string[];
  featured?: boolean;
  draft?: boolean;
  category?: string;
  quickInfo: QuickInfo;
  links: Links;
  // Case study (rich text HTML)
  challenge?: string;
  approach?: string;
  outcome?: string;
  gallery?: string[];
  testimonial?: string | null; // Testimonial _id
  createdAt?: string;
  updatedAt?: string;
}

export interface SidebarProps {
  sidebarTitle: string;
  projects: Project[];
  searchSlug: string | null;
  setSearchSlug: (slug: string | null) => void;
}

export interface SidebarCardProps {
  project: Project;
  setSearchSlug: (project: string | null) => void;
  searchSlug?: string | null;
}

export type SearchItem = {
  title: string;
  content: string;
  href: string;
};

export interface Work {
  _id: string;
  company: {
    name: string;
    logo?: string;
    website?: string;
  };
  role: string;
  status: string;
  location: {
    type: string;
    city: string;
  };
  duration: {
    start: string;
    end?: string;
  };
  technologies: string[];
  responsibilities: string[];
}

export interface Testimonial {
  _id: string;
  name: string;
  message: string;
  company?: string;
  role?: string;
  linkedinUrl?: string;
  image?: string;
  isFeatured?: boolean;
}
