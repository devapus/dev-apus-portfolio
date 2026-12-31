import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import type { Project } from "@/lib/types";

export default function ProjectCard({ project }: { project: Project }) {
  const liveUrl = project.liveUrl || project.link;
  const inner = (
    <>
      <div className="cover">
        {project.imageUrl ? (
          <img className="ph" src={project.imageUrl} alt={`${project.title} project image`} />
        ) : (
          <>
            <div className="pattern" />
            <b className="cond">{project.title.charAt(0)}</b>
          </>
        )}
        <span className="logoChip">
          <span className="ini">
            {project.logoUrl ? (
              <img src={project.logoUrl} alt={`${project.company} logo`} />
            ) : (
              project.company.charAt(0)
            )}
          </span>
          {project.company}
        </span>
        <span className="status">{project.status}</span>
      </div>
      <div className="pmeta">
        <div>
          <h3>{project.title}</h3>
          <div className="pstack">{project.summary}</div>
        </div>
        <span className="arrow">
          <ArrowRight size={26} />
        </span>
      </div>
      <div className="pfoot">
        <div className="pstackChips">
          {project.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        {liveUrl ? (
          <span className="visit">
            Visit project <ArrowUpRight size={16} />
          </span>
        ) : (
          <span className="private">
            <Lock size={15} /> Private / on request
          </span>
        )}
      </div>
    </>
  );
  return liveUrl ? (
    <a
      className="pcard tilt reveal"
      href={liveUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit ${project.title}`}
    >
      {inner}
    </a>
  ) : (
    <article className="pcard tilt reveal">{inner}</article>
  );
}
