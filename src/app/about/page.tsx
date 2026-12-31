import type { Metadata } from "next";
import { Download } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HomeEffects from "@/components/HomeEffects";
import Socials from "@/components/Socials";
import { IconSlider } from "@/components/BrandIcons";
import { getData } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "About, Praise Folorunso",
  description: "About Praise Folorunso, full stack software engineer in Ibadan, Nigeria, working remote worldwide.",
};

export default async function AboutPage() {
  const data = await getData();
  const { profile } = data;
  const skills = data.skills.filter((g) => g.published !== false).sort((a, b) => a.sort - b.sort);
  const experience = data.experience
    .filter((e) => e.published !== false && e.type !== "Root")
    .sort((a, b) => a.sort - b.sort);
  return (
    <>
      <Header name={profile.name} handle={profile.handle} />
      <main className="pageMain">
        <section className="wrap pageHero aboutPage">
          <div className="aboutHeroGrid">
            <div>
              <span className="pill reveal">About Me</span>
              <h1 className="cond reveal">
                Everything About
                <br />
                Praise
              </h1>
              <p className="sub reveal">
                {profile.headline}. {profile.location}. {profile.timezone}.{" "}
                {profile.availability}.
              </p>
              <div className="aboutActions reveal">
                <a className="btn magnetic" href="/api/cv" download>
                  Download CV <Download size={18} />
                </a>
                <a className="btn btnGhost magnetic" href="/contact">
                  Contact me
                </a>
              </div>
              <Socials profile={profile} large />
            </div>
            <div className="aboutPortrait reveal">
              <span className="avatar aboutAvatar">
                <img src="/profile-icon.jpg" alt="Praise Folorunso profile icon" />
              </span>
              <img
                className="portrait aboutCutout"
                src="/praise-portrait-cutout.png"
                alt="Praise Folorunso portrait, background removed"
              />
            </div>
          </div>
          <IconSlider />
          <div className="aboutColumns">
            <article className="glass aboutCard reveal">
              <h2 className="cond">My Story</h2>
              {profile.bio.map((para, index) => (
                <p key={index}>{para}</p>
              ))}
              <p>{profile.summary}</p>
            </article>
            <article className="glass aboutCard reveal">
              <h2 className="cond">Education</h2>
              {profile.education.map((item) => (
                <div className="aboutItem" key={`${item.title}-${item.period}`}>
                  <b>{item.title}</b>
                  <span>
                    {item.institution} · {item.period}
                  </span>
                </div>
              ))}
              <h2 className="cond" style={{ marginTop: 34 }}>
                Certifications
              </h2>
              {profile.certifications.map((item) => (
                <div className="aboutItem" key={item}>
                  <span>{item}</span>
                </div>
              ))}
            </article>
            <article className="glass aboutCard reveal">
              <h2 className="cond">Experience Summary</h2>
              {experience.map((item) => (
                <div className="aboutItem" key={item.id}>
                  <b>
                    {item.role}, {item.org}
                  </b>
                  <span>{item.period}</span>
                </div>
              ))}
              <a className="textLink" href="/experience">
                Walk the full experience tree
              </a>
            </article>
            <article className="glass aboutCard reveal">
              <h2 className="cond">Toolbox Summary</h2>
              {skills.map((group) => (
                <div className="aboutItem" key={group.id}>
                  <b>{group.category}</b>
                  <span>{group.skills.slice(0, 10).join(", ")}</span>
                </div>
              ))}
              <a className="textLink" href="/#toolbox">
                See the toolbox on the homepage
              </a>
            </article>
          </div>
        </section>
        <Footer profile={profile} />
      </main>
      <HomeEffects />
    </>
  );
}
