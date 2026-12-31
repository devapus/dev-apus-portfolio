"use client";

import { useEffect } from "react";

/**
 * Page interactions ported from the approved concept.
 * The portrait is deliberately never touched: no parallax, no transform.
 * Animation lives around it, orbiting cards, rings, chips, clouds, slider.
 */
export default function HomeEffects() {
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    const $ = (s: string) => document.querySelector(s);
    const $$ = (s: string) => [...document.querySelectorAll(s)];

    const loaderTimer = setTimeout(() => $("#loader")?.classList.add("done"), 1350);
    cleanups.push(() => clearTimeout(loaderTimer));

    // Heading word reveal
    $$("h2").forEach((h) => {
      if ((h as HTMLElement).dataset.split) return;
      (h as HTMLElement).dataset.split = "1";
      h.innerHTML = h.innerHTML
        .split(/(<i>.*?<\/i>|<br>|\s+)/)
        .filter(Boolean)
        .map((p) =>
          p.trim() && p !== "<br>" ? `<span class="word"><span>${p}</span></span>` : p,
        )
        .join(" ");
    });

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e, i) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).style.transitionDelay = `${(i % 4) * 90}ms`;
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.13 },
    );
    $$(".reveal,h2").forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());

    const onScroll = () => $("#header")?.classList.toggle("scrolled", window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    cleanups.push(() => window.removeEventListener("scroll", onScroll));

    // Magnetic buttons
    $$(".magnetic").forEach((b) => {
      const el = b as HTMLElement;
      const move = (e: Event) => {
        const me = e as MouseEvent;
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(me.clientX - r.left - r.width / 2) * 0.22}px,${(me.clientY - r.top - r.height / 2) * 0.32}px)`;
      };
      const leave = () => (el.style.transform = "");
      el.addEventListener("mousemove", move);
      el.addEventListener("mouseleave", leave);
      cleanups.push(() => {
        el.removeEventListener("mousemove", move);
        el.removeEventListener("mouseleave", leave);
      });
    });

    // Card tilt (cards only, never the portrait)
    $$(".tilt").forEach((c) => {
      const el = c as HTMLElement;
      const move = (e: Event) => {
        const me = e as MouseEvent;
        const r = el.getBoundingClientRect();
        const x = (me.clientX - r.left) / r.width - 0.5;
        const y = (me.clientY - r.top) / r.height - 0.5;
        el.style.rotate = `${-y * 5}deg ${x * 6}deg`;
      };
      const leave = () => (el.style.rotate = "");
      el.addEventListener("mousemove", move);
      el.addEventListener("mouseleave", leave);
      cleanups.push(() => {
        el.removeEventListener("mousemove", move);
        el.removeEventListener("mouseleave", leave);
      });
    });

    // Counters
    $$(".count").forEach((el) => {
      let n = 0;
      const to = Number((el as HTMLElement).dataset.to || "0");
      const t = setInterval(() => {
        el.textContent = String(++n);
        if (n >= to) clearInterval(t);
      }, 420);
      cleanups.push(() => clearInterval(t));
    });

    // FAQ accordion
    $$(".qa > button").forEach((b) => {
      const btn = b as HTMLButtonElement;
      const click = () => {
        const qa = btn.parentElement as HTMLElement;
        const ans = qa.querySelector(".ans") as HTMLElement;
        const open = qa.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(open));
        ans.style.maxHeight = open ? `${ans.scrollHeight}px` : "0";
      };
      btn.addEventListener("click", click);
      cleanups.push(() => btn.removeEventListener("click", click));
    });

    // How I Work carousel
    const slides = $$(".slide");
    const dots = $$(".dots i");
    if (slides.length) {
      let cur = 0;
      const go = (n: number) => {
        cur = (n + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle("on", i === cur));
        dots.forEach((d, i) => d.classList.toggle("on", i === cur));
      };
      const next = $("#next") as HTMLElement | null;
      const prev = $("#prev") as HTMLElement | null;
      const onNext = () => go(cur + 1);
      const onPrev = () => go(cur - 1);
      next?.addEventListener("click", onNext);
      prev?.addEventListener("click", onPrev);
      const timer = setInterval(() => go(cur + 1), 5200);
      cleanups.push(() => {
        clearInterval(timer);
        next?.removeEventListener("click", onNext);
        prev?.removeEventListener("click", onPrev);
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
