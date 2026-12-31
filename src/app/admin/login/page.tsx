import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import Header from "@/components/Header";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { getData } from "@/lib/db";
import { loginAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;
  const { profile } = await getData();
  const configured = adminConfigured();

  return (
    <>
      <Header name={profile.name} handle={profile.handle} email={profile.email} />
      <main className="login-wrap">
        <div className="card">
          <p className="eyebrow">Admin</p>
          <h1 style={{ fontSize: 24, marginTop: 10 }}>Sign in to manage the portfolio</h1>
          <p className="card-note" style={{ marginTop: 6 }}>
            Projects, experience, skills and profile, the CV regenerates from the same data.
          </p>

          {!configured && (
            <div className="notice" role="status">
              <strong>Admin is not set up yet.</strong> Set <span className="mono">ADMIN_EMAIL</span>,{" "}
              <span className="mono">ADMIN_PASSWORD_HASH</span> (or <span className="mono">ADMIN_PASSWORD</span>)
              and <span className="mono">AUTH_SECRET</span> in the environment, locally in{" "}
              <span className="mono">.env.local</span>, on Vercel in project settings. See the README.
              There are no default credentials.
            </div>
          )}
          {error && (
            <div className="notice notice-error" role="alert">{error}</div>
          )}

          <form action={loginAction}>
            <div className="field">
              <label htmlFor="email">Admin email</label>
              <input id="email" name="email" type="email" autoComplete="username" required disabled={!configured} />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" autoComplete="current-password" required disabled={!configured} />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={!configured}>
                <Lock size={16} /> Sign in
              </button>
              <Link href="/" className="btn btn-secondary">Back to site</Link>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
