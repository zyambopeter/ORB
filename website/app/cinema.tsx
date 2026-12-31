import { useState, useRef, useEffect } from "react";
import { Play, Pause, Maximize, Minimize, X, RotateCcw } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { Demo, base } from "./island";

const chapters = [
  [0, "Control your music"],
  [1, "Start a focus session"],
  [2, "Capture a quick note"],
  [3, "Compare time zones"],
  [4, "Explore sample revenue"],
  [7, "Check AI usage"],
  [5, "Change the wallpaper"],
  [6, "Try a notification"],
] as const;
const seconds = 5;
const length = chapters.length * seconds;
const clock = (time: number) =>
  "0:" + String(Math.floor(time)).padStart(2, "0");

function TourPlayer() {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(!reduced);
  const [exploring, explore] = useState(false);
  const [time, seek] = useState(0);
  const [wide, expand] = useState(false);
  const player = useRef<HTMLDivElement>(null);
  const [step, title] =
    chapters[Math.min(chapters.length - 1, Math.floor(time / seconds))];
  useEffect(() => {
    const sync = () => expand(document.fullscreenElement === player.current);
    const visibility = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (!playing) return;
    let previous = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const delta = (now - previous) / 1000;
      previous = now;
      seek((t) => Math.min(length, t + delta));
    }, 200);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => {
    if (time >= length) setPlaying(false);
  }, [time]);
  async function fullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    if (wide) {
      expand(false);
      return;
    }
    try {
      await player.current!.requestFullscreen();
    } catch {
      expand(true);
    }
  }
  const pause = () => {
    setPlaying(false);
    explore(true);
  };
  return (
    <div ref={player} className="tour-player" data-wide={wide}>
      <div
        className="tour-stage"
        onPointerDownCapture={pause}
        onWheelCapture={pause}
        onKeyDownCapture={pause}
      >
        <Demo launch={1} step={exploring ? undefined : step} guided />
      </div>
      <div className="tour-controls">
        <button
          aria-label={
            playing
              ? "Pause tour"
              : time === length
                ? "Replay tour"
                : "Play tour"
          }
          onClick={() => {
            if (time === length) seek(0);
            explore(false);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause /> : time === length ? <RotateCcw /> : <Play />}
        </button>
        <div className="tour-timeline">
          <div>
            <span>
              {exploring
                ? "Explore the island"
                : time === length
                  ? "Tour complete"
                  : title}
            </span>
            <span>
              {clock(time)} / {clock(length)}
            </span>
          </div>
          <input
            aria-label="Tour position"
            type="range"
            min={0}
            max={length}
            step={1}
            value={time}
            onChange={(e) => {
              const next = Number(e.target.value);
              seek(next);
              explore(false);
            }}
          />
        </div>
        <button
          aria-label={wide ? "Exit fullscreen" : "Fullscreen"}
          onClick={fullscreen}
        >
          {wide ? <Minimize /> : <Maximize />}
        </button>
      </div>
    </div>
  );
}

export function Showcase({ launch }: { launch: number }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  const recording = process.env.NEXT_PUBLIC_ORB_VIDEO;
  return (
    <>
      <Demo
        launch={launch}
        watch={() => {
          document.querySelector<HTMLAudioElement>("#demo audio")?.pause();
          modal.current?.showModal();
          setActive(true);
        }}
      />
      <dialog
        ref={modal}
        className="cinema"
        aria-label="ORB product demo"
        onClose={() => setActive(false)}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <button
          className="close-cinema"
          aria-label="Close demo"
          onClick={() => modal.current?.close()}
        >
          <X size={18} />
        </button>
        {active &&
          (recording && !failed ? (
            <video
              controls
              playsInline
              autoPlay
              poster={base + "/launch.webp"}
              src={base + recording}
              onError={() => setFailed(true)}
            />
          ) : (
            <TourPlayer />
          ))}
      </dialog>
    </>
  );
}
