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
    document
      .querySelectorAll<HTMLElement>(
        ".section > *, #download > *, .plans article, footer > *",
      )
      .forEach((el) => {
        el.style.setProperty(
          "--delay",
          55 * (Array.from(el.parentElement!.children).indexOf(el) % 5) + "ms",
        );
        if (el.getBoundingClientRect().top > innerHeight) {
          el.classList.add("waiting");
          reveal.observe(el);
        }
      });
    const controller = new AbortController();
    const { signal } = controller;
    document.querySelectorAll<HTMLElement>(".cta.white").forEach((el) => {
      el.addEventListener(
        "pointermove",
        (e) => {
          if (reduced.matches || !mouse.matches || e.pointerType !== "mouse")
            return;
          const r = el.getBoundingClientRect();
          el.style.translate =
            (e.clientX - r.left - r.width / 2) * 0.055 +
            "px " +
            (e.clientY - r.top - r.height / 2) * 0.14 +
            "px";
        },
        { signal },
      );
      el.addEventListener(
        "pointerleave",
        () => el.style.removeProperty("translate"),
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
      spy.disconnect();
    };
  }, []);
}
