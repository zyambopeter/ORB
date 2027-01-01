import { Full, useLab } from "./simulator";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  Music2,
  CalendarDays,
  Calculator,
  NotebookPen,
  CloudSun,
  Sparkles,
  ChartNoAxesCombined,
  Clipboard,
  Timer,
  FolderOpen,
  Activity,
  Settings,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Check,
  FileText,
} from "lucide-react";
import { Wallpaper, Stats, Wave, Artwork, base } from "./island";

const apps = [
  [
    "Music",
    Music2,
    "Play an ORB Sessions track, skip ahead or jump to a favorite moment.",
    "#ff5574",
  ],
  [
    "Calendar",
    CalendarDays,
    "Move through a sample week to check upcoming meetings and focus blocks.",
    "#ff715c",
  ],
  [
    "Calculator",
    Calculator,
    "Run a quick calculation without leaving your workspace.",
    "#ffac3f",
  ],
  [
    "Notes",
    NotebookPen,
    "Capture a thought and keep it here while you explore the other apps.",
    "#ffce38",
  ],
  [
    "Weather",
    CloudSun,
    "Check a sample forecast and switch between Celsius and Fahrenheit.",
    "#45adff",
  ],
  [
    "AI",
    Sparkles,
    "Try a sample prompt to see how an answer fits inside the island.",
    "#9476ff",
  ],
  [
    "Revenue",
    ChartNoAxesCombined,
    "Compare sample sales over the last seven and thirty days.",
    "#35c893",
  ],
  [
    "Clipboard",
    Clipboard,
    "Select a sample snippet and paste it into the Notes preview.",
    "#5c91f4",
  ],
  [
    "Timer",
    Timer,
    "Start a five-minute countdown, pause it or reset for another round.",
    "#ff8342",
  ],
  [
    "Files",
    FolderOpen,
    "Browse a sample file shelf and open a document preview.",
    "#51baf7",
  ],
  [
    "System Monitoring",
    Activity,
    "Switch between sample processor, memory and battery readings.",
    "#40ccac",
  ],
  [
    "Settings",
    Settings,
    "Change the wallpaper behind this dashboard. Your choice stays as you switch apps.",
    "#9298a5",
  ],
] as const;
const clock = (t: number) =>
  Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
function Player() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [track, setTrack] = useState(0);
  const [playing, play] = useState(false);
  const [position, seek] = useState(0);
  const [length, duration] = useState(24);
  const [error, fail] = useState(false);
  useEffect(() => {
    const el = new Audio();
    audio.current = el;
    el.preload = "none";
    el.src = base + "/" + track + ".mp3";
    el.onloadedmetadata = () => duration(el.duration);
    el.ontimeupdate = () => seek(el.currentTime);
    el.onended = () => setTrack((track + 1) % 3);
    return () => {
      el.ontimeupdate = el.onended = el.onloadedmetadata = null;
      el.pause();
      el.removeAttribute("src");
      el.load();
    };
  }, [track]);
  useEffect(() => {
    const el = audio.current!;
    if (playing)
      el.play().catch((e) => {
        if (e.name !== "AbortError") {
          play(false);
          fail(true);
        }
      });
    else el.pause();
  }, [playing, track]);
  function skip(n: number) {
    seek(0);
    fail(false);
    setTrack((track + n + 3) % 3);
    play(true);
  }
  return (
    <>
      <div className="track-title">
        <Artwork />
        <div>
          <strong>{["Afterglow", "Still Water", "First Light"][track]}</strong>
          <small>{error ? "Playback unavailable" : "ORB Sessions"}</small>
        </div>
        <Wave active={playing} />
      </div>
      <div className="app-seek">
        {clock(position)}
        <input
          aria-label="Track position"
          type="range"
          min={0}
          step=".1"
          max={length}
          value={position}
          onChange={(e) =>
            (audio.current!.currentTime = Number(e.target.value))
          }
        />
        {clock(length)}
      </div>
      <div className="app-actions">
        <button aria-label="Previous song" onClick={() => skip(-1)}>
          <SkipBack />
        </button>
        <button
          className="app-primary"
          aria-label={playing ? "Pause song" : "Play song"}
          onClick={() => {
            fail(false);
            play(!playing);
          }}
        >
          {playing ? (
            <Pause fill="currentColor" />
          ) : (
            <Play fill="currentColor" />
          )}
        </button>
        <button aria-label="Next song" onClick={() => skip(1)}>
          <SkipForward />
        </button>
      </div>
    </>
  );
}
export function Pad() {
  const [display, set] = useState("0");
  const [pending, store] = useState<{ a: number; op: string }>();
  const [fresh, reset] = useState(true);
  function key(k: string) {
    if (k === "C") {
      store(undefined);
      set("0");
      reset(true);
      return;
    }
    if ("0123456789.".includes(k)) {
      const value = fresh ? "0" : display;
      if ((k === "." && value.includes(".")) || value.length >= 10) return;
      set(value === "0" && k !== "." ? k : value + k);
      reset(false);
      return;
    }
    if (display === "Error") return;
    let n = Number(display);
    if (pending && !fresh) {
      const { a, op } = pending;
      n = op === "+" ? a + n : op === "−" ? a - n : op === "×" ? a * n : a / n;
      set(Number.isFinite(n) ? String(Number(n.toPrecision(10))) : "Error");
    }
    store(k === "=" || !Number.isFinite(n) ? undefined : { a: n, op: k });
    reset(true);
  }
  return (
    <div className="app-pad">
      <output>
        {pending?.op} {display}
      </output>
      {"789÷456×123−C0.+"
        .split("")
        .concat("=")
        .map((k) => (
          <button key={k} onClick={() => key(k)}>
            {k}
          </button>
        ))}
    </div>
  );
}
export const snippets = [
  "Review the launch notes",
  "Team sync at 10:30",
  "https://orb-zf9t.vercel.app",
];
const docs = [
  [
    "Launch.md",
    "Check the installer, test the preview and publish the release.",
  ],
  [
    "Ideas.txt",
    "Keyboard shortcuts, calendar reminders and a quieter focus mode.",
  ],
  ["Agenda.md", "Review feedback and plan next week’s updates."],
];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function Preview({
  index,
  wall,
  setWall,
  note,
  write,
  seconds,
  running,
  toggle,
  restart,
}: {
  index: number;
  wall: number;
  setWall: (v: number) => void;
  note: string;
  write: (v: string) => void;
  seconds: number;
  running: boolean;
  toggle: () => void;
  restart: () => void;
}) {
  const [option, pick] = useState(0);
  const [copied, copy] = useState(false);
  function choices(labels: string[]) {
    return (
      <div className="app-options">
        {labels.map((label, i) => (
          <button
            key={label}
            aria-pressed={option === i}
            onClick={() => {
              pick(i);
              copy(false);
            }}
          >
            {label}
          </button>
        ))}
      </div>
    );
  }
  switch (index) {
    case 0:
      return <Player />;
    case 1:
      return (
        <>
          {choices(days)}
          <strong>
            {
              [
                "Team sync",
                "Design review",
                "Focus block",
                "Project update",
                "Weekly recap",
                "Morning run",
                "No events",
              ][option]
            }
          </strong>
          <small>
            {
              [
                "09:00 – 09:30",
                "13:00 – 14:00",
                "10:00 – 12:00",
                "11:30 – 12:00",
                "15:00 – 16:00",
                "07:00 – 08:00",
                "Enjoy your day",
              ][option]
            }
          </small>
        </>
      );
    case 2:
      return <Pad />;
    case 3:
      return (
        <>
          <textarea
            aria-label="App preview note"
            maxLength={500}
            value={note}
            onChange={(e) => write(e.target.value)}
            placeholder="Write a note…"
          />
          <small>{note.length} / 500 · Shared with Daily Utilities</small>
        </>
      );
    case 4:
      return (
        <>
          <CloudSun size={38} color="#ffd479" />
          <strong>Lusaka · {option ? "77°F" : "25°C"}</strong>
          <small>
            Partly cloudy · High {option ? "82°" : "28°"} · Low{" "}
            {option ? "61°" : "16°"}
          </small>
          {choices(["°C", "°F"])}
        </>
      );
    case 5:
      return (
        <>
          {choices(["Plan my day", "Suggest a break"])}
          <div className="app-answer">
            {option
              ? "Step away from the screen, stretch and refill your water."
              : "Start with the team sync at 9. Save the next hour for your launch notes."}
          </div>
        </>
      );
    case 6:
      return (
        <>
          <Stats week={!!option} />
          {choices(["30 days", "7 days"])}
        </>
      );
    case 7:
      return (
        <>
          {choices(["Text", "Reminder", "Link"])}
          <div className="app-answer">{snippets[option]}</div>
          <button
            disabled={
              copied ||
              note.length + snippets[option].length + Number(!!note) > 500
            }
            onClick={() => {
              write([note, snippets[option]].filter(Boolean).join("\n"));
              copy(true);
            }}
          >
            {copied
              ? "Added to Notes"
              : note.length + snippets[option].length + Number(!!note) > 500
                ? "Notes full"
                : "Add to Notes"}
          </button>
        </>
      );
    case 8:
      return (
        <>
          <strong className="app-time">{clock(seconds)}</strong>
          <div className="app-actions">
            <button onClick={toggle}>
              {running ? "Pause" : seconds ? "Start" : "Restart"}
            </button>
            <button aria-label="Reset countdown" onClick={restart}>
              <RotateCcw size={18} />
            </button>
          </div>
        </>
      );
    case 9:
      return (
        <>
          {choices(docs.map((d) => d[0]))}
          <div className="app-answer">
            <FileText size={18} />
            {docs[option][1]}
          </div>
        </>
      );
    case 10:
      return (
        <>
          <strong>{["18%", "6.7 GB / 16 GB", "75%"][option]}</strong>
          <progress
            aria-label="Sample reading"
            max={100}
            value={[18, 42, 75][option]}
          />
          {choices(["CPU", "Memory", "Battery"])}
        </>
      );
    default:
      return (
        <>
          <small>Desktop wallpaper</small>
          <div className="app-options">
            {["Alpine", "Silver", "Midnight"].map((label, i) => (
              <button
                key={i}
                aria-pressed={wall === i}
                onClick={() => setWall(i)}
              >
                {wall === i && <Check size={14} />}
                {label}
              </button>
            ))}
          </div>
        </>
      );
  }
}

export function AppExplorer() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotion();
  const [auto, setAuto] = useState<boolean | null>(null);
  const [index, select] = useState(0);
  const [all, show] = useState(false);
  const { wall, setWall, data, save } = useLab();
  const note = data.note,
    write = (note: string) => save({ ...data, note });
  const [query, search] = useState(""),
    [version, reset] = useState(0);
  const swipe = useRef([0, 0]);
  const dock = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = dock.current;
    if (!row) return;
    const el = row.children[index] as HTMLElement;
    row.scrollTo({
      left: el.offsetLeft - row.clientWidth / 2 + el.offsetWidth / 2,
      behavior: reduced ? "instant" : "smooth",
    });
  }, [index, reduced]);
  const [seconds, setSeconds] = useState(300);
  const [end, run] = useState(0);
  const [hidden, hide] = useState(false);
  const [ready, setReady] = useState(false);
  const cycling = auto ?? (ready && !reduced);
  useEffect(() => {
    setReady(true);
    const sync = () => hide(document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  useEffect(() => {
    if (!visible || hidden || !cycling) return;
    const id = setInterval(() => select((i) => (i + 1) % apps.length), 5000);
    return () => clearInterval(id);
  }, [visible, hidden, cycling]);
  useEffect(() => {
    if (!end) return;
    const tick = () => {
      const n = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(n);
      if (!n) run(0);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [end]);
  function choose(i: number) {
    select((i + apps.length) % apps.length);
    setAuto(false);
    show(false);
    search("");
  }
  const [name, Icon, description, color] = apps[index];
  const pause = () => setAuto(false);
  return (
    <section
      className="section app-explorer"
      id="apps"
      aria-labelledby="apps-title"
    >
      <h2 id="apps-title">
        Every tool.
        <br />
        One place.
      </h2>
      <div
        data-preview=""
        className="app-view"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.target as HTMLElement).closest("input,textarea,select"))
            return;
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            choose(index + (e.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onMouseEnter={pause}
        onFocusCapture={(e) => {
          if (!(e.target as HTMLElement).closest("[data-play]")) pause();
        }}
        onTouchStart={(e) => {
          if (!(e.target as HTMLElement).closest("[data-play]")) pause();
          swipe.current = [e.touches[0].clientX, e.touches[0].clientY];
        }}
        onTouchEnd={(e) => {
          if (
            (e.target as HTMLElement).closest("input,textarea,select,.app-dock")
          )
            return;
          const dx = e.changedTouches[0].clientX - swipe.current[0],
            dy = e.changedTouches[0].clientY - swipe.current[1];
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6)
            choose(index + (dx < 0 ? 1 : -1));
        }}
      >
        <div ref={ref} className="app-desktop">
          <Wallpaper wall={wall} />
          <div
            className="app-dashboard"
            style={{
              outlineColor: all
                ? undefined
                : "color-mix(in srgb," + color + " 32%, #303034)",
            }}
            onPointerDownCapture={pause}
            onFocusCapture={pause}
          >
            {all ? (
              <>
                <input
                  autoFocus
                  type="search"
                  value={query}
                  aria-label="Search all apps"
                  placeholder="Search all apps"
                  onChange={(e) => search(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const i = apps.findIndex(([name]) =>
                        name.toLowerCase().includes(query.toLowerCase()),
                      );
                      if (i >= 0) choose(i);
                    }
                  }}
                />
                <div className="app-grid">
                  {apps.map(
                    ([label, Glyph, , tone], i) =>
                      label.toLowerCase().includes(query.toLowerCase()) && (
                        <button key={label} onClick={() => choose(i)}>
                          <Glyph color={tone} />
                          {label}
                        </button>
                      ),
                  )}
                  {!apps.some(([name]) =>
                    name.toLowerCase().includes(query.toLowerCase()),
                  ) && <small>No results</small>}
                </div>
              </>
            ) : (
              <>
                <div className="app-top">
                  <Icon color={color} size={19} />
                  {name}
                  <small>
                    {[1, 4, 5, 6, 7, 9, 10].includes(index)
                      ? "Sample data"
                      : "Interactive preview"}
                  </small>
                </div>
                <motion.div
                  className="app-body"
                  key={index + "-" + version}
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.23 }}
                >
                  <Preview
                    {...{ index, wall, setWall, note, write, seconds }}
                    running={!!end}
                    restart={() => {
                      run(0);
                      setSeconds(300);
                    }}
                    toggle={() =>
                      run(end ? 0 : Date.now() + (seconds || 300) * 1000)
                    }
                  />
                </motion.div>
              </>
            )}
          </div>
          <div
            ref={dock}
            className="app-dock"
            role="group"
            aria-label="Application dock"
          >
            {apps.map(([label, Glyph, , tone], i) => (
              <button
                key={label}
                aria-label={"Open " + label}
                aria-pressed={!all && i === index}
                onClick={() => choose(i)}
              >
                <span style={{ backgroundColor: tone }}>
                  <Glyph size={21} />
                </span>
                <em>{label}</em>
              </button>
            ))}
          </div>
        </div>
        <div className="orb-app-indicator" aria-hidden="true">
          {cycling && visible && !hidden && <i key={index} />}
        </div>
        <div className="app-tools">
          <button
            aria-expanded={all}
            onClick={() => {
              search("");
              show(!all);
              pause();
            }}
          >
            <LayoutGrid />
            All Apps
          </button>
          <button
            aria-label="Previous"
            title="Previous"
            onClick={() => choose(index - 1)}
          >
            <ChevronLeft />
          </button>
          <button
            data-play=""
            onClick={() => {
              show(false);
              setAuto(!cycling);
            }}
          >
            {cycling ? <Pause /> : <Play />}
            {cycling ? "Pause" : "Resume"} App Tour
          </button>
          <button
            aria-label="Next"
            title="Next"
            onClick={() => choose(index + 1)}
          >
            <ChevronRight />
          </button>
          <Full label="apps" />
          <button
            title="Reset tour, timer and wallpaper. Saved notes stay in this browser."
            aria-label="Reset demo"
            onClick={() => {
              choose(0);
              setWall(0);
              run(0);
              setSeconds(300);
              reset((v) => v + 1);
            }}
          >
            <RotateCcw />
          </button>
        </div>
        <div className="app-caption" aria-live={cycling ? "off" : "polite"}>
          <div key={all ? "all" : name}>
            <h3>{all ? "All Apps" : name}</h3>
            <p>
              {all ? "Choose an app to try it in the island." : description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
