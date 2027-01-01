import { useEffect } from "react";

export function useEffects() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = matchMedia("(hover:hover) and (pointer:fine)");
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.classList.remove("waiting");
          reveal.unobserve(target);
        }
      },
      { rootMargin: "0px 0px 32px" },
    );
    // Measure once before writing styles so every reveal doesn't force a layout.
    const items = document.querySelectorAll<HTMLElement>(
      ".feature-explorer > *, .section > *, #download > *, .plans article, .market article, footer > *",
    );
    const below = Array.from(items).filter(
      (el) => el.getBoundingClientRect().top > innerHeight,
    );
    for (const el of below) {
      const position = Array.from(el.parentElement!.children).indexOf(el);
      el.style.setProperty("--delay", 75 * (position % 5) + "ms");
      el.classList.add("waiting");
      reveal.observe(el);
    }
    const controller = new AbortController();
    const { signal } = controller;
    const visibility = new IntersectionObserver((entries) => {
      for (const entry of entries)
        entry.target.classList.toggle("offstage", !entry.isIntersecting);
    });
    document
      .querySelectorAll(
        ".hero,.screen,.app-desktop,.feature-scene,.frame,.stickyScene,#download",
      )
      .forEach((el) => visibility.observe(el));
    const lite =
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ??
        8) <= 4;
    document.documentElement.classList.toggle("lightweight", lite);
    document
      .querySelectorAll<HTMLElement>(
        ".cta.white,.taskbar > :not(aside),.plans article,.market article",
      )
      .forEach((el) => {
        const card = el.matches("article");
        const dock = el.matches(".taskbar > *");
        el.addEventListener(
          "pointermove",
          (e) => {
            if (
              reduced.matches ||
              !mouse.matches ||
              e.pointerType !== "mouse" ||
              (card && lite)
            )
              return;
            const r = el.getBoundingClientRect();
            const x = e.clientX - r.left,
              y = e.clientY - r.top;
            if (card) {
              el.style.setProperty("--spot", x + "px " + y + "px");
            } else {
              el.style.translate =
                (x - r.width / 2) * (dock ? 0.32 : 0.055) +
                "px " +
                ((y - r.height / 2) * (dock ? 0.26 : 0.14) - (dock ? 5 : 0)) +
                "px";
            }
          },
          { signal },
        );
        el.addEventListener(
          "pointerleave",
          () => {
            el.style.removeProperty("translate");
            el.style.removeProperty("--spot");
          },
          { signal },
        );
      });
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(".notch nav a"),
    );
    const sections = links.map((a) =>
      document.querySelector(a.hash === "#top" ? ".hero" : a.hash)!,
    );
    const spy = new IntersectionObserver(
      () => {
        links.forEach((a, i) => {
          const { top, bottom } = sections[i].getBoundingClientRect();
          if (top <= innerHeight * 0.41 + 1 && bottom >= innerHeight * 0.39 - 1)
            a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-39% 0px -59% 0px" },
    );
    sections.forEach((s) => spy.observe(s));
    return () => {
      controller.abort();
      reveal.disconnect();
      visibility.disconnect();
      spy.disconnect();
    };
  }, []);
}
