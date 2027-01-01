"use client";
import { Flight, FlightTitle, FlightStatus } from "./flight";
import { Countdown, Revenue } from "./instruments";
import { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Music2,
  Timer,
  NotebookPen,
  Globe2,
  ChartNoAxesCombined,
  Palette,
  Bell,
  ChevronUp,
  RotateCcw,
  Plus,
  Wifi,
  Volume2,
  BatteryFull,
  Folder,
  Search,
  Mail,
  MessageCircle,
  CodeXml,
  Bot,
  Activity,
  Clipboard,
  File,
} from "lucide-react";

export const base = process.env.NEXT_PUBLIC_BASE || "";
export const defaults = {
  size: 100,
  shape: 30,
  position: 50,
  colour: "#060608",
  opacity: 98,
  speed: 100,
  wall: 0,
};
export const walls = ["Alpine sunset", "Silver peaks", "Midnight", "Graphite"];
const songs = ["Afterglow", "Still Water", "First Light"];
const tabs = [
  "Music",
  "Focus",
  "Notes",
  "Clocks",
  "Founder",
  "Theme",
  "Alerts",
  "AI usage",
];
const icons = [
  Music2,
  Timer,
  NotebookPen,
  Globe2,
  ChartNoAxesCombined,
  Palette,
  Bell,
  Bot,
];
function padded(n: number) {
  return String(n).padStart(2, "0");
}
function duration(n: number) {
  return Math.floor(n / 60) + ":" + padded(n % 60);
}
export function Windows() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
    >
      <path d="M0 0h7.5v7.5H0zM8.5 0H16v7.5H8.5zM0 8.5h7.5V16H0zM8.5 8.5H16V16H8.5z" />
    </svg>
  );
}
export function Wallpaper({
  wall,
  eager = false,
}: {
  wall: number;
  eager?: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const nearby = useInView(frame, {
    once: true,
    margin: "360px 0px",
    initial: eager,
  });
  const [loaded, setLoaded] = useState(eager);
  const image = wall === 4 ? "launch" : "alpine";
  return (
    <div ref={frame} className={"wall wall" + wall}>
      {wall !== 3 && (eager || nearby) && (
        <picture>
          <source
            type="image/avif"
            srcSet={[640, 960, 1280, 1672]
              .map(
                (w) =>
                  base + "/wallpapers/" + image + "-" + w + ".avif " + w + "w",
              )
              .join(", ")}
            sizes={
              eager
                ? "(max-width: 800px) 95vw, (max-width: 1333px) 90vw, 1200px"
                : "auto, (max-width: 800px) 94vw, 620px"
            }
          />
          <img
            alt=""
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            width={1672}
            height={941}
            fetchPriority={eager ? "high" : "low"}
            src={base + "/" + image + ".webp"}
            ref={(image) => {
              if (image?.complete && image.naturalWidth) setLoaded(true);
            }}
            onLoad={() => setLoaded(true)}
            className={loaded ? "ready" : ""}
          />
        </picture>
      )}
    </div>
  );
}
export function Wave({ active = true }) {
  return (
    <span aria-hidden className={"wave " + (active ? "active" : "")}>
      {[9, 18, 12, 24, 16, 8, 14].map((n, i) => (
        <i key={i} style={{ height: n, animationDelay: -i * 0.34 + "s" }} />
      ))}
    </span>
  );
}
export function Artwork() {
  return <span className="art" aria-hidden />;
}
export function Stats({ week = false }: { week?: boolean }) {
  return (
    <div className="stats">
      <div>
        <small>Simulated revenue · {week ? "7 days" : "30 days"}</small>
        <Revenue amount={week ? 1830 : 8420} />
      </div>
      <svg viewBox="0 0 150 60" width="130" aria-label="Sample revenue trend">
        <path
          key={String(week)}
          pathLength="1"
          stroke="#90e6bc"
          strokeWidth="2.5"
          fill="none"
          d={
            week
              ? "M0 50 20 39 40 45 60 30 80 32 100 12 120 20 150 9"
              : "M0 48 15 35 27 41 40 34 56 38 61 25 75 23 89 30 95 24 110 10 124 18 140 9 150 4"
          }
        />
      </svg>
    </div>
  );
}
export function Demo({
  launch,
  watch,
  step,
  guided = false,
}: {
  launch: number;
  watch?: () => void;
  step?: number;
  guided?: boolean;
}) {
  const monitor = useRef<HTMLDivElement>(null);
  const visible = useInView(monitor);
  const reduced = useReducedMotion();
  const [scene, setScene] = useState(0);
  const [open, setOpen] = useState(false),
    [tab, pick] = useState(0),
    [song, select] = useState(0),
    [playing, play] = useState(false),
    [elapsed, seek] = useState(0);
  const [now, tick] = useState(0),
    [end, run] = useState(0),
    [left, setLeft] = useState(1500),
    [tasks, setTasks] = useState<{ name: string; done: boolean }[]>([]);
  const [note, write] = useState(""),
    [week, setWeek] = useState(false),
    [theme, change] = useState(4),
    [alert, notify] = useState(""),
    [zone, setZone] = useState("Asia/Tokyo");
  const preview =
    !guided && !open && !playing && !end && theme === 4 && !reduced ? scene : 0;
  const audio = useRef<HTMLAudioElement>(null),
    hover = useRef(0),
    toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (step === undefined) return;
    setOpen(true);
    pick(step);
  }, [step]);
  const island = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = island.current;
    if (!node || !open) return;
    let last = -Infinity;
    function switchTool(event: WheelEvent) {
      if (
        event.ctrlKey ||
        !event.deltaY ||
        (event.target as Element).closest("textarea,select,input")
      )
        return;
      const pane = (event.target as Element).closest(".pane");
      if (pane && pane.scrollHeight > pane.clientHeight) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (performance.now() - last < 450) return;
      last = performance.now();
      pick((i) => (i + Math.sign(event.deltaY) + tabs.length) % tabs.length);
    }
    node.addEventListener("wheel", switchTool, { passive: true });
    return () => node.removeEventListener("wheel", switchTool);
  }, [open]);
  const seconds = end ? Math.max(0, Math.ceil((end - now) / 1000)) : left;
  useEffect(() => {
    if (launch) {
      setOpen(true);
      toggle.current?.focus({ preventScroll: true });
    }
  }, [launch]);
  useEffect(() => {
    if (!visible && !end) return;
    tick(Date.now());
    const i = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(i);
  }, [visible, end]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        if (toggle.current?.parentElement?.contains(document.activeElement))
          toggle.current.focus();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => {
      clearTimeout(hover.current);
      window.removeEventListener("keydown", close);
    };
  }, []);
  useEffect(() => {
    if (end && now >= end) {
      run(0);
      setLeft(0);
      notify("Focus session complete");
    }
  }, [now, end]);
  useEffect(() => {
    if (!alert) return;
    const id = setTimeout(() => notify(""), 3200);
    return () => clearTimeout(id);
  }, [alert]);
  function listen() {
    audio.current
      ?.play()
      .catch(() => notify("Playback unavailable in this browser"));
  }
  function next(n: number) {
    const x = (song + n + 3) % 3;
    select(x);
    seek(0);
    if (audio.current) {
      audio.current.src = base + "/" + x + ".mp3";
      listen();
    }
  }
  function clock(timeZone?: string) {
    return now
      ? new Date(now).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          timeZone,
        })
      : "—";
  }
  return (
    <motion.div
      ref={monitor}
      id={guided ? undefined : "demo"}
      className="monitor"
    >
      <div className="screen">
        {!guided && <Flight base={base} onScene={setScene} />}
        {(guided || theme !== 4) && (
          <div className="scenery">
            <Wallpaper eager wall={theme} />
          </div>
        )}
        {!guided && theme === 4 && !open && <FlightTitle />}
        <audio
          ref={audio}
          preload="none"
          src={base + "/" + song + ".mp3"}
          onPlay={() => play(true)}
          onPause={() => play(false)}
          onEnded={() => next(1)}
          onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
        />
        <motion.div
          ref={island}
          data-scene={preview}
          layout="size"
          transition={{ type: "spring", stiffness: 330, damping: 29 }}
          className={"island " + (open ? "expanded" : "") + " tone" + theme}
          onMouseEnter={() => {
            if (matchMedia("(hover:hover)").matches && !open)
              hover.current = window.setTimeout(() => setOpen(true), 350);
          }}
          onMouseLeave={() => clearTimeout(hover.current)}
          onPointerDown={() => clearTimeout(hover.current)}
        >
          <button
            ref={toggle}
            className="summary"
            aria-expanded={open}
            title={open ? "Collapse island" : "Expand island"}
            onClick={() => {
              if (preview) pick([0, 1, 6, 4][preview]);
              setOpen(!open);
            }}
          >
            {preview ? (
              preview === 1 ? (
                <Timer size={21} />
              ) : preview === 2 ? (
                <Bell size={21} />
              ) : (
                <ChartNoAxesCombined size={21} />
              )
            ) : tab === 0 ? (
              <Artwork />
            ) : (
              <img alt="" width="30" height="30" src={base + "/orb.svg"} />
            )}
            {preview ? (
              <FlightStatus scene={preview} />
            ) : (
              <span className="grow text-left">
                <b>{tab === 0 ? songs[song] : tabs[tab]}</b>
                <small>
                  {tab === 0
                    ? "ORB Sessions"
                    : tab === 1
                      ? duration(seconds)
                      : "Interactive preview"}
                </small>
              </span>
            )}
            {preview ? (
              <ChevronUp size={16} style={{ rotate: "180deg" }} />
            ) : open ? (
              <ChevronUp size={19} />
            ) : tab === 0 ? (
              <Wave active={playing} />
            ) : (
              <span>{clock()}</span>
            )}
          </button>
          {open && (
            <div className="panel">
              <div className="tabs">
                {tabs.map((n, i) => {
                  const Icon = icons[i];
                  return (
                    <button
                      key={n}
                      aria-label={n}
                      data-tip={n}
                      aria-pressed={tab === i}
                      onClick={() => pick(i)}
                    >
                      <Icon size={17} />
                    </button>
                  );
                })}
              </div>
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduced ? 0 : 0.19 }}
                className="pane"
              >
                {tab === 0 && (
                  <>
                    <div className="flex items-center gap-3">
                      <small>{duration(Math.floor(elapsed))}</small>
                      <input
                        type="range"
                        aria-label="Playback position"
                        max={24}
                        value={elapsed}
                        step=".1"
                        onChange={(e) => {
                          if (audio.current)
                            audio.current.currentTime = Number(e.target.value);
                          seek(Number(e.target.value));
                        }}
                      />
                      <small>0:24</small>
                    </div>
                    <div className="controls">
                      <button
                        aria-label="Previous track"
                        onClick={() => next(-1)}
                      >
                        <SkipBack />
                      </button>
                      <button
                        className="round"
                        aria-label={playing ? "Pause music" : "Play music"}
                        onClick={() =>
                          playing ? audio.current?.pause() : listen()
                        }
                      >
                        {playing ? <Pause /> : <Play />}
                      </button>
                      <button aria-label="Next track" onClick={() => next(1)}>
                        <SkipForward />
                      </button>
                    </div>
                    <small>Original demo audio · {song + 1} of 3</small>
                  </>
                )}
                {tab === 1 && (
                  <>
                    <div className="controls">
                      <Countdown seconds={seconds}>
                        {duration(seconds)}
                      </Countdown>
                      <button
                        className="round"
                        aria-label={end ? "Pause timer" : "Start timer"}
                        onClick={() => {
                          setLeft(seconds);
                          tick(Date.now());
                          run(end ? 0 : Date.now() + (seconds || 1500) * 1000);
                        }}
                      >
                        {end ? <Pause /> : <Play />}
                      </button>
                      <button
                        aria-label="Reset timer"
                        onClick={() => {
                          run(0);
                          setLeft(1500);
                        }}
                      >
                        <RotateCcw size={19} />
                      </button>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const field = e.currentTarget.querySelector("input")!;
                        if (field.value.trim()) {
                          setTasks([
                            ...tasks,
                            { name: field.value, done: false },
                          ]);
                          field.value = "";
                        }
                      }}
                    >
                      <input
                        required
                        maxLength={80}
                        placeholder="Add a task"
                        aria-label="New task"
                      />
                      <button aria-label="Add task">
                        <Plus />
                      </button>
                    </form>
                    {tasks.map((task, i) => (
                      <label key={i}>
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() =>
                            setTasks(
                              tasks.map((x, j) =>
                                j === i ? { ...x, done: !x.done } : x,
                              ),
                            )
                          }
                        />
                        {task.name}
                      </label>
                    ))}
                  </>
                )}
                {tab === 2 && (
                  <>
                    <textarea
                      aria-label="Quick note"
                      placeholder="Capture a thought…"
                      value={note}
                      onChange={(e) => write(e.target.value)}
                    />
                    <small>Kept in this tab until refresh</small>
                  </>
                )}
                {tab === 3 && (
                  <>
                    <div className="between">
                      Local time <b>{clock()}</b>
                    </div>
                    <div className="between">
                      <select
                        aria-label="Time zone"
                        value={zone}
                        onChange={(e) => setZone(e.target.value)}
                      >
                        {[
                          "Asia/Tokyo",
                          "America/New_York",
                          "Europe/London",
                          "Africa/Lusaka",
                          "Australia/Sydney",
                        ].map((z) => (
                          <option key={z}>{z}</option>
                        ))}
                      </select>
                      <b>{clock(zone)}</b>
                    </div>
                  </>
                )}
                {tab === 4 && (
                  <>
                    <Stats week={week} />
                    <button className="minor" onClick={() => setWeek(!week)}>
                      Show {week ? 30 : 7} days
                    </button>
                  </>
                )}
                {tab === 5 && (
                  <div className="grid grid-cols-2 gap-2">
                    {[...walls, "Rocket launch"].map((w, i) => (
                      <button
                        key={w}
                        className="minor"
                        aria-pressed={theme === i}
                        onClick={() => change(i)}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                )}
                {tab === 7 && (
                  <div className="grid gap-3">
                    <b>AI usage · Sample day</b>
                    <label>
                      Claude Code · 42k tokens
                      <progress className="w-full" max={100} value={42} />
                    </label>
                    <label>
                      Codex · 28k tokens
                      <progress className="w-full" max={100} value={28} />
                    </label>
                    <small>70% of a 100k daily budget</small>
                  </div>
                )}
                {tab === 6 && (
                  <>
                    <p>See how a reminder appears above your work.</p>
                    <button
                      className="minor"
                      onClick={() => {
                        setOpen(false);
                        notify("Demo reminder · Take a break");
                      }}
                    >
                      Send test notification
                    </button>
                  </>
                )}
              </motion.div>
            </div>
          )}
        </motion.div>
        <AnimatePresence>
          {alert && (
            <motion.div
              className="toast"
              data-error={alert.startsWith("Playback")}
              role="status"
              initial={{ opacity: 0, y: 8, scale: 0.86 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              exit={{ opacity: 0, y: 6, scale: 0.9 }}
            >
              <Bell size={17} />
              {alert}
            </motion.div>
          )}
        </AnimatePresence>
        {watch && (
          <button className="watch-demo" aria-haspopup="dialog" onClick={watch}>
            <span>
              <Play fill="currentColor" size={14} />
            </span>
            Watch Demo
          </button>
        )}
        <div aria-hidden className="taskbar">
          <Windows />
          <Search />
          <Folder fill="#ffcc55" color="#ffcc55" />
          <span className="browser" />
          <Mail fill="#248dfa" />
          <MessageCircle fill="#9146df" />
          <img width="24" height="24" alt="" src={base + "/orb.svg"} />
          <aside>
            <Wifi />
            <Volume2 />
            <BatteryFull />
            {clock()}
          </aside>
        </div>
      </div>
    </motion.div>
  );
}

export const scenes = [
  [
    "Music",
    "Keep the music playing.",
    "Skip a track or pause your active Windows player. Try the original music samples in the live demo.",
  ],
  [
    "Productivity",
    "A quieter way to focus.",
    "Set a timer, add a task and jot down a thought. The countdown stays in the pill.",
  ],
  [
    "AI Assistant",
    "Ask without switching tabs.",
    "Send a question to OpenAI with your own API key. The preview shows a sample exchange.",
  ],
  [
    "Developer Intelligence",
    "Follow a release.",
    "Check GitHub activity, deployment status and local Claude Code or Codex token usage.",
  ],
  [
    "Founder Analytics",
    "See how business is moving.",
    "Check Stripe charges and Plausible traffic. Sample figures below illustrate the layout.",
  ],
  [
    "Personalisation",
    "Find your fit.",
    "Adjust the glass, width and placement. Explore additional shape and colour concepts in the playground.",
  ],
  [
    "System Monitoring",
    "See what’s working.",
    "Inspect CPU, memory, battery and network activity from the Windows app.",
  ],
  [
    "Smart Notifications",
    "A gentle heads-up.",
    "Surface a reminder or a completed focus session inside ORB.",
  ],
  [
    "Clipboard History",
    "Keep the last few copies.",
    "Opt in to hold up to 15 text snippets in memory. The demo never reads your clipboard.",
  ],
  [
    "File Management",
    "Set files aside.",
    "Pin up to 50 paths on the desktop shelf and reveal them in Explorer.",
  ],
];
export const modes = [
  "Founder",
  "Developer",
  "Student",
  "Gaming",
  "Music",
  "Deep Focus",
];
export function Sample({
  index,
  mode,
  alternate = false,
}: {
  index: number;
  mode?: string;
  alternate?: boolean;
}) {
  const Icon = [
    Music2,
    Timer,
    Bot,
    CodeXml,
    ChartNoAxesCombined,
    Palette,
    Activity,
    Bell,
    Clipboard,
    File,
  ][index];
  return (
    <div
      className="sample"
      style={alternate && index === 5 ? { background: "#0008" } : undefined}
    >
      <div className="flex items-center gap-3">
        <Icon size={18} />
        <b>{mode || scenes[index][0]}</b>
        <small className="ml-auto">Simulated</small>
      </div>
      {index === 0 ? (
        <div className="audioRow">
          <Artwork />
          <div className="grow">
            {alternate ? "Still Water" : "Afterglow"}
            <small>ORB Sessions</small>
          </div>
          <Wave />
        </div>
      ) : index === 1 ? (
        <div className="between">
          <Countdown seconds={alternate ? 300 : 1456}>
            {alternate ? "5:00" : "24:16"}
          </Countdown>
          {alternate
            ? "Break"
            : mode === "Student"
              ? "Review notes"
              : "Focus session"}
          <Pause size={20} />
        </div>
      ) : index === 2 ? (
        <div className="answer">
          {alternate ? "How do I wrap up?" : "What’s a good first step?"}
          <p>
            {alternate
              ? "Write down what’s next before you stop."
              : "Pick one task and give it 25 minutes."}
          </p>
        </div>
      ) : index === 3 ? (
        <div className="between">
          <CodeXml />
          {alternate ? "pull/42 · Preview" : "main · Production"}{" "}
          <span key={String(alternate)} className="success ticker">
            {alternate ? "Building" : "Deployed"}
          </span>
        </div>
      ) : index === 4 ? (
        <Stats week={alternate} />
      ) : index === 5 ? (
        <div className="between">
          Glass opacity <progress value={alternate ? 50 : 80} max={100} />
          {alternate ? 50 : 80}%
        </div>
      ) : index === 6 ? (
        <div className="between">
          {alternate ? (
            <>
              Battery 75% <span className="charging" aria-hidden />
              On AC
            </>
          ) : (
            <>
              CPU 18% <progress value={18} max={100} />
              RAM 42%
            </>
          )}
        </div>
      ) : index === 7 ? (
        <div key={String(alternate)} className="between alert-row">
          <Bell />
          {alternate ? "Focus complete" : "Stand-up in 5 minutes"}{" "}
          <small>Now</small>
        </div>
      ) : index === 8 ? (
        <div className="between">
          Copied text{" "}
          <span>{alternate ? "Meeting agenda" : "Launch checklist"}</span>
        </div>
      ) : (
        <div className="between">
          <Folder />
          {alternate ? "Notes.txt" : "Brief.pdf"}{" "}
          <span>{alternate ? "8 KB" : "2.4 MB"}</span>
        </div>
      )}
    </div>
  );
}
