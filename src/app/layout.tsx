import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://devapus.vercel.app";

export const viewport: Viewport = { themeColor: "#E4572E" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Praise Folorunso (@dev_apus), Full Stack Software Engineer",
    template: "%s, Praise Folorunso (@dev_apus)",
  },
  description:
    "Portfolio of Praise Oluwapelumi Folorunso, full stack software engineer in Ibadan, Nigeria. React, Next.js, NestJS, Node.js, TypeScript, Go, Rust, GraphQL, React Native and Solidity. Selected work, experience tree and a downloadable CV.",
  keywords: [
    "Praise Folorunso", "dev_apus", "full stack developer", "software engineer",
    "React", "Next.js", "NestJS", "Node.js", "TypeScript", "Go", "Rust",
    "GraphQL", "React Native", "Expo", "Solidity", "PostgreSQL", "MongoDB",
    "Redis", "BullMQ", "AWS", "Nigeria", "remote developer",
  ],
  authors: [{ name: "Praise Oluwapelumi Folorunso" }],
  icons: { icon: "/profile-icon.jpg", apple: "/profile-icon.jpg" },
  openGraph: {
    type: "website",
    title: "Praise Folorunso (@dev_apus), Full Stack Software Engineer",
    description:
      "I am Praise, a full stack developer. Selected work, experience tree, skills and a downloadable CV.",
    url: siteUrl,
    siteName: "Praise Folorunso, @dev_apus",
    images: [{ url: "/profile-icon.jpg", alt: "Praise Folorunso (@dev_apus) profile icon" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Praise Folorunso (@dev_apus), Full Stack Software Engineer",
    description: "Selected work, experience tree, skills and downloadable CV.",
    images: ["/profile-icon.jpg"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="cloud" style={{ width: 720, height: 260, top: "6%", left: -120 }} aria-hidden="true" />
        <div className="cloud" style={{ width: 820, height: 300, top: "34%", right: -220, animationDelay: "4s" }} aria-hidden="true" />
        <div className="cloud" style={{ width: 640, height: 240, bottom: "4%", left: "18%", animationDelay: "8s" }} aria-hidden="true" />
        <div className="blob b1" aria-hidden="true" />
        <div className="blob b2" aria-hidden="true" />
        <div className="blob b3" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
