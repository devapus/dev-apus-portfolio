export type IntroVideo =
  | { kind: "youtube"; embedUrl: string; thumbnailUrl: string }
  | { kind: "vimeo"; embedUrl: string }
  | { kind: "file"; src: string; mimeType: "video/mp4" | "video/webm" };

const YOUTUBE_ID = /^[A-Za-z0-9_-]{6,20}$/;
const VIMEO_ID = /^\d{5,15}$/;

function youtubeVideo(id: string | null | undefined): IntroVideo | null {
  if (!id || !YOUTUBE_ID.test(id)) return null;
  return {
    kind: "youtube",
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

function vimeoVideo(id: string | null | undefined, hash?: string | null): IntroVideo | null {
  if (!id || !VIMEO_ID.test(id)) return null;
  const params = new URLSearchParams({ autoplay: "1", dnt: "1" });
  if (hash && /^[A-Za-z0-9]+$/.test(hash)) params.set("h", hash);
  return {
    kind: "vimeo",
    embedUrl: `https://player.vimeo.com/video/${id}?${params.toString()}`,
  };
}

/**
 * Accepts only the video sources the admin promises to support.
 * Returning null is deliberate: unknown embeds never reach the public page.
 */
export function parseIntroVideo(rawValue: string | null | undefined): IntroVideo | null {
  const value = (rawValue || "").trim();
  if (!value) return null;

  const directPath = value.split(/[?#]/, 1)[0].toLowerCase();
  if (value.startsWith("/") && !value.startsWith("//")) {
    if (directPath.endsWith(".mp4")) return { kind: "file", src: value, mimeType: "video/mp4" };
    if (directPath.endsWith(".webm")) return { kind: "file", src: value, mimeType: "video/webm" };
    return null;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be") return youtubeVideo(parts[0]);
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") return youtubeVideo(url.searchParams.get("v"));
    if (["embed", "shorts", "live"].includes(parts[0] || "")) {
      return youtubeVideo(parts[1]);
    }
    return null;
  }

  if (host === "player.vimeo.com") {
    if (parts[0] === "video") return vimeoVideo(parts[1], url.searchParams.get("h"));
    return null;
  }
  if (host === "vimeo.com") {
    const id = [...parts].reverse().find((part) => VIMEO_ID.test(part));
    return vimeoVideo(id, url.searchParams.get("h"));
  }

  if (directPath.endsWith(".mp4")) return { kind: "file", src: value, mimeType: "video/mp4" };
  if (directPath.endsWith(".webm")) return { kind: "file", src: value, mimeType: "video/webm" };
  return null;
}

export function isSupportedIntroVideoUrl(value: string): boolean {
  return parseIntroVideo(value) !== null;
}

export function isSupportedPosterUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
