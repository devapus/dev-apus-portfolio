import type { Metadata } from "next";
import { Mail, MapPin, Send } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HomeEffects from "@/components/HomeEffects";
import Socials from "@/components/Socials";
import { getData } from "@/lib/db";
import { sendMessageAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Contact, Praise Folorunso",
  description: "Send Praise Folorunso a message about a role, a product or a project.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const params = await searchParams;
  const data = await getData();
  const { profile } = data;
  return (
    <>
      <Header name={profile.name} handle={profile.handle} />
      <main className="pageMain">
        <section className="wrap pageHero">
          <span className="pill reveal">Contact</span>
          <h1 className="cond reveal">
            Let’s Build Something <i>Amazing</i>
          </h1>
          <p className="sub reveal">
            Send a message about a role, a product or a project. It lands in my
            admin inbox and I reply by email.
          </p>
          <div className="contactGrid">
            <form className="glass contactForm reveal" action={sendMessageAction}>
              {params.sent && (
                <div className="notice notice-success" role="status">
                  Message sent. Thank you. I will reply by email.
                </div>
              )}
              {params.error && (
                <div className="notice notice-error" role="alert">
                  {params.error}
                </div>
              )}
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="contactName">Your name</label>
                  <input id="contactName" name="name" type="text" required maxLength={120} autoComplete="name" />
                </div>
                <div className="field">
                  <label htmlFor="contactEmail">Your email</label>
                  <input id="contactEmail" name="email" type="email" required maxLength={200} autoComplete="email" />
                </div>
              </div>
              <div className="field">
                <label htmlFor="contactSubject">Subject or project type</label>
                <input
                  id="contactSubject"
                  name="subject"
                  type="text"
                  required
                  maxLength={160}
                  placeholder="Remote role, web platform, mobile app"
                />
              </div>
              <div className="field">
                <label htmlFor="contactMessage">Message</label>
                <textarea
                  id="contactMessage"
                  name="message"
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={8}
                  placeholder="Tell me what you are building, your timeline and what success looks like."
                />
              </div>
              <div className="honeypot" aria-hidden="true">
                <label htmlFor="contactWebsite">Website</label>
                <input id="contactWebsite" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              <button className="btn magnetic" type="submit">
                Send message <Send size={17} />
              </button>
            </form>
            <aside className="glass contactSide reveal">
              <span className="avatar contactAvatar">
                <img src="/profile-icon.jpg" alt="Praise Folorunso profile icon" />
              </span>
              <h2 className="cond">{profile.name}</h2>
              <p>{profile.headline}</p>
              <p className="contactLine">
                <MapPin size={17} /> {profile.location} · {profile.timezone}
              </p>
              <p className="contactLine">
                <Mail size={17} />
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </p>
              <p>{profile.availability}.</p>
              <Socials profile={profile} large />
            </aside>
          </div>
        </section>
        <Footer profile={profile} />
      </main>
      <HomeEffects />
    </>
  );
}
