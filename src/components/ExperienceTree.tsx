"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Experience, ExperiencePage } from "@/lib/types";

const BATCH = 3;
const FILTERS = [
  { id: "all", label: "All years" },
  { id: "2026", label: "2026" },
  { id: "2025", label: "2025" },
  { id: "2024", label: "2024" },
  { id: "earlier", label: "Earlier · Roots" },
] as const;

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmt(d?: string | null): string {
  if (!d) return "Present";
  const [y, m] = d.split("-");
  return `${MON[Number(m) - 1] || ""} ${y}`;
}
function yearOf(e: Experience): number {
  return Number((e.startDate || "").slice(0, 4)) || 0;
}

async function fetchPage(year: string, cursor: string | null): Promise<ExperiencePage> {
  const params = new URLSearchParams({ limit: String(BATCH), year });
  if (cursor) params.set("cursor", cursor);
  const res = await fetch(`/api/experience?${params.toString()}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Experience request failed (${res.status})`);
  return (await res.json()) as ExperiencePage;
}

/**
 * Progressive experience tree. Initial batch is server-rendered; Show More
 * and year filters fetch further batches from /api/experience (cursor
 * pagination), so hundreds of entries never load at once.
 */
export default function ExperienceTree({
  initial,
  initialTotal,
  initialCursor,
  mode = "full",
}: {
  initial: Experience[];
  initialTotal: number;
  initialCursor: string | null;
  mode?: "preview" | "full";
}) {
  const [filter, setFilter] = useState<string>("all");
  const [items, setItems] = useState<Experience[]>(initial);
  const [total, setTotal] = useState(initialTotal);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openDetail, setOpenDetail] = useState<Record<string, boolean>>({});
  const autoTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const treeRef = useRef<HTMLDivElement>(null);

  const stopAuto = useCallback(() => {
    if (autoTimer.current) clearInterval(autoTimer.current);
    autoTimer.current = null;
  }, []);
  useEffect(() => stopAuto, [stopAuto]);

  const loadFirst = useCallback(async (year: string) => {
    setLoading(true);
    setError("");
    try {
      const page = await fetchPage(year, null);
      setItems(page.items);
      setTotal(page.total);
      setCursor(page.nextCursor);
    } catch {
      setError("Could not load experience. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!cursor || loading) return false;
    setLoading(true);
    setError("");
    try {
      const page = await fetchPage(filter, cursor);
      setItems((prev) => [...prev, ...page.items]);
      setTotal(page.total);
      setCursor(page.nextCursor);
      return page.nextCursor !== null;
    } catch {
      setError("Could not load more experience. Please try again.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [cursor, filter, loading]);

  // Card perspective tilt on hover (cards only, portrait stays static)
  useEffect(() => {
    const move = (e: MouseEvent) => {
      const c = (e.target as HTMLElement).closest?.(".xt-card") as HTMLElement | null;
      if (!c) return;
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = `translateY(-7px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
    };
    const out = (e: MouseEvent) => {
      const c = (e.target as HTMLElement).closest?.(".xt-card") as HTMLElement | null;
      if (c && !c.contains(e.relatedTarget as Node)) c.style.transform = "";
    };
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseout", out);
    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseout", out);
    };
  }, []);

  const onFilter = (year: string) => {
    stopAuto();
    setFilter(year);
    setOpenDetail({});
    void loadFirst(year);
  };

  const onMore = async () => {
    const before = items.length;
    await loadMore();
    requestAnimationFrame(() => {
      const entries = treeRef.current?.querySelectorAll(".xt-entry");
      entries?.[before]?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const onLess = () => {
    stopAuto();
    setOpenDetail({});
    void loadFirst(filter);
    document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" });
  };

  const onFull = async () => {
    stopAuto();
    if (filter !== "all") {
      setFilter("all");
      await loadFirst("all");
    }
    // Progressive full-tree reveal, batch by batch.
    autoTimer.current = setInterval(() => {
      void (async () => {
        const more = await loadMoreRef.current();
        if (!more) stopAuto();
      })();
    }, 750);
  };
  const loadMoreRef = useRef(loadMore);
  loadMoreRef.current = loadMore;

  const hasMore = cursor !== null;
  const rootReached = filter === "all" && !hasMore && items.length > 0;
  const countLabel =
    filter === "all"
      ? "tree entries"
      : filter === "earlier"
        ? "earlier milestones"
        : `${filter} experiences`;
  const anyLive = items.some((e) => !e.endDate);

  return (
    <>
      <p className="xt-count" style={{ marginTop: 18 }}>
        Showing <b>{items.length}</b> of <b>{total}</b> {countLabel}, recent first
      </p>
      {mode === "full" && (
      <div className="xt-controls" role="group" aria-label="Filter experience by year">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`xt-chip${filter === f.id ? " on" : ""}`}
            onClick={() => onFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      )}

      <div className="xt-tree" ref={treeRef}>
        <div className="xt-trunk">
          <div
            className="xt-fill"
            style={{ height: total ? `${Math.round((items.length / total) * 100)}%` : "0%" }}
          />
        </div>
        {items.map((e, i) => {
          const live = !e.endDate;
          const root = e.type === "Root";
          const parallel = live && anyLive && items.filter((o) => !o.endDate).length > 1;
          const open = Boolean(openDetail[e.id]);
          return (
            <div
              key={e.id}
              className={`xt-entry ${i % 2 ? "right" : "left"}${root ? " xt-root" : ""}`}
            >
              <div className="xt-node">
                <span
                  className={`xt-dot${live ? " live" : ""}`}
                  style={{ animationDelay: `${i * 0.09}s` }}
                />
                <span className="xt-year">{root ? "2018" : yearOf(e)}</span>
              </div>
              <article className="glass xt-card" style={{ animationDelay: `${i * 0.12}s` }}>
                <div className="xt-top">
                  <span className="xt-type">{e.type}</span>
                  {live && <span className="xt-live">Present</span>}
                  {parallel && <span className="xt-par">Parallel branch</span>}
                </div>
                <h3>{e.role}</h3>
                <div className="xt-co">{e.org}</div>
                <p className="xt-meta">
                  {fmt(e.startDate)} to {fmt(e.endDate)} · {e.location}
                </p>
                <ul>
                  {e.highlights.slice(0, 2).map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <div
                  className="xt-detail"
                  style={{ maxHeight: open ? 480 : 0 }}
                >
                  <ul>
                    {e.highlights.slice(2).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  {e.detail && <p>{e.detail}</p>}
                </div>
                <button
                  type="button"
                  className="xt-more"
                  aria-expanded={open}
                  onClick={() => setOpenDetail((s) => ({ ...s, [e.id]: !open }))}
                >
                  {open ? "Less detail ↑" : "More detail ↓"}
                </button>
                <div className="xt-stack">
                  {e.stack.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
              </article>
            </div>
          );
        })}
        {items.length === 0 && !loading && (
          <p className="sub" style={{ textAlign: "center", margin: "40px auto" }}>
            No experience in this period yet.
          </p>
        )}
      </div>

      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}

      {mode === "preview" ? (
        <div className="xt-actions">
          <a className="xt-btn" href="/experience">
            View more experience
          </a>
        </div>
      ) : (
      <div className="xt-actions">
        {hasMore && (
          <button type="button" className="xt-btn" onClick={onMore} disabled={loading}>
            {loading
              ? "Loading…"
              : `Show more experience ↓ (${Math.min(BATCH, total - items.length)} more)`}
          </button>
        )}
        {!(filter === "all" && !hasMore) && (
          <button type="button" className="xt-btn ghost" onClick={onFull} disabled={loading}>
            View full experience tree
          </button>
        )}
        {items.length > BATCH && (
          <button type="button" className="xt-btn ghost" onClick={onLess} disabled={loading}>
            Show less ↑
          </button>
        )}
      </div>
      )}
      {mode === "full" && rootReached && <p className="xt-end">Root reached. This is where it started.</p>}
    </>
  );
}
