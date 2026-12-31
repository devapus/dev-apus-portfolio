import { MongoClient, type Db } from "mongodb";
import { seedExperience, seedProfile, seedProjects, seedSkills } from "./seed";
import type { Experience, ExperiencePage, PortfolioData, Profile, Project, SkillGroup } from "./types";

/**
 * Data layer.
 * - With MONGODB_URI set: MongoDB collections profile/projects/experience/skills,
 *   seeded from src/lib/seed.ts on first read when empty.
 * - Without it: in-memory store seeded the same way, so the public site, admin
 *   and CV all work for preview; edits reset when the server restarts.
 */

type Store = {
  profile: Profile;
  skills: SkillGroup[];
  projects: Project[];
  experience: Experience[];
};

const globalStore = globalThis as unknown as {
  __portfolioMemory?: Store;
  __mongoClient?: Promise<MongoClient>;
};

function memoryStore(): Store {
  if (!globalStore.__portfolioMemory) {
    globalStore.__portfolioMemory = structuredClone({
      profile: seedProfile,
      skills: seedSkills,
      projects: seedProjects,
      experience: seedExperience,
    });
  }
  return globalStore.__portfolioMemory;
}

export function mongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (!globalStore.__mongoClient) {
    globalStore.__mongoClient = new MongoClient(uri).connect();
  }
  const client = await globalStore.__mongoClient;
  return client.db(process.env.MONGODB_DB || "dev_apus_portfolio");
}

function strip<T extends Record<string, unknown>>(doc: T): T {
  const { _id, ...rest } = doc;
  void _id;
  return rest as T;
}

async function mongoData(): Promise<Store> {
  const db = await getDb();
  const [profileDoc, skills, projects, experience] = await Promise.all([
    db.collection("profile").findOne({ _id: "main" as never }),
    db.collection("skills").find({}).sort({ sort: 1 }).toArray(),
    db.collection("projects").find({}).sort({ sort: 1 }).toArray(),
    db.collection("experience").find({}).sort({ sort: 1 }).toArray(),
  ]);

  if (!profileDoc && skills.length === 0 && projects.length === 0 && experience.length === 0) {
    await Promise.all([
      db.collection("profile").insertOne({ _id: "main" as never, ...seedProfile }),
      db.collection("skills").insertMany(seedSkills.map((s) => ({ ...s }))),
      db.collection("projects").insertMany(seedProjects.map((p) => ({ ...p }))),
      db.collection("experience").insertMany(seedExperience.map((e) => ({ ...e }))),
    ]);
    return structuredClone({
      profile: seedProfile,
      skills: seedSkills,
      projects: seedProjects,
      experience: seedExperience,
    });
  }

  return {
    profile: normalizeProfile(
      profileDoc ? (strip(profileDoc) as unknown as Profile) : seedProfile,
    ),
    skills: skills.map((d) => normalizeSkill(strip(d) as unknown as SkillGroup)),
    projects: projects.map((d) => normalizeProject(strip(d) as unknown as Project)),
    experience: experience.map((d) => normalizeExperience(strip(d) as unknown as Experience)),
  };
}

export async function getData(): Promise<PortfolioData> {
  if (mongoConfigured()) {
    try {
      const data = await mongoData();
      return { ...data, source: "mongodb" };
    } catch {
      // Database unreachable: serve seed content rather than a broken page.
      const data = memoryStore();
      return { ...structuredClone(data), source: "seed" };
    }
  }
  const data = structuredClone(memoryStore());
  return { ...data, profile: normalizeProfile(data.profile), source: "seed" };
}


/** Fill defaults for documents written before a field existed. */
function normalizeProfile(profile: Profile): Profile {
  return {
    ...seedProfile,
    ...profile,
    introVideoUrl: profile.introVideoUrl || "",
    introVideoPosterUrl: profile.introVideoPosterUrl || "",
    introVideoTitle: profile.introVideoTitle || seedProfile.introVideoTitle,
    introVideoDescription:
      profile.introVideoDescription || seedProfile.introVideoDescription,
  };
}
function normalizeProject(p: Project): Project {
  return {
    ...p,
    company: p.company || p.title,
    liveUrl: p.liveUrl || p.link || undefined,
    link: p.link || p.liveUrl || undefined,
    published: p.published !== false,
  };
}
function normalizeExperience(e: Experience): Experience {
  return {
    ...e,
    type: e.type || "Role",
    startDate: e.startDate || "2024-01",
    endDate: e.endDate ?? null,
    published: e.published !== false,
  };
}
function normalizeSkill(g: SkillGroup): SkillGroup {
  return { ...g, published: g.published !== false };
}

export function experienceYear(e: Experience): number {
  const y = Number((e.startDate || "").slice(0, 4));
  return Number.isFinite(y) && y > 0 ? y : 0;
}
export function matchesYear(e: Experience, year: string): boolean {
  if (!year || year === "all") return true;
  if (year === "earlier") return experienceYear(e) < 2024;
  return experienceYear(e) === Number(year);
}

function encodeCursor(offset: number): string {
  return Buffer.from(JSON.stringify({ o: offset })).toString("base64url");
}
function decodeCursor(cursor: string | null): number {
  if (!cursor) return 0;
  try {
    const { o } = JSON.parse(Buffer.from(cursor, "base64url").toString());
    return typeof o === "number" && o >= 0 ? Math.trunc(o) : 0;
  } catch {
    return 0;
  }
}

/**
 * Server-paginated experience (recent-first by sort order).
 * Homepage loads the first batch only; Show More follows nextCursor.
 * Year filter: "all" | "2026" | "2025" | "2024" | "earlier".
 * With MongoDB this is a real skip/limit query, 500 rows never load at once.
 */
export async function getExperiencePage(opts: {
  limit?: number;
  cursor?: string | null;
  year?: string;
}): Promise<ExperiencePage> {
  const limit = Math.min(24, Math.max(1, Math.trunc(opts.limit || 3)));
  const offset = decodeCursor(opts.cursor || null);
  const year = opts.year || "all";

  if (mongoConfigured()) {
    try {
      await mongoData(); // ensures first-run seeding
      const db = await getDb();
      const filter: Record<string, unknown> = { published: { $ne: false } };
      if (year === "earlier") filter.startDate = { $lt: "2024" };
      else if (year !== "all") filter.startDate = { $regex: `^${year}-` };
      const col = db.collection("experience");
      const [total, docs] = await Promise.all([
        col.countDocuments(filter),
        col.find(filter).sort({ sort: 1 }).skip(offset).limit(limit + 1).toArray(),
      ]);
      const items = docs.slice(0, limit).map((d) => normalizeExperience(strip(d) as unknown as Experience));
      const hasMore = docs.length > limit;
      return { items, total, hasMore, nextCursor: hasMore ? encodeCursor(offset + limit) : null };
    } catch {
      // fall through to memory/seed
    }
  }
  const all = memoryStore().experience
    .filter((e) => e.published !== false && matchesYear(e, year))
    .sort((a, b) => a.sort - b.sort);
  const items = structuredClone(all.slice(offset, offset + limit));
  const hasMore = offset + limit < all.length;
  return { items, total: all.length, hasMore, nextCursor: hasMore ? encodeCursor(offset + limit) : null };
}

export async function saveProfile(profileInput: Profile): Promise<void> {
  const profile = normalizeProfile(profileInput);
  if (mongoConfigured()) {
    const db = await getDb();
    await db
      .collection("profile")
      .replaceOne({ _id: "main" as never }, { _id: "main" as never, ...profile }, { upsert: true });
  } else {
    memoryStore().profile = profile;
  }
}

type CollectionName = "projects" | "experience" | "skills";
type Entity = Project | Experience | SkillGroup;

export async function upsertEntity(collection: CollectionName, entity: Entity): Promise<void> {
  if (mongoConfigured()) {
    const db = await getDb();
    await db
      .collection(collection)
      .replaceOne({ id: entity.id }, { ...entity }, { upsert: true });
  } else {
    const store = memoryStore();
    const list = store[collection] as Entity[];
    const idx = list.findIndex((e) => e.id === entity.id);
    if (idx >= 0) list[idx] = entity;
    else list.push(entity);
    list.sort((a, b) => a.sort - b.sort);
  }
}

export async function deleteEntity(collection: CollectionName, id: string): Promise<void> {
  if (mongoConfigured()) {
    const db = await getDb();
    await db.collection(collection).deleteOne({ id });
  } else {
    const store = memoryStore();
    const list = store[collection] as Entity[];
    const idx = list.findIndex((e) => e.id === id);
    if (idx >= 0) list.splice(idx, 1);
  }
}
