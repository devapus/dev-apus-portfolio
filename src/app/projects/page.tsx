import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HomeEffects from "@/components/HomeEffects";
import ProjectCard from "@/components/ProjectCard";
import { getData } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Projects, Praise Folorunso",
  description: "All projects by Praise Folorunso, with honest status labels, stack and visit links where public.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || "").trim().toLowerCase();
  const status = params.status || "all";
  const data = await getData();
  const all = data.projects
    .filter((p) => p.published !== false)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort - b.sort);
  const statuses = [...new Set(all.map((p) => p.status))];
  const projects = all.filter((p) => {
    const matchesQ =
      !q ||
      [p.title, p.company, p.role, p.summary, p.stack.join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(q);
    return matchesQ && (status === "all" || p.status === status);
  });
  return (
    <>
      <Header name={data.profile.name} handle={data.profile.handle} />
      <main className="pageMain">
        <section className="wrap pageHero">
          <span className="pill reveal">All Projects</span>
          <h1 className="cond reveal">Projects I Have Worked On</h1>
          <p className="sub reveal">
            Every published project in one place. Public products link out. Private
            client work stays general under confidentiality, with honest status labels.
          </p>
          <form className="filterBar reveal" method="get" action="/projects" role="search">
            <input
              type="search"
              name="q"
              placeholder="Search title, company or stack"
              defaultValue={params.q || ""}
              aria-label="Search projects"
            />
            <select name="status" defaultValue={status} aria-label="Filter by status">
              <option value="all">All statuses</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <button className="btn" type="submit">
              Search
            </button>
            {(q || status !== "all") && (
              <a className="btn btnGhost" href="/projects">
                Clear
              </a>
            )}
          </form>
          <p className="xt-count">
            Showing <b>{projects.length}</b> of <b>{all.length}</b> projects
          </p>
          {projects.length ? (
            <div className="projects">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="glass emptyState">
              <h2 className="cond">No projects match</h2>
              <p>Try a different search or clear the filter.</p>
            </div>
          )}
        </section>
        <Footer profile={data.profile} />
      </main>
      <HomeEffects />
    </>
  );
}
