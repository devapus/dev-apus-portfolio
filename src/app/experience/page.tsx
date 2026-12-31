import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HomeEffects from "@/components/HomeEffects";
import ExperienceTree from "@/components/ExperienceTree";
import { getData, getExperiencePage } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Experience, Praise Folorunso",
  description: "The full experience tree of Praise Folorunso, recent roles first, down to where it started.",
};

export default async function ExperiencePage() {
  const data = await getData();
  const page = await getExperiencePage({ limit: 3, year: "all" });
  return (
    <>
      <Header name={data.profile.name} handle={data.profile.handle} />
      <main className="pageMain">
        <section className="wrap pageHero" id="experience">
          <div style={{ textAlign: "center" }}>
            <span className="pill reveal">Work Experience</span>
            <h1 className="cond reveal">
              The Full Experience <i>Tree</i>
            </h1>
            <p className="sub reveal" style={{ margin: "0 auto" }}>
              Every role in full. Recent work first, then branch by branch down to
              where it started. Use the year filters or grow the whole tree.
            </p>
          </div>
          <ExperienceTree
            initial={page.items}
            initialTotal={page.total}
            initialCursor={page.nextCursor}
            mode="full"
          />
        </section>
        <Footer profile={data.profile} />
      </main>
      <HomeEffects />
    </>
  );
}
