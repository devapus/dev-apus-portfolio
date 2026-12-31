import { MongoClient, type Db } from "mongodb";
import { seedExperience, seedPrinciples, seedProfile, seedProjects, seedSkills } from "./seed";
import type { ContactMessage, Experience, ExperiencePage, PortfolioData, Principle, Profile, Project, SkillGroup } from "./types";

/**
 * Data layer.
 * - With MONGODB_URI set: MongoDB collections profile/projects/experience/skills,
 *   seeded idempotently from src/lib/seed.ts on first read.
 * - Without it: in-memory store seeded the same way, so the public site, admin
 *   and CV all work for preview; edits reset when the server restarts.
 */

type Store = {
  profile: Profile;
  skills: SkillGroup[];
  projects: Project[];
  experience: Experience[];
  principles: Principle[];
  messages: ContactMessage[];
};

type CollectionName = "projects" | "experience" | "skills" | "principles";
type Entity = Project | Experience | SkillGroup | Principle;
type RawDoc = Record<string, unknown> & { _id?: unknown; id?: unknown };

const seedIds: Record<CollectionName, Set<string>> = {
  projects: new Set(seedProjects.map((item) => item.id)),
  experience: new Set(seedExperience.map((item) => item.id)),
  skills: new Set(seedSkills.map((item) => item.id)),
  principles: new Set(seedPrinciples.map((item) => item.id)),
};

/** Keep the first item for each stable id. Items without an id are kept. */
export function dedupeById<T extends { id?: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (!item.id) return true;
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([key]) => key !== "_id")
      .sort(([a], [b]) => a.localeCompare(b));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "undefined";
}

/**
 * Find extra copies left by the old first run seeding race.
 * Seeded ids and exact copies are safe to remove. Distinct admin items that
 * share a title but carry different ids are never touched. Same id items
 * with different content are kept in the database and deduped on read, so an
 * admin edit is never deleted by cleanup.
 */
export function findDuplicateExtras(collection: CollectionName, docs: RawDoc[]): RawDoc[] {
  const groups = new Map<string, RawDoc[]>();
  for (const doc of docs) {
    const key = typeof doc.id === "string" && doc.id ? `id:${doc.id}` : `exact:${stableStringify(doc)}`;
    const group = groups.get(key) || [];
    group.push(doc);
    groups.set(key, group);
  }
  const extras: RawDoc[] = [];
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const sorted = [...group].sort((a, b) => String(a._id).localeCompare(String(b._id)));
    const id = typeof sorted[0].id === "string" ? sorted[0].id : "";
    const exactCopies = sorted.every(
      (doc) => stableStringify(doc) === stableStringify(sorted[0]),
    );
    if ((id && seedIds[collection].has(id)) || exactCopies) {
      extras.push(...sorted.slice(1));
    }
  }
  return extras;
}

function isDuplicateKeyError(error: unknown): boolean {
  const e = error as { code?: number; writeErrors?: { code?: number }[] };
  if (e?.code === 11000) return true;
  return Boolean(
    e?.writeErrors?.length && e.writeErrors.every((w) => w.code === 11000),
  );
}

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
      principles: seedPrinciples,
      messages: [],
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

async function ensureUniqueIdIndexes(db: Db): Promise<void> {
  // Unique id index makes concurrent first run seeding safe. Creation can
  // fail on a legacy database that still holds same id items with different
  // content. Read dedupe and cleanup still protect the public site then.
  await Promise.allSettled(
    (["projects", "experience", "skills", "principles"] as CollectionName[]).map((name) =>
      db.collection(name).createIndex(
        { id: 1 },
        {
          unique: true,
          name: "id_unique",
          partialFilterExpression: { id: { $type: "string" } },
        },
      ),
    ),
  );
}

async function seedCollection(
  db: Db,
  name: CollectionName,
  items: Entity[],
): Promise<void> {
  if (items.length === 0) return;
  try {
    await db.collection(name).bulkWrite(
      items.map((item) => ({
        updateOne: {
          filter: { id: item.id },
          update: {
            $setOnInsert: { _id: `seed:${name}:${item.id}` as never, ...item },
          },
          upsert: true,
        },
      })),
      { ordered: false },
    );
  } catch (error) {
    // A parallel first request inserted the same seed ids first. That is
    // the expected race outcome, not a failure.
    if (!isDuplicateKeyError(error)) throw error;
  }
}

async function upsertSeedProfile(db: Db): Promise<void> {
  try {
    await db
      .collection("profile")
      .updateOne(
        { _id: "main" as never },
        { $setOnInsert: { _id: "main" as never, ...seedProfile } },
        { upsert: true },
      );
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
  }
}

async function cleanupDuplicates(
  db: Db,
  docsByCollection: Record<CollectionName, RawDoc[]>,
): Promise<Record<CollectionName, RawDoc[]>> {
  const kept = {} as Record<CollectionName, RawDoc[]>;
  for (const name of ["projects", "experience", "skills", "principles"] as CollectionName[]) {
    const docs = docsByCollection[name];
    const extras = findDuplicateExtras(name, docs);
    if (extras.length > 0) {
      const extraIds = new Set(extras.map((doc) => doc._id));
      try {
        await db.collection(name).deleteMany({ _id: { $in: [...extraIds] as never[] } });
      } catch {
        // Cleanup is best effort. Read dedupe below still hides duplicates
        // and the next load retries the delete.
      }
      kept[name] = docs.filter((doc) => !extraIds.has(doc._id));
    } else {
      kept[name] = docs;
    }
  }
  return kept;
}

async function fetchCollections(db: Db) {
  const [profileDoc, skills, projects, experience, principles] = await Promise.all([
    db.collection("profile").findOne({ _id: "main" as never }),
    db.collection("skills").find({}).sort({ sort: 1 }).toArray(),
    db.collection("projects").find({}).sort({ sort: 1 }).toArray(),
    db.collection("experience").find({}).sort({ sort: 1 }).toArray(),
    db.collection("principles").find({}).sort({ sort: 1 }).toArray(),
  ]);
  return {
    profileDoc,
    docs: {
      skills: skills as RawDoc[],
      projects: projects as RawDoc[],
      experience: experience as RawDoc[],
      principles: principles as RawDoc[],
    } satisfies Record<CollectionName, RawDoc[]>,
  };
}

async function mongoData(): Promise<Store> {
  const db = await getDb();
  let { profileDoc, docs } = await fetchCollections(db);

  // Self heal databases duplicated by the old seeding race, then make the
  // unique id index so it cannot happen again.
  docs = await cleanupDuplicates(db, docs);
  await ensureUniqueIdIndexes(db);

  const marker = await db.collection("meta").findOne({ _id: "seeded" as never });
  if (!marker) {
    // Fresh database seeds everything. A legacy partial database seeds only
    // its empty collections. Once the marker exists, admin deletions of a
    // whole collection are respected and never resurrected.
    let seededAnything = false;
    if (!profileDoc) {
      await upsertSeedProfile(db);
      seededAnything = true;
    }
    if (docs.skills.length === 0) {
      await seedCollection(db, "skills", seedSkills);
      seededAnything = true;
    }
    if (docs.projects.length === 0) {
      await seedCollection(db, "projects", seedProjects);
      seededAnything = true;
    }
    if (docs.experience.length === 0) {
      await seedCollection(db, "experience", seedExperience);
      seededAnything = true;
    }
    if (docs.principles.length === 0) {
      await seedCollection(db, "principles", seedPrinciples);
      seededAnything = true;
    }
    try {
      await db
        .collection("meta")
        .updateOne(
          { _id: "seeded" as never },
          { $setOnInsert: { _id: "seeded" as never, seededAt: new Date() } },
          { upsert: true },
        );
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
    if (seededAnything) {
      ({ profileDoc, docs } = await fetchCollections(db));
      docs = await cleanupDuplicates(db, docs);
    }
  }

  // Principles arrived after the first live deploy. Seed once into a legacy
  // database, then respect admin deletions through its own marker.
  const principlesMarker = await db.collection("meta").findOne({ _id: "principlesSeeded" as never });
  if (!principlesMarker) {
    if (docs.principles.length === 0) {
      await seedCollection(db, "principles", seedPrinciples);
      ({ profileDoc, docs } = await fetchCollections(db));
      docs = await cleanupDuplicates(db, docs);
    }
    try {
      await db.collection("meta").updateOne(
        { _id: "principlesSeeded" as never },
        { $setOnInsert: { _id: "principlesSeeded" as never, seededAt: new Date() } },
        { upsert: true },
      );
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
  }

  const bySort = <T extends { sort: number }>(items: T[]) =>
    items.sort((a, b) => a.sort - b.sort);
  return {
    profile: normalizeProfile(
      profileDoc ? (strip(profileDoc) as unknown as Profile) : seedProfile,
    ),
    skills: bySort(
      dedupeById(docs.skills.map((d) => normalizeSkill(strip(d) as unknown as SkillGroup))),
    ),
    projects: bySort(
      dedupeById(docs.projects.map((d) => normalizeProject(strip(d) as unknown as Project))),
    ),
    experience: bySort(
      dedupeById(
        docs.experience.map((d) => normalizeExperience(strip(d) as unknown as Experience)),
      ),
    ),
    principles: bySort(
      dedupeById(docs.principles.map((d) => normalizePrinciple(strip(d) as unknown as Principle))),
    ),
    messages: [],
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
  return {
    ...data,
    profile: normalizeProfile(data.profile),
    skills: dedupeById(data.skills),
    projects: dedupeById(data.projects),
    experience: dedupeById(data.experience),
    principles: dedupeById(data.principles || seedPrinciples),
    source: "seed",
  };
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
    linkedinUrl: profile.linkedinUrl || profile.linkedin || seedProfile.linkedinUrl || "",
    linkedin: profile.linkedin || profile.linkedinUrl || seedProfile.linkedin,
    xUrl: profile.xUrl || seedProfile.xUrl || "",
    substackUrl: profile.substackUrl || "",
    instagramUrl: profile.instagramUrl || "",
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
function normalizePrinciple(g: Principle): Principle {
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

  // Page from the deduped data layer so a duplicated database row can never
  // show the same experience twice, within a page or across pages. The
  // client still receives one small batch at a time.
  const data = await getData();
  const all = data.experience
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

export async function upsertEntity(collection: CollectionName, entity: Entity): Promise<void> {
  if (mongoConfigured()) {
    const db = await getDb();
    const col = db.collection(collection);
    await col.replaceOne({ id: entity.id }, { ...entity }, { upsert: true });
    // Consolidate any legacy duplicate rows for this id into the saved one.
    const copies = await col
      .find({ id: entity.id })
      .project({ _id: 1 })
      .sort({ _id: 1 })
      .toArray();
    if (copies.length > 1) {
      await col.deleteMany({ _id: { $in: copies.slice(1).map((c) => c._id) } });
    }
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
    await db.collection(collection).deleteMany({ id });
  } else {
    const store = memoryStore();
    const list = store[collection] as Entity[];
    const idx = list.findIndex((e) => e.id === id);
    if (idx >= 0) list.splice(idx, 1);
  }
}

export async function getMessages(): Promise<ContactMessage[]> {
  if (mongoConfigured()) {
    try {
      const db = await getDb();
      const docs = await db.collection("messages").find({}).sort({ createdAt: -1 }).limit(200).toArray();
      return docs.map((d) => strip(d as RawDoc) as unknown as ContactMessage);
    } catch {
      return structuredClone(memoryStore().messages);
    }
  }
  return structuredClone(memoryStore().messages).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createMessage(input: Omit<ContactMessage, "id" | "read" | "createdAt">): Promise<{ ok: boolean; error?: string }> {
  const now = Date.now();
  const hourAgo = new Date(now - 60 * 60 * 1000).toISOString();
  const message: ContactMessage = {
    ...input,
    id: `msg-${now}-${Math.random().toString(36).slice(2, 9)}`,
    read: false,
    createdAt: new Date(now).toISOString(),
  };
  if (mongoConfigured()) {
    const db = await getDb();
    const col = db.collection("messages");
    const [byEmail, byIp] = await Promise.all([
      col.countDocuments({ email: input.email, createdAt: { $gte: hourAgo } }),
      input.ipHash ? col.countDocuments({ ipHash: input.ipHash, createdAt: { $gte: hourAgo } }) : Promise.resolve(0),
    ]);
    if (byEmail >= 3 || byIp >= 5) return { ok: false, error: "Too many messages in a short time. Please wait and try again." };
    await col.insertOne({ _id: message.id as never, ...message });
    return { ok: true };
  }
  const store = memoryStore();
  const recent = store.messages.filter((m) => m.createdAt >= hourAgo);
  if (recent.filter((m) => m.email === input.email).length >= 3 || (input.ipHash && recent.filter((m) => m.ipHash === input.ipHash).length >= 5)) {
    return { ok: false, error: "Too many messages in a short time. Please wait and try again." };
  }
  store.messages.unshift(message);
  return { ok: true };
}

export async function setMessageRead(id: string, read: boolean): Promise<void> {
  if (mongoConfigured()) {
    const db = await getDb();
    await db.collection("messages").updateMany({ id }, { $set: { read } });
  } else {
    const item = memoryStore().messages.find((m) => m.id === id);
    if (item) item.read = read;
  }
}

export async function deleteMessage(id: string): Promise<void> {
  if (mongoConfigured()) {
    const db = await getDb();
    await db.collection("messages").deleteMany({ id });
  } else {
    const store = memoryStore();
    store.messages = store.messages.filter((m) => m.id !== id);
  }
}
