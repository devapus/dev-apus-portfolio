import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Briefcase, Database, Download, FolderGit2, Inbox, LayoutDashboard, LogOut,
  Mail, Plus, Save, Search, Sparkles, Trash2, User, Wrench,
} from "lucide-react";
import Header from "@/components/Header";
import DeleteButton from "@/components/DeleteButton";
import { isAdmin } from "@/lib/auth";
import { getData, getMessages, mongoConfigured } from "@/lib/db";
import type { Experience, Principle, Project, SkillGroup } from "@/lib/types";
import {
  logoutAction, messageDeleteAction, messageReadAction, saveExperienceAction,
  savePrincipleAction, saveProfileAction, saveProjectAction, saveSkillAction,
} from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };

const SECTIONS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "principles", label: "How I Work", icon: Sparkles },
  { id: "messages", label: "Messages", icon: Inbox },
  { id: "profile", label: "Profile & bio", icon: User },
] as const;

const STATUSES = ["Live", "Live · Client", "In production", "Private client", "Private client work", "Contract · 2025", "Staging", "Testnet", "Pre-launch"];

function matches(q: string, ...fields: string[]): boolean {
  if (!q) return true;
  const hay = fields.join(" ").toLowerCase();
  return hay.includes(q.toLowerCase());
}

function ProjectEditor({ project }: { project?: Project }) {
  const p = project;
  return (
    <form action={saveProjectAction}>
      <input type="hidden" name="id" value={p?.id || ""} />
      <div className="form-grid">
        <div className="field">
          <label>Title *</label>
          <input name="title" type="text" required defaultValue={p?.title || ""} />
        </div>
        <div className="field">
          <label>Status</label>
          <select name="status" defaultValue={p?.status || "Private client work"}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Role</label>
          <input name="role" type="text" defaultValue={p?.role || ""} />
        </div>
        <div className="field">
          <label>Period</label>
          <input name="period" type="text" placeholder="2026 to Present" defaultValue={p?.period || ""} />
        </div>
        <div className="field">
          <label>Company / client</label>
          <input name="company" type="text" placeholder="Pepsa" defaultValue={p?.company || ""} />
        </div>
        <div className="field">
          <label>Live URL (Visit project link)</label>
          <input name="liveUrl" type="url" placeholder="https://… (blank = Private / on request)" defaultValue={p?.liveUrl || p?.link || ""} />
        </div>
        <div className="field">
          <label>Cover image URL</label>
          <input name="imageUrl" type="text" placeholder="https://… or /project-cover.jpg" defaultValue={p?.imageUrl || ""} />
          <p className="hint">Blank uses the typographic cover.</p>
        </div>
        <div className="field">
          <label>Company logo URL</label>
          <input name="logoUrl" type="text" placeholder="https://… or /logo.png" defaultValue={p?.logoUrl || ""} />
        </div>
        <div className="field">
          <label>Repository URL</label>
          <input name="repoUrl" type="url" placeholder="https://github.com/…" defaultValue={p?.repoUrl || ""} />
        </div>
        <div className="field">
          <label>Sort order</label>
          <input name="sort" type="number" defaultValue={p?.sort ?? 99} />
          <p className="hint">Lower shows first.</p>
        </div>
      </div>
      <div className="field">
        <label>Summary *</label>
        <textarea name="summary" required defaultValue={p?.summary || ""} />
      </div>
      <div className="field">
        <label>Highlights</label>
        <textarea name="highlights" defaultValue={(p?.highlights || []).join("\n")} />
        <p className="hint">One highlight per line. First three appear on the CV.</p>
      </div>
      <div className="field">
        <label>Tech stack</label>
        <input name="stack" type="text" placeholder="React, NestJS, PostgreSQL" defaultValue={(p?.stack || []).join(", ")} />
        <p className="hint">Comma-separated.</p>
      </div>
      <label className="check-row">
        <input type="checkbox" name="featured" defaultChecked={p?.featured || false} />
        Featured (included early on the CV)
      </label>
      <label className="check-row">
        <input type="checkbox" name="published" defaultChecked={p ? p.published !== false : true} />
        Published (visible on the public site)
      </label>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary btn-sm">
          <Save size={15} /> {p ? "Save project" : "Add project"}
        </button>
        {p && <DeleteButton collection="projects" id={p.id} label={p.title} />}
      </div>
    </form>
  );
}

function ExperienceEditor({ item }: { item?: Experience }) {
  const e = item;
  return (
    <form action={saveExperienceAction}>
      <input type="hidden" name="id" value={e?.id || ""} />
      <div className="form-grid">
        <div className="field">
          <label>Role *</label>
          <input name="role" type="text" required defaultValue={e?.role || ""} />
        </div>
        <div className="field">
          <label>Organisation *</label>
          <input name="org" type="text" required defaultValue={e?.org || ""} />
        </div>
        <div className="field">
          <label>Type</label>
          <input name="type" type="text" placeholder="Contract / Founder / Project / Root" defaultValue={e?.type || ""} />
        </div>
        <div className="field">
          <label>Start date (YYYY-MM)</label>
          <input name="startDate" type="text" placeholder="2026-01" pattern="\d{4}-\d{2}" defaultValue={e?.startDate || ""} />
        </div>
        <div className="field">
          <label>End date (YYYY-MM, blank = Present)</label>
          <input name="endDate" type="text" placeholder="2026-10" pattern="\d{4}-\d{2}" defaultValue={e?.endDate || ""} />
        </div>
        <div className="field">
          <label>Period label (optional override)</label>
          <input name="period" type="text" placeholder="Jan 2024 to Present" defaultValue={e?.period || ""} />
        </div>
        <div className="field">
          <label>Location</label>
          <input name="location" type="text" placeholder="Remote" defaultValue={e?.location || ""} />
        </div>
        <div className="field">
          <label>Sort order</label>
          <input name="sort" type="number" defaultValue={e?.sort ?? 99} />
        </div>
      </div>
      <div className="field">
        <label>Summary</label>
        <textarea name="summary" defaultValue={e?.summary || ""} />
      </div>
      <div className="field">
        <label>Highlights</label>
        <textarea name="highlights" defaultValue={(e?.highlights || []).join("\n")} />
        <p className="hint">One highlight per line.</p>
      </div>
      <div className="field">
        <label>Detail (tree “More detail”)</label>
        <textarea name="detail" defaultValue={e?.detail || ""} />
      </div>
      <div className="field">
        <label>Tech stack</label>
        <input name="stack" type="text" placeholder="TypeScript, React, Node.js" defaultValue={(e?.stack || []).join(", ")} />
        <p className="hint">Comma-separated.</p>
      </div>
      <label className="check-row">
        <input type="checkbox" name="published" defaultChecked={e ? e.published !== false : true} />
        Published (visible on the experience tree and CV)
      </label>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary btn-sm">
          <Save size={15} /> {e ? "Save experience" : "Add experience"}
        </button>
        {e && <DeleteButton collection="experience" id={e.id} label={`${e.role}, ${e.org}`} />}
      </div>
    </form>
  );
}

function SkillEditor({ group }: { group?: SkillGroup }) {
  const g = group;
  return (
    <form action={saveSkillAction}>
      <input type="hidden" name="id" value={g?.id || ""} />
      <div className="form-grid">
        <div className="field">
          <label>Category *</label>
          <input name="category" type="text" required defaultValue={g?.category || ""} />
        </div>
        <div className="field">
          <label>Sort order</label>
          <input name="sort" type="number" defaultValue={g?.sort ?? 99} />
        </div>
      </div>
      <div className="field">
        <label>Toolbox description</label>
        <input name="description" type="text" defaultValue={g?.description || ""} />
      </div>
      <div className="field">
        <label>Skills *</label>
        <textarea name="skills" required defaultValue={(g?.skills || []).join(", ")} />
        <p className="hint">Comma-separated. These feed the toolbox and the CV keyword lines.</p>
      </div>
      <label className="check-row">
        <input type="checkbox" name="published" defaultChecked={g ? g.published !== false : true} />
        Published
      </label>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary btn-sm">
          <Save size={15} /> {g ? "Save skill group" : "Add skill group"}
        </button>
        {g && <DeleteButton collection="skills" id={g.id} label={g.category} />}
      </div>
    </form>
  );
}

function PrincipleEditor({ item }: { item?: Principle }) {
  const g = item;
  return (
    <form action={savePrincipleAction}>
      <input type="hidden" name="id" value={g?.id || ""} />
      <div className="field">
        <label>Principle quote *</label>
        <textarea name="quote" required defaultValue={g?.quote || ""} />
      </div>
      <div className="form-grid">
        <div className="field">
          <label>Label *</label>
          <input name="label" type="text" required placeholder="Principle 04, Ownership" defaultValue={g?.label || ""} />
        </div>
        <div className="field">
          <label>Sort order</label>
          <input name="sort" type="number" defaultValue={g?.sort ?? 99} />
          <p className="hint">Lower shows first in the carousel.</p>
        </div>
      </div>
      <label className="check-row">
        <input type="checkbox" name="published" defaultChecked={g ? g.published !== false : true} />
        Published in the How I Work carousel
      </label>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary btn-sm">
          <Save size={15} /> {g ? "Save principle" : "Add principle"}
        </button>
        {g && <DeleteButton collection="principles" id={g.id} label={g.label} />}
      </div>
    </form>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string; q?: string; saved?: string; error?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  const params = await searchParams;
  const section = SECTIONS.some((s) => s.id === params.section) ? params.section! : "overview";
  const q = (params.q || "").trim();
  const data = await getData();
  const { profile, skills, projects, experience, principles } = data;
  const messages = await getMessages();
  const unread = messages.filter((m) => !m.read).length;
  const mongo = mongoConfigured() && data.source === "mongodb";

  const shownProjects = projects.filter((p) => matches(q, p.title, p.role, p.status, p.stack.join(" ")));
  const shownExperience = experience.filter((e) => matches(q, e.role, e.org, e.stack.join(" ")));
  const shownSkills = skills.filter((g) => matches(q, g.category, g.skills.join(" ")));
  const shownPrinciples = principles.filter((g) => matches(q, g.label, g.quote));
  const shownMessages = messages.filter((m) => matches(q, m.name, m.email, m.subject, m.message));

  return (
    <>
      <Header name={profile.name} handle={profile.handle} email={profile.email} />
      <div className="admin-shell">
        <aside className="admin-side">
          <p className="group-label">Portfolio admin</p>
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <Link
              key={id}
              href={`/admin?section=${id}`}
              aria-current={section === id ? "page" : undefined}
              
            >
              <Icon size={17} /> {label}{id === "messages" && unread > 0 ? ` (${unread})` : ""}
            </Link>
          ))}
          <p className="group-label">Output</p>
          <a href="/api/cv" download>
            <Download size={17} /> Download CV PDF
          </a>
          <Link href="/cv">
            <User size={17} /> Preview CV page
          </Link>
          <Link href="/">
            <LayoutDashboard size={17} /> View public site
          </Link>
          <p className="group-label">Session</p>
          <form action={logoutAction}>
            <button type="submit" className="nav-item">
              <LogOut size={17} /> Sign out
            </button>
          </form>
        </aside>

        <main className="admin-main">
          <h1>{SECTIONS.find((s) => s.id === section)?.label}</h1>
          <p className="admin-sub">
            Changes save to {mongo ? "MongoDB" : "preview memory"} and immediately
            update the public site and the generated CV.
          </p>

          {!mongo && (
            <div className="notice" role="status">
              <Database size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
              <strong>Preview mode:</strong> MongoDB is not connected, so edits work
              but reset when the server restarts. Set <span className="mono">MONGODB_URI</span> to
              persist them. See the README for Atlas setup.
            </div>
          )}
          {params.saved && <div className="notice notice-success" role="status">{params.saved}</div>}
          {params.error && <div className="notice notice-error" role="alert">{params.error}</div>}

          {section === "overview" && (
            <>
              <div className="kpi-row">
                <div className="kpi"><div className="k">Projects</div><div className="v">{projects.length}</div><div className="s">{projects.filter((p) => p.featured).length} featured</div></div>
                <div className="kpi"><div className="k">Experience</div><div className="v">{experience.length}</div><div className="s">roles listed</div></div>
                <div className="kpi"><div className="k">Skill groups</div><div className="v">{skills.length}</div><div className="s">{skills.reduce((n, g) => n + g.skills.length, 0)} skills total</div></div>
                <div className="kpi"><div className="k">Messages</div><div className="v">{messages.length}</div><div className="s">{unread} unread</div></div>
                <div className="kpi"><div className="k">Principles</div><div className="v">{principles.length}</div><div className="s">How I Work carousel</div></div>
                <div className="kpi"><div className="k">Data source</div><div className="v" style={{ fontSize: 20, paddingTop: 6 }}>{mongo ? "MongoDB" : "Seed preview"}</div><div className="s">{mongo ? "edits persist" : "edits reset on restart"}</div></div>
              </div>
              <div className="card" style={{ marginTop: "var(--space-6)" }}>
                <h2>How this works</h2>
                <p className="card-note" style={{ marginTop: 8, lineHeight: 1.65 }}>
                  Edit projects, experience, skills or profile here. The public page,
                  the CV preview and the downloadable CV PDF all read the same data,
                  so one save updates everything. Keep statuses honest, Live, Staging,
                  Testnet and Pre-launch mean exactly what they say.
                </p>
                <div className="form-actions">
                  <Link className="btn btn-primary btn-sm" href="/admin?section=projects">
                    <Plus size={15} /> Add a project
                  </Link>
                  <a className="btn btn-secondary btn-sm" href="/api/cv" download>
                    <Download size={15} /> Download current CV
                  </a>
                </div>
              </div>
            </>
          )}

          {(section === "projects" || section === "experience" || section === "skills" || section === "principles" || section === "messages") && (
            <form className="toolbar" method="get" action="/admin" role="search">
              <input type="hidden" name="section" value={section} />
              <div className="search-box">
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  name="q"
                  placeholder={`Search ${section} by name, status or stack…`}
                  defaultValue={q}
                  aria-label={`Search ${section}`}
                />
              </div>
              <button type="submit" className="btn btn-secondary btn-sm">Search</button>
              {q && (
                <Link className="btn btn-secondary btn-sm" href={`/admin?section=${section}`}>
                  Clear
                </Link>
              )}
            </form>
          )}

          {section === "projects" && (
            <>
              {shownProjects.length === 0 && (
                <div className="state-box">
                  <h3>{q ? "No projects match that search" : "No projects yet"}</h3>
                  <p>{q ? "Try a different term, or clear the search." : "Add your first project below."}</p>
                </div>
              )}
              {shownProjects.map((p) => (
                <details className="editor" key={p.id}>
                  <summary>
                    {p.title}
                    <span className="badge badge-neutral">{p.status}</span>
                    {p.featured && <span className="badge badge-info">Featured</span>}
                    <span className="mono" style={{ marginLeft: "auto", color: "var(--muted)", fontSize: 12.5 }}>{p.period}</span>
                  </summary>
                  <div className="editor-body">
                    <ProjectEditor project={p} />
                  </div>
                </details>
              ))}
              <details className="editor">
                <summary><Plus size={16} /> Add a new project</summary>
                <div className="editor-body">
                  <ProjectEditor />
                </div>
              </details>
            </>
          )}

          {section === "experience" && (
            <>
              {shownExperience.length === 0 && (
                <div className="state-box">
                  <h3>{q ? "No experience matches that search" : "No experience yet"}</h3>
                  <p>{q ? "Try a different term, or clear the search." : "Add your first role below."}</p>
                </div>
              )}
              {shownExperience.map((e) => (
                <details className="editor" key={e.id}>
                  <summary>
                    {e.role}, {e.org}
                    <span className="mono" style={{ marginLeft: "auto", color: "var(--muted)", fontSize: 12.5 }}>{e.period}</span>
                  </summary>
                  <div className="editor-body">
                    <ExperienceEditor item={e} />
                  </div>
                </details>
              ))}
              <details className="editor">
                <summary><Plus size={16} /> Add new experience</summary>
                <div className="editor-body">
                  <ExperienceEditor />
                </div>
              </details>
            </>
          )}

          {section === "skills" && (
            <>
              {shownSkills.length === 0 && (
                <div className="state-box">
                  <h3>{q ? "No skill groups match that search" : "No skill groups yet"}</h3>
                  <p>{q ? "Try a different term, or clear the search." : "Add your first group below."}</p>
                </div>
              )}
              {shownSkills.map((g) => (
                <details className="editor" key={g.id}>
                  <summary>
                    {g.category}
                    <span className="badge badge-neutral">{g.skills.length} skills</span>
                  </summary>
                  <div className="editor-body">
                    <SkillEditor group={g} />
                  </div>
                </details>
              ))}
              <details className="editor">
                <summary><Plus size={16} /> Add a new skill group</summary>
                <div className="editor-body">
                  <SkillEditor />
                </div>
              </details>
            </>
          )}

          {section === "principles" && (
            <>
              <p className="card-note" style={{ marginBottom: 16 }}>
                These principles power the How I Work carousel on the homepage. Add
                as many as you like. Published items appear in sort order.
              </p>
              {shownPrinciples.length === 0 && (
                <div className="state-box">
                  <h3>{q ? "No principles match that search" : "No principles yet"}</h3>
                  <p>{q ? "Try a different term, or clear the search." : "Add your first principle below."}</p>
                </div>
              )}
              {shownPrinciples.map((g) => (
                <details className="editor" key={g.id}>
                  <summary>
                    {g.label}
                    <span className="badge badge-neutral">{g.published === false ? "Hidden" : "Published"}</span>
                  </summary>
                  <div className="editor-body">
                    <PrincipleEditor item={g} />
                  </div>
                </details>
              ))}
              <details className="editor">
                <summary><Plus size={16} /> Add a new principle</summary>
                <div className="editor-body">
                  <PrincipleEditor />
                </div>
              </details>
            </>
          )}

          {section === "messages" && (
            <>
              <p className="card-note" style={{ marginBottom: 16 }}>
                Messages from the contact page land here. Reply opens your email app
                addressed to the sender.
              </p>
              {shownMessages.length === 0 && (
                <div className="state-box">
                  <h3>{q ? "No messages match that search" : "No messages yet"}</h3>
                  <p>{q ? "Try a different term, or clear the search." : "New contact form messages will appear here."}</p>
                </div>
              )}
              {shownMessages.map((m) => (
                <details className="editor" key={m.id}>
                  <summary>
                    {m.read ? "" : "Unread · "}{m.subject}
                    <span className="badge badge-neutral">{m.name}</span>
                    <span className="mono" style={{ marginLeft: "auto", color: "var(--muted)", fontSize: 12.5 }}>
                      {new Date(m.createdAt).toLocaleString("en-GB")}
                    </span>
                  </summary>
                  <div className="editor-body">
                    <p><b>{m.name}</b> · {m.email}</p>
                    <p style={{ whiteSpace: "pre-wrap", marginTop: 12, lineHeight: 1.65 }}>{m.message}</p>
                    <div className="form-actions">
                      <a
                        className="btn btn-primary btn-sm"
                        href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                      >
                        <Mail size={15} /> Reply by email
                      </a>
                      <form action={messageReadAction}>
                        <input type="hidden" name="id" value={m.id} />
                        <input type="hidden" name="read" value={m.read ? "0" : "1"} />
                        <button type="submit" className="btn btn-secondary btn-sm">
                          {m.read ? "Mark unread" : "Mark read"}
                        </button>
                      </form>
                      <form action={messageDeleteAction}>
                        <input type="hidden" name="id" value={m.id} />
                        <button type="submit" className="btn btn-danger btn-sm">
                          <Trash2 size={15} /> Delete
                        </button>
                      </form>
                    </div>
                  </div>
                </details>
              ))}
            </>
          )}

          {section === "profile" && (
            <div className="card">
              <h2>Profile &amp; bio</h2>
              <p className="card-note">Feeds the hero, about section, contact cards and CV header/summary.</p>
              <form action={saveProfileAction}>
                <div className="form-grid">
                  <div className="field"><label>Full name *</label><input name="name" type="text" required defaultValue={profile.name} /></div>
                  <div className="field"><label>Handle</label><input name="handle" type="text" defaultValue={profile.handle} /></div>
                  <div className="field"><label>Headline *</label><input name="headline" type="text" required defaultValue={profile.headline} /></div>
                  <div className="field"><label>Location</label><input name="location" type="text" defaultValue={profile.location} /></div>
                  <div className="field"><label>Timezone</label><input name="timezone" type="text" defaultValue={profile.timezone} /></div>
                  <div className="field"><label>Availability</label><input name="availability" type="text" defaultValue={profile.availability} /></div>
                  <div className="field"><label>Email *</label><input name="email" type="email" required defaultValue={profile.email} /></div>
                  <div className="field"><label>GitHub URL</label><input name="github" type="url" defaultValue={profile.github} /></div>
                  <div className="field"><label>LinkedIn URL</label><input name="linkedinUrl" type="url" defaultValue={profile.linkedinUrl || profile.linkedin} /></div>
                  <div className="field"><label>X URL</label><input name="xUrl" type="url" placeholder="https://x.com/..." defaultValue={profile.xUrl || ""} /></div>
                  <div className="field"><label>Substack URL</label><input name="substackUrl" type="url" placeholder="Add when ready. Blank hides the icon." defaultValue={profile.substackUrl || ""} /></div>
                  <div className="field"><label>Instagram URL</label><input name="instagramUrl" type="url" placeholder="Add when ready. Blank hides the icon." defaultValue={profile.instagramUrl || ""} /></div>
                  <div className="field"><label>Telegram URL</label><input name="telegram" type="url" defaultValue={profile.telegram} /></div>
                </div>
                <fieldset className="video-admin-fields">
                  <legend>Meet Me In 2 Minutes video</legend>
                  <p className="hint">
                    Paste a YouTube, Vimeo, MP4 or WebM link. Leave the video link
                    blank to show the infographic cover with your picture. Save the
                    profile and the public section updates immediately.
                  </p>
                  <div className="form-grid">
                    <div className="field">
                      <label htmlFor="introVideoTitle">Video title</label>
                      <input
                        id="introVideoTitle"
                        name="introVideoTitle"
                        type="text"
                        maxLength={120}
                        defaultValue={profile.introVideoTitle || "Meet Me In 2 Minutes"}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="introVideoUrl">Video link</label>
                      <input
                        id="introVideoUrl"
                        name="introVideoUrl"
                        type="url"
                        inputMode="url"
                        placeholder="https://www.youtube.com/watch?v=..."
                        defaultValue={profile.introVideoUrl || ""}
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="introVideoDescription">Video description</label>
                    <textarea
                      id="introVideoDescription"
                      name="introVideoDescription"
                      maxLength={500}
                      defaultValue={
                        profile.introVideoDescription ||
                        "A short introduction to my work, my stack and the products I have helped ship."
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="introVideoPosterUrl">Poster image link, optional</label>
                    <input
                      id="introVideoPosterUrl"
                      name="introVideoPosterUrl"
                      type="text"
                      inputMode="url"
                      placeholder="https://... or /intro-poster.jpg"
                      defaultValue={profile.introVideoPosterUrl || ""}
                    />
                    <p className="hint">
                      The poster sits behind the infographic cover. Without one, the
                      designed cover uses your portrait and profile icon.
                    </p>
                  </div>
                  <label className="check-row" htmlFor="clearIntroVideo">
                    <input id="clearIntroVideo" name="clearIntroVideo" type="checkbox" />
                    Remove the current video and poster, then show the infographic cover
                  </label>
                  <p className="hint" role="status">
                    {profile.introVideoUrl
                      ? "A video is currently saved. Visitors see the cover first and press play to load it."
                      : "No video is saved yet. Visitors currently see the infographic cover."}
                  </p>
                </fieldset>
                <div className="field">
                  <label>Professional summary (CV)</label>
                  <textarea name="summary" defaultValue={profile.summary} />
                </div>
                <div className="field">
                  <label>Bio (about section)</label>
                  <textarea name="bio" rows={9} defaultValue={profile.bio.join("\n\n")} />
                  <p className="hint">Separate paragraphs with a blank line.</p>
                </div>
                <div className="field">
                  <label>Certifications</label>
                  <textarea name="certifications" defaultValue={profile.certifications.join("\n")} />
                  <p className="hint">One per line.</p>
                </div>
                <div className="field">
                  <label>Education</label>
                  <textarea
                    name="education"
                    rows={4}
                    defaultValue={profile.education.map((e) => `${e.title} | ${e.institution} | ${e.period}`).join("\n")}
                  />
                  <p className="hint">One per line: Title | Institution | Period.</p>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary btn-sm">
                    <Save size={15} /> Save profile
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
