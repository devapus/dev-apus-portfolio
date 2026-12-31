import {
  Document, Page, StyleSheet, Text, View,
} from "@react-pdf/renderer";
import type { PortfolioData } from "./types";

/**
 * Dynamic CV PDF, generated from the same data as the site/admin.
 * ATS-friendly by construction: single column, standard headings,
 * selectable text, keyword-rich skill lines. Designed, not plain:
 * accent rule, mono-style labels, hairline separators.
 */

const ACCENT = "#E4572E"; // Coral orange accent (Praise, 31 Dec 2026)
const INK = "#10151d";
const BODY = "#2b3442";
const MUTED = "#5d6878";
const HAIRLINE = "#dde2ea";

const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 30,
    paddingHorizontal: 40,
    fontFamily: "Helvetica",
    fontSize: 8.8,
    lineHeight: 1.36,
    color: BODY,
  },
  name: { fontSize: 20, lineHeight: 1.2, fontFamily: "Helvetica-Bold", color: INK },
  headline: { fontSize: 11.5, lineHeight: 1.35, fontFamily: "Helvetica-Bold", color: ACCENT, marginTop: 6 },
  contact: { fontSize: 9, color: MUTED, marginTop: 7, lineHeight: 1.6 },
  topRule: { height: 2.5, backgroundColor: ACCENT, marginTop: 10, marginBottom: 4 },
  sectionTitle: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: ACCENT,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    marginTop: 8,
    marginBottom: 5,
    paddingBottom: 4,
    borderBottomWidth: 0.75,
    borderBottomColor: HAIRLINE,
  },
  para: { fontSize: 9, lineHeight: 1.42 },
  skillLine: { fontSize: 9, lineHeight: 1.42, marginBottom: 1.5 },
  skillCat: { fontFamily: "Helvetica-Bold", color: INK },
  entryTitle: { fontSize: 10, fontFamily: "Helvetica-Bold", color: INK, marginTop: 6 },
  entryMeta: { fontSize: 9, color: MUTED, marginTop: 1.5, fontFamily: "Helvetica-Oblique" },
  bulletRow: { flexDirection: "row", marginTop: 2.5, paddingRight: 6 },
  bulletMark: { width: 12, color: ACCENT, fontFamily: "Helvetica-Bold" },
  bulletText: { flex: 1, fontSize: 9, lineHeight: 1.4 },
  stackLine: { fontSize: 9, color: MUTED, marginTop: 3 },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 40,
    right: 40,
    fontSize: 8,
    color: MUTED,
    textAlign: "center",
  },
});

function Bullets({ items }: { items: string[] }) {
  return (
    <View>
      {items.map((item) => (
        <View key={item} style={styles.bulletRow} wrap={false}>
          <Text style={styles.bulletMark}>•</Text>
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

export function CvDocument({ data }: { data: PortfolioData }) {
  const { profile, skills, projects, experience } = data;
  const pubProjects = projects.filter((p) => p.published !== false);
  const cvProjects = [...pubProjects.filter((p) => p.featured), ...pubProjects.filter((p) => !p.featured)].slice(0, 4);
  const cvExperience = experience.filter((e) => e.published !== false && e.type !== "Root");
  const cvSkills = skills.filter((g) => g.published !== false);

  return (
    <Document
      title={`${profile.name}, CV`}
      author={profile.name}
      subject={`${profile.headline}, Curriculum Vitae`}
      keywords="full stack developer, software engineer, React, Next.js, NestJS, Node.js, TypeScript, Go, Rust, GraphQL, React Native, Expo, Solidity, PostgreSQL, MongoDB, MySQL, Redis, BullMQ, SQLite, AWS, REST API"
    >
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.headline}>
          {profile.headline} | React, Next.js, NestJS, Node.js, TypeScript, Go, React Native
        </Text>
        <Text style={styles.contact}>
          {profile.location} | {profile.timezone} | Open to remote work worldwide{"\n"}
          Email: {profile.email} | GitHub: github.com/devapus | LinkedIn: linkedin.com/in/devapus | Telegram: @devapus{"\n"}
          Availability: can start within one week
        </Text>
        <View style={styles.topRule} />

        <Text style={styles.sectionTitle}>Professional Summary</Text>
        <Text style={styles.para}>{profile.summary}</Text>

        <Text style={styles.sectionTitle}>Technical Skills</Text>
        {cvSkills.map((group) => (
          <Text key={group.id} style={styles.skillLine}>
            <Text style={styles.skillCat}>{group.category}: </Text>
            {group.skills.join(", ")}
          </Text>
        ))}

        <Text style={styles.sectionTitle}>Professional Experience</Text>
        {cvExperience.map((e) => (
          <View key={e.id}>
            <Text style={styles.entryTitle}>{e.role}, {e.org}</Text>
            <Text style={styles.entryMeta}>{e.period} | {e.location}</Text>
            {e.summary && e.summary !== e.highlights[0] ? (<Text style={[styles.para, { marginTop: 3 }]}>{e.summary}</Text>) : null}
            <Bullets items={e.highlights.slice(0, 2)} />
            <Text style={styles.stackLine}>Technologies: {e.stack.join(", ")}</Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Selected Projects</Text>
        {cvProjects.map((p) => (
          <View key={p.id}>
            <Text style={styles.entryTitle}>{p.title}</Text>
            <Text style={styles.entryMeta}>{p.role} | {p.period} | Status: {p.status}</Text>
            <Text style={[styles.para, { marginTop: 3 }]}>{p.summary}</Text>
            <Bullets items={p.highlights.slice(0, 1)} />
          </View>
        ))}

        <Text style={styles.sectionTitle}>Education</Text>
        {profile.education.map((e) => (
          <Text key={e.title} style={[styles.para, { marginTop: 3 }]}>
            <Text style={styles.skillCat}>{e.title}</Text>, {e.institution} | {e.period}
          </Text>
        ))}

        <Text style={styles.sectionTitle}>Certifications</Text>
        <Text style={styles.para}>{profile.certifications.join("  ·  ")}</Text>


        <Text style={styles.footer} fixed>
          {profile.name}, {profile.headline}, generated from live portfolio data
        </Text>
      </Page>
    </Document>
  );
}
