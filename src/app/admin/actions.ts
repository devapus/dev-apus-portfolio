"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSession, destroySession, isAdmin, verifyCredentials } from "@/lib/auth";
import { deleteEntity, deleteMessage, getData, saveProfile, setMessageRead, upsertEntity } from "@/lib/db";
import type { ProjectStatus } from "@/lib/types";
import { isSupportedIntroVideoUrl, isSupportedPosterUrl } from "@/lib/video";

const STATUSES: ProjectStatus[] = [
  "Live", "Live · Client", "In production", "Private client",
  "Private client work", "Contract · 2025", "Staging", "Testnet", "Pre-launch",
];

function str(form: FormData, key: string, max = 2000): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function lines(form: FormData, key: string): string[] {
  return str(form, key, 8000)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 20);
}

function csv(form: FormData, key: string): string[] {
  return str(form, key, 2000)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 40);
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || `item-${Date.now()}`
  );
}

function num(form: FormData, key: string, fallback: number): number {
  const n = Number(str(form, key, 10));
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

function done(section: string, message: string): never {
  for (const path of ["/", "/projects", "/experience", "/about", "/contact", "/cv", "/admin"]) {
    revalidatePath(path);
  }
  redirect(`/admin?section=${section}&saved=${encodeURIComponent(message)}`);
}

function fail(section: string, message: string): never {
  redirect(`/admin?section=${section}&error=${encodeURIComponent(message)}`);
}

function urlField(
  form: FormData,
  key: string,
  section: string,
  label: string,
): string | undefined {
  const value = str(form, key, 800);
  if (!value) return undefined;
  if (!/^https?:\/\//.test(value) && !value.startsWith("/")) {
    fail(section, `${label} must start with http://, https:// or / (site path).`);
  }
  return value;
}

export async function loginAction(form: FormData): Promise<void> {
  const email = str(form, "email", 200);
  const password = str(form, "password", 500);
  if (!email || !password || !verifyCredentials(email, password)) {
    redirect("/admin/login?error=Invalid%20email%20or%20password");
  }
  await createSession();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

export async function saveProfileAction(form: FormData): Promise<void> {
  await requireAdmin();
  const { profile } = await getData();
  const name = str(form, "name", 120);
  const headline = str(form, "headline", 160);
  const email = str(form, "email", 200);
  if (!name || !headline || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    fail("profile", "Name, headline and a valid email are required.");
  }
  const clearIntroVideo = form.get("clearIntroVideo") === "on";
  const introVideoUrl = clearIntroVideo ? "" : str(form, "introVideoUrl", 1000);
  const introVideoPosterUrl = clearIntroVideo
    ? ""
    : str(form, "introVideoPosterUrl", 1000);
  if (introVideoUrl && !isSupportedIntroVideoUrl(introVideoUrl)) {
    fail(
      "profile",
      "Intro video must be a YouTube, Vimeo, MP4 or WebM link. Leave it blank to show the infographic cover.",
    );
  }
  if (!isSupportedPosterUrl(introVideoPosterUrl)) {
    fail("profile", "Intro video poster must start with http://, https:// or / for a site path.");
  }
  await saveProfile({
    ...profile,
    name,
    handle: str(form, "handle", 60) || profile.handle,
    headline,
    location: str(form, "location", 120),
    timezone: str(form, "timezone", 60),
    availability: str(form, "availability", 240),
    email,
    github: str(form, "github", 300),
    linkedin: str(form, "linkedinUrl", 300) || str(form, "linkedin", 300),
    telegram: str(form, "telegram", 300),
    linkedinUrl: urlField(form, "linkedinUrl", "profile", "LinkedIn URL") || str(form, "linkedin", 300),
    xUrl: urlField(form, "xUrl", "profile", "X URL") || "",
    substackUrl: urlField(form, "substackUrl", "profile", "Substack URL") || "",
    instagramUrl: urlField(form, "instagramUrl", "profile", "Instagram URL") || "",
    summary: str(form, "summary", 2000),
    introVideoUrl,
    introVideoPosterUrl,
    introVideoTitle: str(form, "introVideoTitle", 120) || "Meet Me In 2 Minutes",
    introVideoDescription:
      str(form, "introVideoDescription", 500) ||
      "A short introduction to my work, my stack and the products I have helped ship.",
    bio: str(form, "bio", 8000).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
    certifications: lines(form, "certifications"),
    education: lines(form, "education")
      .map((line) => {
        const [title, institution, period] = line.split("|").map((p) => p.trim());
        return { title: title || "", institution: institution || "", period: period || "" };
      })
      .filter((e) => e.title),
  });
  done(
    "profile",
    clearIntroVideo
      ? "Profile saved. The intro video was removed and the infographic cover is showing."
      : "Profile saved. The site, intro video section and CV now use the new details.",
  );
}

export async function saveProjectAction(form: FormData): Promise<void> {
  await requireAdmin();
  const title = str(form, "title", 200);
  const summary = str(form, "summary", 2000);
  if (!title || !summary) fail("projects", "Project title and summary are required.");
  const statusRaw = str(form, "status", 60) as ProjectStatus;
  const liveUrl =
    urlField(form, "liveUrl", "projects", "Live URL") ||
    urlField(form, "link", "projects", "Project link");
  const id = str(form, "id", 80) || slugify(title);
  await upsertEntity("projects", {
    id,
    title,
    company: str(form, "company", 160) || title,
    status: STATUSES.includes(statusRaw) ? statusRaw : "Private client",
    period: str(form, "period", 80),
    role: str(form, "role", 160),
    summary,
    highlights: lines(form, "highlights"),
    stack: csv(form, "stack"),
    imageUrl: urlField(form, "imageUrl", "projects", "Cover image URL"),
    logoUrl: urlField(form, "logoUrl", "projects", "Logo URL"),
    liveUrl,
    link: liveUrl,
    repoUrl: urlField(form, "repoUrl", "projects", "Repository URL"),
    featured: form.get("featured") === "on",
    published: form.get("published") === "on",
    sort: num(form, "sort", 99),
  });
  done("projects", `Project “${title}” saved.`);
}

export async function saveExperienceAction(form: FormData): Promise<void> {
  await requireAdmin();
  const role = str(form, "role", 200);
  const org = str(form, "org", 200);
  if (!role || !org) fail("experience", "Role and organisation are required.");
  const id = str(form, "id", 80) || slugify(`${role}-${org}`);
  const startDate = str(form, "startDate", 20);
  const endDate = str(form, "endDate", 20);
  if (startDate && !/^\d{4}-\d{2}$/.test(startDate)) {
    fail("experience", "Start date must be YYYY-MM.");
  }
  if (endDate && !/^\d{4}-\d{2}$/.test(endDate)) {
    fail("experience", "End date must be YYYY-MM, or blank for Present.");
  }
  const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const fmt = (d: string) =>
    d ? `${MON[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : "Present";
  await upsertEntity("experience", {
    id,
    role,
    org,
    type: str(form, "type", 60) || "Role",
    startDate: startDate || "2024-01",
    endDate: endDate || null,
    period: str(form, "period", 80) || `${fmt(startDate)} to ${fmt(endDate)}`,
    location: str(form, "location", 120),
    summary: str(form, "summary", 2000),
    highlights: lines(form, "highlights"),
    detail: str(form, "detail", 4000),
    stack: csv(form, "stack"),
    published: form.get("published") === "on",
    sort: num(form, "sort", 99),
  });
  done("experience", `Experience “${role}” saved.`);
}

export async function saveSkillAction(form: FormData): Promise<void> {
  await requireAdmin();
  const category = str(form, "category", 120);
  const skills = csv(form, "skills");
  if (!category || skills.length === 0) {
    fail("skills", "Category and at least one skill are required.");
  }
  const id = str(form, "id", 80) || slugify(category);
  await upsertEntity("skills", {
    id,
    category,
    description: str(form, "description", 400),
    skills,
    published: form.get("published") === "on",
    sort: num(form, "sort", 99),
  });
  done("skills", `Skill group “${category}” saved.`);
}

export async function savePrincipleAction(form: FormData): Promise<void> {
  await requireAdmin();
  const quote = str(form, "quote", 1000);
  const label = str(form, "label", 160);
  if (!quote || !label) fail("principles", "Principle quote and label are required.");
  const id = str(form, "id", 80) || slugify(label);
  await upsertEntity("principles", {
    id,
    quote,
    label,
    published: form.get("published") === "on",
    sort: num(form, "sort", 99),
  });
  done("principles", `Principle "${label}" saved.`);
}

export async function messageReadAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = str(form, "id", 120);
  if (!id) fail("messages", "Message not found.");
  await setMessageRead(id, form.get("read") === "1");
  done("messages", form.get("read") === "1" ? "Message marked as read." : "Message marked as unread.");
}

export async function messageDeleteAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = str(form, "id", 120);
  if (!id) fail("messages", "Message not found.");
  await deleteMessage(id);
  done("messages", "Message deleted.");
}

export async function deleteAction(form: FormData): Promise<void> {
  await requireAdmin();
  const collection = str(form, "collection", 40);
  const id = str(form, "deleteId", 80) || str(form, "id", 80);
  if (!["projects", "experience", "skills", "principles"].includes(collection) || !id) {
    fail("overview", "Nothing to delete.");
  }
  await deleteEntity(collection as "projects" | "experience" | "skills" | "principles", id);
  done(collection, "Entry deleted.");
}
