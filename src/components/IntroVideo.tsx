"use client";

import { useState } from "react";
import { BriefcaseBusiness, Clock3, Download, Globe2, Play } from "lucide-react";
import { BrandGlyph, brandByName } from "@/components/BrandIcons";
import { parseIntroVideo } from "@/lib/video";
import type { Profile } from "@/lib/types";

const CORE_STACK = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "NestJS",
  "GraphQL",
  "PostgreSQL",
  "AWS",
];

interface IntroVideoProps {
  profile: Profile;
  experienceCount: number;
  selectedWork: string[];
}

export default function IntroVideo({
  profile,
  experienceCount,
  selectedWork,
}: IntroVideoProps) {
  const [playing, setPlaying] = useState(false);
  const video = parseIntroVideo(profile.introVideoUrl);
  const title = profile.introVideoTitle?.trim() || "Meet Me In 2 Minutes";
  const description =
    profile.introVideoDescription?.trim() ||
    "A short introduction to my work, my stack and the products I have helped ship.";
  const posterUrl = profile.introVideoPosterUrl?.trim() || "";
  const coreStack = CORE_STACK.map(brandByName).filter(Boolean);

  return (
    <section className="wrap introVideoSection" aria-labelledby="intro-video-title">
      <div className="introVideoHeading">
        <span className="pill reveal">Video Introduction</span>
        <h2 id="intro-video-title" className="cond reveal">
          {title}
        </h2>
        <p className="sub reveal">{description}</p>
      </div>

      <div className={`introVideoPanel reveal${playing && video ? " isPlaying" : ""}`}>
        {playing && video ? (
          video.kind === "file" ? (
            <video
              className="introVideoPlayer"
              src={video.src}
              poster={posterUrl || undefined}
              controls
              autoPlay
              playsInline
              preload="metadata"
              aria-label={title}
            >
              Your browser does not support HTML video.
            </video>
          ) : (
            <iframe
              className="introVideoPlayer"
              src={video.embedUrl}
              title={title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          )
        ) : (
          <>
            {posterUrl ? (
              <img
                className="introVideoPoster"
                src={posterUrl}
                alt=""
                aria-hidden="true"
              />
            ) : null}
            <div className="introVideoShade" aria-hidden="true" />
            <div className="introInfographic">
              <div className="introInfoCopy">
                <div className="introIdentity">
                  <img src="/profile-icon.jpg" alt="" aria-hidden="true" />
                  <span>
                    <strong>{profile.handle}</strong>
                    <small>Profile film</small>
                  </span>
                  <span className="introDuration">2 min</span>
                </div>

                <p className="introKicker">Hello, I am</p>
                <h3 className="cond">{profile.name}</h3>
                <p className="introRole">{profile.headline}</p>

                <div className="introFacts" aria-label="Profile highlights">
                  <span>
                    <Clock3 size={17} aria-hidden="true" />
                    <b>3+ years</b>
                    <small>Production software</small>
                  </span>
                  <span>
                    <Globe2 size={17} aria-hidden="true" />
                    <b>Remote worldwide</b>
                    <small>{profile.location} · {profile.timezone}</small>
                  </span>
                  <span>
                    <BriefcaseBusiness size={17} aria-hidden="true" />
                    <b>{experienceCount} experience entries</b>
                    <small>Roles, contracts and projects</small>
                  </span>
                </div>

                <div className="introWork">
                  <small>Selected work</small>
                  <p>{selectedWork.join(" · ")}</p>
                </div>

                <div className="introStack" aria-label="Core stack">
                  {coreStack.map((brand) =>
                    brand ? <BrandGlyph key={brand.name} brand={brand} className="introBrand" /> : null,
                  )}
                </div>

                <div className="introActions">
                  {video ? (
                    <button
                      type="button"
                      className="introPlayButton"
                      onClick={() => setPlaying(true)}
                      aria-label={`Play intro video: ${title}`}
                    >
                      <span className="introPlayIcon">
                        <Play size={25} fill="currentColor" aria-hidden="true" />
                      </span>
                      <span>
                        <strong>Play intro video</strong>
                        <small>Watch here in the page</small>
                      </span>
                    </button>
                  ) : (
                    <span className="introPlayButton isComingSoon" role="status">
                      <span className="introPlayIcon">
                        <Play size={25} fill="currentColor" aria-hidden="true" />
                      </span>
                      <span>
                        <strong>Intro video coming soon</strong>
                        <small>This cover will become the player</small>
                      </span>
                    </span>
                  )}
                  <a className="introCvButton" href="/api/cv" download>
                    <Download size={17} aria-hidden="true" />
                    Download CV
                  </a>
                </div>
              </div>

              <div className="introPortraitWrap" aria-hidden="true">
                <span className="introPortraitRing ringOne" />
                <span className="introPortraitRing ringTwo" />
                <img
                  className="introPortrait"
                  src="/praise-portrait-cutout.png"
                  alt=""
                />
                <span className="introPortraitBadge">
                  <img src="/profile-icon.jpg" alt="" />
                  <span>
                    <b>{profile.handle}</b>
                    <small>Full Stack Developer</small>
                  </span>
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
