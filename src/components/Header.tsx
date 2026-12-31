"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Approved Variant 2 header: PFP circle + name/handle, nav, coral pill. */
export default function Header({
  name = "Praise Folorunso",
  handle = "@dev_apus",
}: {
  name?: string;
  handle?: string;
  email?: string;
}) {
  const pathname = usePathname() || "/";
  const shortName = name.split(" ").filter(Boolean);
  const display =
    shortName.length > 1 ? `${shortName[0]} ${shortName[shortName.length - 1]}` : name;
  const links = [
    { href: "/", label: "Home", active: pathname === "/" },
    { href: "/projects", label: "Projects", active: pathname.startsWith("/projects") },
    { href: "/experience", label: "Experience", active: pathname.startsWith("/experience") },
    { href: "/#toolbox", label: "Toolbox", active: false },
    { href: "/about", label: "About", active: pathname.startsWith("/about") },
    { href: "/contact", label: "Contact", active: pathname.startsWith("/contact") },
  ];
  return (
    <header id="header">
      <Link className="brand" href="/" data-profile-icon>
        <span className="avatar">
          <img src="/profile-icon.jpg" alt={`${display} profile icon`} />
        </span>
        <span>
          <b>{display}</b>
          <small>{handle}</small>
        </span>
      </Link>
      <nav aria-label="Main navigation">
        {links.map((link) => (
          <Link
            key={link.href}
            className={link.active ? "on" : undefined}
            href={link.href}
            aria-current={link.active ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <Link className="btn magnetic" href="/contact">
        Let’s Talk
      </Link>
    </header>
  );
}
