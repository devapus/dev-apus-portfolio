import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import Header from "@/components/Header";
import { getData } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "CV" };

export default async function CvPage() {
  const { profile, skills, projects, experience } = await getData();
  const pubProjects = projects.filter((p) => p.published !== false);
  const cvProjects = [...pubProjects.filter((p) => p.featured), ...pubProjects.filter((p) => !p.featured)].slice(0, 6);
  const cvExperience = experience.filter((e) => e.published !== false && e.type !== "Root");

  return (
    <>
      <Header name={profile.name} handle={profile.handle} email={profile.email} />
      <main className="cv-page">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", margin: "0 auto 24px" }}>
          <Link href="/" className="btn btn-secondary btn-sm">
            <ArrowLeft size={16} /> Back to portfolio
          </Link>
          <a className="btn btn-primary btn-sm" href="/api/cv" download>
            <Download size={16} /> Download PDF
          </a>
        </div>

        <article className="cv-sheet">
          <h1>{profile.name}</h1>
          <p className="cv-headline">{profile.headline}</p>
          <p className="cv-contact">
            {profile.location} · {profile.timezone} · {profile.email} · github.com/devapus · linkedin.com/in/devapus
          </p>

          <h2>Professional Summary</h2>
          <p>{profile.summary}</p>

          <h2>Technical Skills</h2>
          {skills.map((g) => (
            <p key={g.id} style={{ marginTop: 6 }}>
              <strong >{g.category}: </strong>
              {g.skills.join(", ")}
            </p>
          ))}

          <h2>Professional Experience</h2>
          {cvExperience.map((e) => (
            <div key={e.id}>
              <h3>{e.role}, {e.org}</h3>
              <p className="cv-meta">{e.period} · {e.location}</p>
              <p style={{ marginTop: 4 }}>{e.summary}</p>
              <ul>
                {e.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          ))}

          <h2>Selected Projects</h2>
          {cvProjects.map((p) => (
            <div key={p.id}>
              <h3>{p.title}</h3>
              <p className="cv-meta">{p.role} · {p.period} · {p.status}</p>
              <p style={{ marginTop: 4 }}>{p.summary}</p>
              <ul>
                {p.highlights.slice(0, 3).map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          ))}

          <h2>Education</h2>
          {profile.education.map((e) => (
            <div key={e.title}>
              <h3>{e.title}</h3>
              <p className="cv-meta">{e.institution} · {e.period}</p>
            </div>
          ))}

          <h2>Certifications</h2>
          <ul>
            {profile.certifications.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </article>
      </main>
    </>
  );
}
