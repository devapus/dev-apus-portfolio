import Link from "next/link";

/** Approved Variant 2 header: PFP circle + name/handle, nav, coral pill. */
export default function Header({
  name = "Praise Folorunso",
  handle = "@dev_apus",
  email = "folorunsopraise580@gmail.com",
}: {
  name?: string;
  handle?: string;
  email?: string;
}) {
  const shortName = name.split(" ").filter(Boolean);
  const display = shortName.length > 1 ? `${shortName[0]} ${shortName[shortName.length - 1]}` : name;
  return (
    <header id="header">
      <Link className="brand" href="/#top" data-profile-icon>
        <span className="avatar">
          {/* Praise's X profile icon */}
          <img src="/profile-icon.jpg" alt={`${display} profile icon`} />
        </span>
        <span>
          <b>{display}</b>
          <small>{handle}</small>
        </span>
      </Link>
      <nav>
        <Link className="on" href="/#top">Home</Link>
        <Link href="/#work">Projects</Link>
        <Link href="/#toolbox">Toolbox</Link>
        <Link href="/#about">About Me</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
      <a className="btn magnetic" href={`mailto:${email}`}>
        Let’s Talk
      </a>
    </header>
  );
}
