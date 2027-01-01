import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export function Flight({
  base,
  onScene,
}: {
  base: string;
  onScene: (scene: number) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const clip = video.current!;
    const track = clip.closest<HTMLElement>(".flight-track")!;
    const monitor = clip.closest<HTMLElement>(".monitor")!;
    const media = matchMedia(
      "(prefers-reduced-motion:no-preference) and (min-height:560px)",
    );
    const device = navigator as Navigator & {
      connection?: { saveData?: boolean };
      deviceMemory?: number;
    };
    let dispose = () => {};
    function setup() {
      dispose();
      track.dataset.flight = "off";
      if (
        !media.matches ||
        device.connection?.saveData ||
        !clip.canPlayType("video/mp4")
      )
        return;
      track.dataset.flight = "on";
      const light = innerWidth < 850 || (device.deviceMemory ?? 8) <= 4;
      const controller = new AbortController();
      const { signal } = controller;
      let stop = () => {};
      let frame = 0,
        scene = 0;
      // Coalesce rapid changes into one outstanding decode, in either direction.
      const seek = () => {
        if (
          !clip.seeking &&
          Number.isFinite(clip.duration) &&
          Math.abs(clip.currentTime - frame / 30) > 0.014
        )
          clip.currentTime = Math.min(frame / 30, clip.duration - 0.01);
      };
      const render = (p: number) => {
        const ramp = (a: number, b: number) =>
          Math.max(0, Math.min(1, (p - a) / (b - a)));
        frame = Math.round(180 * p);
        seek();
        const chapter =
          p < 0.36 ? 0 : p < 0.5 ? 1 : p < 0.62 ? 2 : p < 0.76 ? 3 : 0;
        if (chapter !== scene) {
          scene = chapter;
          onScene(scene);
        }
        const size = ramp(0, 0.22) * (1 - ramp(0.93, 1));
        monitor.style.setProperty("--expand", String(size));
        clip.style.objectPosition = 30 + 44 * ramp(0.69, 0.99) + "% center";
        monitor.style.setProperty(
          "--clouds",
          String(ramp(0.42, 0.5) * (1 - ramp(0.58, 0.68))),
        );
        monitor.style.setProperty(
          "--orbit",
          String(ramp(0.72, 0.82) * (1 - ramp(0.94, 1))),
        );
      };
      const reset = () => {
        controller.abort();
        stop();
        track.dataset.flight = "off";
        clip.removeAttribute("src");
        clip.load();
        onScene(0);
        for (const prop of ["--expand", "--clouds", "--orbit"])
          monitor.style.removeProperty(prop);
      };
      dispose = reset;
      clip.addEventListener("error", reset, { signal });
      clip.addEventListener("seeked", seek, { signal });
      clip.addEventListener("loadedmetadata", seek, { signal });
      clip.src = base + (light ? "/ascent-small.mp4" : "/ascent.mp4");
      Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
        .then(([{ gsap }, { ScrollTrigger }]) => {
          if (signal.aborted) return;
          gsap.registerPlugin(ScrollTrigger);

          const trigger = ScrollTrigger.create({
            trigger: track,
            start: () =>
              Math.max(
                0,
                track.getBoundingClientRect().top +
                  window.scrollY -
                  innerHeight * 0.55,
              ),
            end: "bottom bottom",
            invalidateOnRefresh: true,
            onUpdate: (self) => render(self.progress),
            onRefresh: (self) => render(self.progress),
          });
          stop = () => trigger.kill();
          render(trigger.progress);
        })
        .catch(() => {
          if (!signal.aborted) reset();
        });
    }
    setup();
    media.addEventListener("change", setup);
    return () => {
      media.removeEventListener("change", setup);
      dispose();
    };
  }, [base, onScene]);
  return (
    <div className="flight-film" aria-hidden="true">
      <img
        src={base + "/pad.webp"}
        width={1280}
        height={720}
        fetchPriority="high"
        alt=""
      />
      <video ref={video} playsInline muted preload="auto" />
    </div>
  );
}

export function FlightTitle() {
  return (
    <div className="flight-copy" aria-hidden="true">
      <div>
        Less switching.
        <br />
        More doing.
      </div>
      <div>
        Your desktop.
        <br />
        Elevated.
      </div>
    </div>
  );
}

export function FlightStatus({ scene }: { scene: number }) {
  const [title, detail] = [
    ["", ""],
    ["Focus", "25:00"],
    ["Alerts", "Focus complete"],
    ["Revenue", "$8,420 · Sample data"],
  ][scene];
  return (
    <motion.span
      key={scene}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className="grow text-left"
    >
      <b>{title}</b>
      <small>{detail}</small>
    </motion.span>
  );
}
