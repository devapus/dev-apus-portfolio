import Link from "next/link";
import { Mail } from "lucide-react";
import Socials from "./Socials";
import type { Profile } from "@/lib/types";

export default function Footer({ profile }: { profile: Profile }) {
  return (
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
        <div className="footBar">
          <span className="footLinks">
            <Link href="/projects">Projects</Link>
            <Link href="/experience">Experience</Link>
            <Link href="/about">About Me</Link>
            <Link href="/contact">Contact</Link>
          </span>
          <Socials profile={profile} />
          <a className="footMail" href={`mailto:${profile.email}`}>
            <Mail size={16} /> {profile.email}
          </a>
        </div>
        <p style={{ marginTop: 26 }}>
          © 2026 {profile.name} · {profile.handle}
        </p>
      </div>
    </footer>
  );
}
