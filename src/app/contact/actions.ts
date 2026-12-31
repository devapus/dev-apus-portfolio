"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createMessage } from "@/lib/db";

function field(form: FormData, key: string, max: number): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function sendMessageAction(form: FormData): Promise<void> {
  // Honeypot. Real people never fill this hidden field.
  if (field(form, "website", 200)) redirect("/contact?sent=1");
  const name = field(form, "name", 120);
  const email = field(form, "email", 200).toLowerCase();
  const subject = field(form, "subject", 160);
  const message = field(form, "message", 5000);
  if (!name || !subject || message.length < 10 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    redirect(
      "/contact?error=" +
        encodeURIComponent("Please add your name, a valid email, a subject and a message of at least 10 characters."),
    );
  }
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0]?.trim() || headerList.get("x-real-ip") || "";
  const ipHash = ip ? createHash("sha256").update(ip).digest("hex") : undefined;
  const result = await createMessage({ name, email, subject, message, ipHash });
  if (!result.ok) {
    redirect("/contact?error=" + encodeURIComponent(result.error || "Message could not be sent. Please try again."));
  }
  redirect("/contact?sent=1");
}
