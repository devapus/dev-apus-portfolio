import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Download, Globe as GlobeIcon, Lock, Mail, Server, Smartphone } from "lucide-react";
import Header from "@/components/Header";
import HomeEffects from "@/components/HomeEffects";
import ExperienceTree from "@/components/ExperienceTree";
import IntroVideo from "@/components/IntroVideo";
import { BRANDS, IconSlider, brandByName } from "@/components/BrandIcons";
import { getData, getExperiencePage } from "@/lib/db";
import type { Project, SkillGroup } from "@/lib/types";

export const dynamic = "force-dynamic";

const TOOLBOX_SPANS = ["span3", "span3", "span2", "span2", "span2"];
const CHIP_NAMES = ["React", "Node.js", "GraphQL", "AWS"];
const CODE_TILES = ["React", "Next.js", "TypeScript", "Node.js", "NestJS", "GraphQL", "PostgreSQL", "Go"];

const PRINCIPLES = [
  { quote: "Clarity over decoration. Every screen, API and decision should justify its existence.", label: "Principle 01, Precision" },
  { quote: "Honest status, always. Staging is staging, testnet is testnet, live is live.", label: "Principle 02, Evidence" },
  { quote: "Ship the whole thing, interface, backend, data and the details users feel.", label: "Principle 03, Completeness" },
];

const FAQS: [string, string][] = [
  ["Are you available for remote work?", "Yes, based in Ibadan, Nigeria (WAT, UTC+1), working remote worldwide, with overlap across European and American hours."],
  ["Why is your public GitHub sparse?", "My main work is private client code, Pepsa, MySounds and Rick Development, and my old GitHub account was lost. The current account is new; this portfolio is the public record."],
  ["What do you build best?", "Full stack platforms: React and Next.js frontends, NestJS and Node.js backends, React Native mobile, PostgreSQL and MongoDB data layers, with Go, Rust and Solidity where they fit."],
  ["Can I download your CV?", "Yes, the Download CV button gives a current, ATS-friendly PDF generated from the same data as this site."],
];

function Globe() {
  const dots: { cx: number; cy: number; r: number; o: number }[] = [];
  for (let lat = -75; lat <= 75; lat += 9) {
    for (let lon = 0; lon < 360; lon += 9) {
      const la = (lat * Math.PI) / 180;
      const lo = (lon * Math.PI) / 180;
      const front = Math.cos(lo) > -0.15;
      dots.push({
        cx: 100 + 88 * Math.cos(la) * Math.sin(lo),
        cy: 100 - 88 * Math.sin(la),
        r: front ? 2.1 : 1.1,
        o: front ? 0.9 : 0.28,
      });
    }
  }
  return (
    <svg className="globe" viewBox="0 0 200 200" aria-hidden="true">
      {dots.map((d, i) => (
        <circle key={i} cx={d.cx.toFixed(1)} cy={d.cy.toFixed(1)} r={d.r} fill="var(--acc)" opacity={d.o} />
      ))}
      <circle cx="100" cy="100" r="90" fill="none" stroke="var(--acc2)" strokeOpacity=".45" />
    </svg>
  );
}

function ToolboxCard({ group, span }: { group: SkillGroup; span: string }) {
  return (
    <article className={`glass bcard tilt reveal ${span}`}>
      <h3 className="cond">{group.category}</h3>
      <p>
        <b>{group.skills.slice(0, 12).join(", ")}</b>
      </p>
      <p>{group.description}</p>
      <div className="diagram" aria-hidden="true">
        <svg viewBox="0 0 220 110">
          <path d="M30,55 C80,10 140,100 190,55" />
          <rect x="88" y="32" width="46" height="46" rx="11" />
          <text x="111" y="62" textAnchor="middle" fontWeight="800" fill="var(--acc-deep)">
            &lt;/&gt;
          </text>
          <circle cx="30" cy="55" r="13" />
          <circle cx="190" cy="55" r="13" />
        </svg>
      </div>
    </article>
  );
}

function ProjectCard({ project }: { project: Project }) {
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
        <span className="arrow"><ArrowRight size={26} /></span>
      </div>
      <div className="pfoot">
        <div className="pstackChips">
          {project.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        {liveUrl ? (
          <span className="visit">Visit project <ArrowUpRight size={16} /></span>
        ) : (
          <span className="private"><Lock size={15} /> Private / on request</span>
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

export default async function HomePage() {
  const data = await getData();
  const { profile } = data;
  const skills = data.skills.filter((g) => g.published !== false).sort((a, b) => a.sort - b.sort);
  const toolbox = skills.slice(0, 5);
  const projects = data.projects
    .filter((p) => p.published !== false)
    .sort((a, b) => a.sort - b.sort);
  const expPage = await getExperiencePage({ limit: 3, year: "all" });
  const experienceCount = data.experience.filter(
    (entry) => entry.published !== false && entry.type !== "Root",
  ).length;
  const selectedWork = ["Pepsa", "MySounds", "NUPRC", "Dhive"].filter((name) =>
    projects.some(
      (project) =>
        project.title.toLowerCase().includes(name.toLowerCase()) ||
        project.company.toLowerCase().includes(name.toLowerCase()),
    ),
  );

  return (
    <>
      <div id="loader" aria-hidden="true">
        <div className="load">
          <b className="cond">
            PRAISE<i>.</i>
          </b>
          <div className="bar">
            <span />
          </div>
          <small>PORTFOLIO LOADING</small>
        </div>
      </div>
      <Header name={profile.name} handle={profile.handle} email={profile.email} />
      <main id="top">
        <section className="hero">
          <div className="wrap">
            <div className="heroGrid">
              <div className="heroLeft">
                <h1 className="cond">
                  <span className="line">
                    <span>I AM</span>
                  </span>
                  <span className="line">
                    <span>PRAISE</span>
                  </span>
                </h1>
                <p className="fade d1">
                  A developer who blends creative frontends with scalable backends to
                  deliver meaningful digital products.
                </p>
                <a className="btn magnetic fade d2" href="/api/cv" download>
                  Download Portfolio <Download size={18} />
                </a>
              </div>
              <div className="portraitWrap">
                <div className="ring r1" aria-hidden="true" />
                <div className="ring r2" aria-hidden="true" />
                {/* Portrait is static by Praise's direction: fade only, no transform */}
                <img
                  className="portrait"
                  src="/praise-portrait-cutout.png"
                  alt="Praise Folorunso portrait, background removed"
                />
              </div>
              <div className="role">
                <div className="big cond fade d1">
                  A FULL STACK
                  <br />
                  <i>&lt;/&gt;</i> DEVELOPER
                </div>
              </div>
            </div>
            <div className="glass stat s1">
              <b>
                <span className="count" data-to="3">0</span>+ YEARS
              </b>
              <span>Production software</span>
            </div>
            <div className="glass stat s2">
              <b>REMOTE</b>
              <span>Worldwide · WAT UTC+1</span>
            </div>
            {CHIP_NAMES.map((name, i) => {
              const brand = brandByName(name);
              if (!brand) return null;
              return (
                <div
                  key={name}
                  className={`glass chipFloat cf${i + 1}`}
                  title={name}
                  style={{ color: `#${brand.hex}` } as CSSProperties}
                  aria-hidden="true"
                >
                  <svg viewBox={brand.viewBox}>
                    <path fill="currentColor" d={brand.path} />
                  </svg>
                </div>
              );
            })}
            <IconSlider />
          </div>
        </section>

        <section className="wrap" id="aboutTop">
          <div className="aboutGrid" id="about">
            <div>
              <span className="pill reveal">About Me</span>
              <h2 className="cond reveal">
                Everything About
                <br />
                Praise
              </h2>
              {profile.bio.slice(0, 2).map((para, i) => (
                <p
                  key={i}
                  className="sub reveal"
                  style={i ? { marginTop: 16 } : undefined}
                >
                  {para}
                </p>
              ))}
              <a className="btn magnetic reveal" style={{ marginTop: 26 }} href="#experience">
                More About Me
              </a>
            </div>
            <svg className="nodeSvg reveal" viewBox="0 0 560 460" aria-hidden="true">
              <path d="M250,230 C360,230 360,60 470,60" />
              <path d="M250,230 C360,230 360,145 470,145" />
              <path d="M250,230 L470,230" />
              <path d="M250,230 C360,230 360,315 470,315" />
              <path d="M250,230 C360,230 360,400 470,400" />
              <path className="pulse" d="M250,230 C360,230 360,60 470,60" />
              <path className="pulse" style={{ animationDelay: "1s" }} d="M250,230 L470,230" />
              <path className="pulse" style={{ animationDelay: "2s" }} d="M250,230 C360,230 360,400 470,400" />
              <rect x="185" y="195" width="76" height="70" rx="14" fill="rgba(255,255,255,.75)" stroke="var(--acc)" />
              <text x="223" y="240" textAnchor="middle" fontSize="26" fontWeight="700" fill="#333">
                &lt;/&gt;
              </text>
              <g fontSize="17" fontWeight="800" fill="#444" textAnchor="middle">
                <rect x="442" y="32" width="56" height="56" rx="13" fill="rgba(255,255,255,.7)" stroke="#ddd" />
                <text x="470" y="68">Re</text>
                <rect x="442" y="117" width="56" height="56" rx="13" fill="rgba(255,255,255,.7)" stroke="#ddd" />
                <text x="470" y="153">PG</text>
                <rect x="442" y="202" width="56" height="56" rx="13" fill="rgba(255,255,255,.7)" stroke="#ddd" />
                <text x="470" y="238">JS</text>
                <rect x="442" y="287" width="56" height="56" rx="13" fill="rgba(255,255,255,.7)" stroke="#ddd" />
                <text x="470" y="323">ex</text>
                <rect x="442" y="372" width="56" height="56" rx="13" fill="rgba(255,255,255,.7)" stroke="#ddd" />
                <text x="470" y="408">N</text>
              </g>
              <circle cx="150" cy="230" r="58" fill="none" stroke="var(--acc)" strokeDasharray="4 7" />
              <circle cx="150" cy="230" r="82" fill="none" stroke="#c7d7ff" strokeDasharray="3 9" />
            </svg>
          </div>
        </section>

        <section className="wrap toolbox" id="toolbox">
          <div style={{ textAlign: "center" }}>
            <span className="pill reveal">Skills &amp; Tech Stack</span>
            <h2 className="cond reveal">My Tech Toolbox</h2>
          </div>
          <div className="bento">
            {toolbox.map((g, i) => (
              <ToolboxCard key={g.id} group={g} span={TOOLBOX_SPANS[i] || "span2"} />
            ))}
          </div>
        </section>

        <IconSlider band />

        <section className="wrap" id="why">
          <span className="pill reveal">Why Work With Me</span>
          <h2 className="cond reveal">
            Why Partner With Me
            <br />
            Today And Always?
          </h2>
          <div className="values">
            <div className="glass vcard tall tilt reveal">
              <div className="viz">
                <div className="codetiles">
                  {CODE_TILES.map((name) => {
                    const brand = brandByName(name) || BRANDS[0];
                    return (
                      <i key={name} title={name} style={{ color: `#${brand.hex}` }}>
                        <svg viewBox={brand.viewBox} aria-hidden="true">
                          <path fill="currentColor" d={brand.path} />
                        </svg>
                      </i>
                    );
                  })}
                </div>
              </div>
              <h3>Production-Grade Reliability</h3>
              <p>
                Clean, thoroughly tested, enterprise-ready code , {" "}
                <span className="count" data-to="3">0</span>+ years shipping production
                software across logistics, music and public sector.
              </p>
            </div>
            <div className="glass vcard tilt reveal">
              <div className="viz">
                <svg className="wave" viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
                  <path className="w1" d="M0,90 C80,30 140,140 220,80 S380,20 460,90 S560,130 600,70" />
                  <path className="w2" d="M0,105 C90,55 160,150 250,95 S410,45 490,105 S570,140 600,95" />
                </svg>
              </div>
              <h3>Performance First Mindset</h3>
              <p>Fast render, lean assets and measured optimisation across every critical path.</p>
            </div>
            <div className="glass vcard tilt reveal">
              <div className="viz">
                <div className="bars" aria-hidden="true">
                  <i style={{ height: "60%" }} />
                  <i style={{ height: "85%", animationDelay: ".4s" }} />
                  <i style={{ height: "45%", animationDelay: ".8s" }} />
                  <i style={{ height: "100%", animationDelay: "1.2s" }} />
                  <i style={{ height: "70%", animationDelay: "1.6s" }} />
                </div>
              </div>
              <h3>Scalable Cloud Architecture</h3>
              <p>
                Secure API design, queues and data pipelines built to grow with load , 
                AWS, Docker, Redis and BullMQ in the stack.
              </p>
            </div>
            <div className="glass vcard tall tilt reveal">
              <Globe />
              <h3>Business-Driven Decisions</h3>
              <p>
                Clear technical communication and product strategy that ships outcomes , 
                remote, worldwide, from Ibadan (WAT).
              </p>
            </div>
          </div>
        </section>

        <section className="wrap" id="values">
          <span className="pill reveal">Working Principles</span>
          <h2 className="cond reveal">
            How I <i>Work</i>
          </h2>
          <div className="glass carousel reveal" id="carousel">
            {PRINCIPLES.map((p, i) => (
              <div key={p.label} className={`slide${i === 0 ? " on" : ""}`}>
                <blockquote>“{p.quote}”</blockquote>
                <p>{p.label}</p>
              </div>
            ))}
            <div className="arrows">
              <button id="prev" type="button" aria-label="Previous principle">←</button>
              <button id="next" type="button" aria-label="Next principle">→</button>
              <div className="dots">
                {PRINCIPLES.map((p, i) => (
                  <i key={p.label} className={i === 0 ? "on" : undefined} />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="wrap" id="work">
          <div style={{ textAlign: "center" }}>
            <span className="pill reveal">Featured Projects</span>
            <h2 className="cond reveal">
              Products That Speak
              <br />
              To Audiences
            </h2>
          </div>
          <p className="sub reveal">
            Real platforms, honest status labels. Private client work stays general
            under confidentiality.
          </p>
          <div className="projects">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>

        <section className="wrap">
          <span className="pill reveal">What I Do</span>
          <h2 className="cond reveal">Services</h2>
          <div className="services">
            <div className="glass bcard tilt reveal">
              <div className="ico"><GlobeIcon size={26} /></div>
              <h3 className="cond">Web Platforms</h3>
              <p>React, Next.js and Vite products with NestJS and Node.js APIs behind them.</p>
            </div>
            <div className="glass bcard tilt reveal">
              <div className="ico"><Smartphone size={26} /></div>
              <h3 className="cond">Mobile Apps</h3>
              <p>React Native and Expo applications, plus the dashboards that run them.</p>
            </div>
            <div className="glass bcard tilt reveal">
              <div className="ico"><Server size={26} /></div>
              <h3 className="cond">Systems &amp; Web3</h3>
              <p>
                Go and Rust services, PostgreSQL, MongoDB, Redis and BullMQ queues, AWS
                and Docker, Solidity smart contracts.
              </p>
            </div>
          </div>
        </section>

        <section className="wrap" id="experience">
          <div style={{ textAlign: "center" }}>
            <span className="pill reveal">Work Experience</span>
            <h2 className="cond reveal">
              The Experience <i>Tree</i>
            </h2>
            <p className="sub reveal" style={{ margin: "0 auto" }}>
              Recent work first. Grow the tree downward, branch by branch, to where
              it started.
            </p>
          </div>
          <ExperienceTree
            initial={expPage.items}
            initialTotal={expPage.total}
            initialCursor={expPage.nextCursor}
          />
        </section>

        <IntroVideo
          profile={profile}
          experienceCount={experienceCount}
          selectedWork={selectedWork}
        />

        <section className="wrap">
          <span className="pill reveal">Questions</span>
          <h2 className="cond reveal">FAQ</h2>
          <div className="faq">
            {FAQS.map(([q, a]) => (
              <div key={q} className="glass qa reveal">
                <button type="button" aria-expanded="false">
                  {q}
                  <span className="plus">+</span>
                </button>
                <div className="ans">
                  <p>{a}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="wrap" id="contact">
          <div className="glass cta reveal">
            <span className="pill">Next Project</span>
            <h2>
              Let’s Build Something
              <br />
              <i>Amazing</i>
            </h2>
            <p className="sub" style={{ margin: "0 auto 30px" }}>
              {profile.email} · github.com/devapus · linkedin.com/in/devapus ·{" "}
              {profile.location} (WAT)
            </p>
            <a className="btn magnetic" href={`mailto:${profile.email}`}>
              Start a conversation
            </a>
          </div>
        </section>

        <footer>
          <div className="wrap">
            <div className="footGrid">
              <div className="footBrand">
                <span className="avatar">
                  <img src="/profile-icon.jpg" alt="Praise Folorunso profile icon" />
                </span>
                <div className="footHandle cond">
                  @dev<i>_</i>apus
                </div>
              </div>
              <div className="footLine">
                Is there a fascinating
                <br />
                <i>project</i> brewing in your
                <br />
                mind?
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 16,
                marginTop: 44,
              }}
            >
              <span>
                <a href="#work">Projects</a>&nbsp;&nbsp; <a href="#about">About Me</a>
                &nbsp;&nbsp; <a href="#contact">Contact</a>
              </span>
              <span style={{display:"inline-flex",alignItems:"center",gap:8}}><Mail size={16} /> {profile.email}</span>
            </div>
            <p style={{ marginTop: 26 }}>
              © 2026 {profile.name} · {profile.handle}
            </p>
          </div>
        </footer>
      </main>
      <HomeEffects />
    </>
  );
}
