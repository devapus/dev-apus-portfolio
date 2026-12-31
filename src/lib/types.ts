export interface Profile {
  name: string;
  handle: string;
  headline: string;
  location: string;
  timezone: string;
  availability: string;
  email: string;
  github: string;
  linkedin: string;
  telegram: string;
  summary: string;
  bio: string[];
  education: { title: string; institution: string; period: string }[];
  certifications: string[];
  introVideoUrl?: string;
  introVideoPosterUrl?: string;
  introVideoTitle?: string;
  introVideoDescription?: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  description?: string;
  skills: string[];
  sort: number;
  published?: boolean;
}

export type ProjectStatus =
  | "Live"
  | "Live · Client"
  | "In production"
  | "Private client"
  | "Private client work"
  | "Contract · 2025"
  | "Staging"
  | "Testnet"
  | "Pre-launch";

export interface Project {
  id: string;
  title: string;
  company: string;
  status: ProjectStatus;
  period: string;
  role: string;
  summary: string;
  highlights: string[];
  stack: string[];
  /** Legacy alias for liveUrl. */
  link?: string;
  imageUrl?: string;
  logoUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
  featured: boolean;
  sort: number;
  published?: boolean;
}

export interface Experience {
  id: string;
  role: string;
  /** Company / organisation (org kept as the stored field name). */
  org: string;
  type: string;
  /** YYYY-MM */
  startDate: string;
  /** YYYY-MM, or null/undefined for Present. */
  endDate?: string | null;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  detail?: string;
  stack: string[];
  sort: number;
  published?: boolean;
}

export interface PortfolioData {
  profile: Profile;
  skills: SkillGroup[];
  projects: Project[];
  experience: Experience[];
  source: "mongodb" | "seed";
}

export interface ExperiencePage {
  items: Experience[];
  total: number;
  nextCursor: string | null;
  hasMore: boolean;
}
