import { useState, useEffect, lazy, Suspense } from "react";
import { useReducedMotion } from "framer-motion";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Terminal,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { Wave, Artwork, walls } from "./island";
import { Revenue } from "./instruments";
import {
  useLab,
  modes,
  songs,
  activities,
  categories,
  initial,
} from "./simulator";
import { snippets } from "./apps";
const Utilities = lazy(() => import("./utilities"));
type Route = { choose: (i: number) => void };
export function Choices({
  labels,
  index,
  pick,
}: {
  labels: readonly string[];
  index: number;
  pick: (n: number) => void;
}) {
  return (
    <div className="orb-line">
      {labels.map((x, i) => (
        <button key={x} aria-pressed={i === index} onClick={() => pick(i)}>
          {x}
        </button>
      ))}
    </div>
  );
}
function Range({
  label,
  value,
  set,
  min = 0,
  max = 100,
}: {
  label: string;
  value: number;
  set: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <label>
      {label}{" "}
      <input
        type="range"
        aria-label={label}
        value={value}
        min={min}
        max={max}
        onChange={(e) => set(+e.target.value)}
      />
      <output>{value}</output>
    </label>
  );
}
function Meter({ name, n }: { name: string; n: number }) {
  return (
    <div className="orb-meter">
      {name}
      <span>
        <i style={{ width: n + "%" }} />
      </span>
      {n}%
    </div>
  );
}
function Chart({ values, unit = "" }: { values: number[]; unit?: string }) {
  const [i, inspect] = useState(-1);
  const n = i >= 0 && i < values.length ? i : values.length - 1;
  const max = Math.max(...values);
  const points = values.map((v, j) => [
    (j * 300) / (values.length - 1),
    66 - (60 * v) / max,
  ]);
  return (
    <div className="orb-chart">
      <svg viewBox="0 0 300 72" preserveAspectRatio="none" aria-hidden="true">
        {[16, 40, 64].map((y) => (
          <path key={y} stroke="#ffffff18" d={"M0 " + y + "h300"} />
        ))}
        <polyline
          key={values.join()}
          points={points.join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          pathLength="1"
        />
        <circle cx={points[n][0]} cy={points[n][1]} r="3" fill="currentColor" />
      </svg>
      <input
        aria-label="Inspect chart day"
        type="range"
        min="0"
        max={values.length - 1}
        value={n}
        onChange={(e) => inspect(+e.target.value)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          inspect(
            Math.round(((e.clientX - r.left) / r.width) * (values.length - 1)),
          );
        }}
        onPointerLeave={() => inspect(-1)}
      />
      <small>
        {n === values.length - 1 ? "Today" : values.length - 1 - n + "d ago"} ·{" "}
        {unit}
        {values[n]}
      </small>
    </div>
  );
}
function Developer() {
  const [day, compare] = useState(0);
  const [counts, update] = useState([0, 0, 0]),
    [log, print] = useState("Watching main · ready"),
    [tab, pick] = useState(0);
  const { send } = useLab();
  return (
    <>
      <div className="orb-line">
        <Choices
          labels={["Claude Code", "Codex", "Screen time"]}
          index={tab}
          pick={pick}
        />
        <small>Demo · {4 + counts[0]} sessions</small>
      </div>
      {tab === 2 ? (
        <>
          <Choices labels={["Today", "Yesterday"]} index={day} pick={compare} />
          <Meter
            name={day ? "VS Code · 1h 15" : "VS Code · 2h 10"}
            n={day ? 31 : 54}
          />
          <Meter
            name={day ? "Browser · 1h 50" : "Browser · 48m"}
            n={day ? 46 : 20}
          />
        </>
      ) : (
        <Meter
          name={tab ? "Codex usage" : "Claude usage"}
          n={Math.min(100, (tab ? 28 : 42) + counts[0] * 4)}
        />
      )}
      <div className="orb-line">
        <div>
          <small>Coding · minutes</small>
          <strong>{124 + counts[0] * 8}</strong>
          <small>GitHub · {6 + counts[1]} commits</small>
        </div>
        <Chart values={[30, 88, 54, 72, 50, 102, 124 + counts[0] * 8]} />
      </div>
      <code key={log}>
        <Terminal size={15} />
        <span>{log}</span>
      </code>
      <div className="orb-line">
        {["Complete AI task", "GitHub commit", "Deploy"].map((x, i) => (
          <button
            key={x}
            onClick={() => {
              update(counts.map((n, j) => n + Number(i === j)));
              const msg = [
                activities[2],
                "GitHub · pushed to main",
                activities[1],
              ][i];
              print(msg + " #" + (1 + counts[i]));
              send(msg);
            }}
          >
            {x}
          </button>
        ))}
      </div>
    </>
  );
}
function Desktop({ choose }: Route) {
  const m = useLab();
  const [tab, pick] = useState(0),
    [q, search] = useState(""),
    [widget, show] = useState(true),
    [alerts, dismiss] = useState(0);
  const results = categories
    .map(([x], i) => ({ x, i }))
    .filter(({ x }) => x.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Choices
        labels={["Launcher", "Wallpaper", "Themes", "Notifications"]}
        index={tab}
        pick={pick}
      />
      {tab === 0 ? (
        <>
          <input
            type="search"
            placeholder="Search applications"
            aria-label="Search applications"
            value={q}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) =>
              e.key === "Enter" && results.length && choose(results[0].i)
            }
          />
          <div className="orb-grid">
            {results.map(({ x, i }) => (
              <button key={x} onClick={() => choose(i)}>
                {x}
              </button>
            ))}
            {!results.length && "No matches"}
          </div>
        </>
      ) : tab === 1 ? (
        <Choices
          labels={[...walls, "Rocket launch"]}
          index={m.wall}
          pick={m.setWall}
        />
      ) : tab === 2 ? (
        <>
          <Choices
            labels={["Jade", "Amber", "Sky"]}
            index={["#94e8cf", "#ffc380", "#9fd0ff"].indexOf(m.style.accent)}
            pick={(i) =>
              m.patch({ accent: ["#94e8cf", "#ffc380", "#9fd0ff"][i] })
            }
          />
          <button onClick={() => show(!widget)}>
            {widget ? "Hide" : "Show"} weather widget
          </button>
          {widget && <strong>Lusaka · 25°C</strong>}
        </>
      ) : (
        <>
          <b>
            {
              [
                "Stand-up in 5 minutes",
                "Deployment ready",
                "Time for a break",
                "All caught up",
              ][alerts]
            }
          </b>
          <button onClick={() => dismiss((alerts + 1) % 4)}>
            {alerts === 3 ? "Replay alerts" : "Dismiss"}
          </button>
        </>
      )}
    </>
  );
}
function Music({ compact = false }: { compact?: boolean }) {
  const m = useLab();
  const [pos, seek] = useState(0),
    [duration, length] = useState(0),
    [connected, connect] = useState(false),
    [quiet, mute] = useState(false);
  useEffect(() => {
    const el = m.audio.current!;
    const sync = () => {
      seek(el.currentTime);
      length(el.duration || 0);
    };
    sync();
    el.addEventListener("timeupdate", sync);
    el.addEventListener("loadedmetadata", sync);
    return () => {
      el.removeEventListener("timeupdate", sync);
      el.removeEventListener("loadedmetadata", sync);
      el.muted = false;
    };
  }, [m.audio]);
  const lyrics = [
    [
      "After the last light",
      "We follow the glow",
      "Over the skyline",
      "Into the blue",
    ],
    [
      "Water like a mirror",
      "Clouds beneath my feet",
      "Ripples on the surface",
      "Then the quiet returns",
    ],
    [
      "Daylight on the ridge",
      "The morning opens wide",
      "A silver line of light",
      "A new horizon",
    ],
  ][m.track];
  return (
    <>
      <div className="orb-line">
        <Artwork />
        <div>
          <b>{songs[m.track]}</b>
          <small>ORB Sessions · Original audio</small>
        </div>
        <Wave active={m.playing} />
      </div>
      <div className="orb-line">
        <button
          aria-label="Back one track"
          onClick={() => m.start((m.track + 2) % 3)}
        >
          <SkipBack size={15} />
        </button>
        <button
          aria-label={m.playing ? "Pause session track" : "Play session track"}
          onClick={m.toggle}
        >
          {m.playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button
          aria-label="Skip track"
          onClick={() => m.start((m.track + 1) % 3)}
        >
          <SkipForward size={15} />
        </button>
        <input
          type="range"
          aria-label="Seek audio"
          min={0}
          value={pos}
          step=".1"
          max={duration || 1}
          onChange={(e) => {
            if (duration) m.audio.current!.currentTime = +e.target.value;
          }}
        />
        <small>{Math.floor(pos)}s</small>
      </div>
      <Range label="Volume" value={m.volume} set={m.mix} />
      {!compact && (
        <>
          <small>
            Sample lyrics ·{" "}
            {lyrics[Math.min(3, Math.floor((pos / (duration || 1)) * 4))]}
          </small>
          <div className="orb-line">
            <button
              onClick={() => m.send("Recognition preview · " + songs[m.track])}
            >
              Identify track
            </button>
            <button
              aria-pressed={connected}
              onClick={() => {
                connect(!connected);
                m.send(connected ? "Disconnected" : activities[5]);
              }}
            >
              Bluetooth {connected ? "on" : "off"}
            </button>
            <button
              aria-pressed={quiet}
              onClick={() => {
                m.audio.current!.muted = !quiet;
                mute(!quiet);
              }}
            >
              Mute
            </button>
          </div>
        </>
      )}
    </>
  );
}
function Timer() {
  const m = useLab();
  return (
    <div className="orb-line">
      <strong>
        {Math.floor(m.seconds / 60)}:{String(m.seconds % 60).padStart(2, "0")}
      </strong>
      <button
        onClick={() =>
          m.run(m.end ? 0 : Date.now() + 1000 * (m.seconds || 1500))
        }
      >
        {m.end ? "Pause sprint" : "Start sprint"}
      </button>
      <button
        onClick={() => {
          m.run(0);
          m.tick(1500);
        }}
      >
        Reset sprint
      </button>
    </div>
  );
}
function Productivity() {
  const m = useLab();
  const [tab, pick] = useState(0),
    [query, search] = useState(""),
    [source, set] = useState(0),
    [mix, adjust] = useState([75, 45]);
  function add(list: FileList | null) {
    if (list) m.shelf([...m.files, ...Array.from(list)].slice(0, 10));
  }
  async function convert(file: File) {
    if (file.size > 5e6) {
      m.send("Choose a file under 5 MB");
      return;
    }
    try {
      const blob = new Blob(
        [JSON.stringify({ name: file.name, text: await file.text() }, null, 2)],
        { type: "application/json" },
      );
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = file.name + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      m.send("JSON export ready");
    } catch {
      m.send("Could not read file");
    }
  }
  return (
    <>
      <Choices
        labels={["Pomodoro", "Media", "Clipboard", "File shelf", "Mixer"]}
        index={tab}
        pick={pick}
      />
      {tab === 0 ? (
        <>
          <small>
            25 minute focus sprint · Continues while the page stays open
          </small>
          <Timer />
        </>
      ) : tab === 1 ? (
        <>
          <Choices labels={["Spotify", "YouTube"]} index={source} pick={set} />
          <small>
            {source ? "YouTube" : "Spotify"} control simulation · Local playback
          </small>
          <Music compact />
        </>
      ) : tab === 2 ? (
        <>
          <input
            aria-label="Search clipboard"
            placeholder="Search sample clipboard"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {snippets
            .filter((x) => x.toLowerCase().includes(query.toLowerCase()))
            .map((x) => (
              <button
                key={x}
                onClick={() => {
                  m.save({ ...m.data, note: m.data.note + "\n" + x });
                  m.send("Added to Notes");
                }}
              >
                {x} → Notes
              </button>
            ))}
        </>
      ) : tab === 3 ? (
        <>
          <label
            className="orb-drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              add(e.dataTransfer.files);
            }}
          >
            Drop local files · Convert text to JSON
            <input
              type="file"
              multiple
              onChange={(e) => {
                add(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
          {m.files.map((file, i) => (
            <div key={i} className="orb-line">
              <b>{file.name}</b>
              {(file.type.startsWith("text/") ||
                /\.(txt|md|csv)$/i.test(file.name)) && (
                <button onClick={() => convert(file)}>Export JSON</button>
              )}
              <button
                onClick={() => m.shelf(m.files.filter((_, j) => i !== j))}
              >
                Remove
              </button>
            </div>
          ))}
        </>
      ) : (
        <>
          <Range label="Music" value={m.volume} set={m.mix} />
          {["System preview", "Calls preview"].map((x, i) => (
            <Range
              key={x}
              label={x}
              value={mix[i]}
              set={(v) => adjust(mix.map((n, j) => (i === j ? v : n)))}
            />
          ))}
        </>
      )}
    </>
  );
}
const prompts = [
  ["Voice dictation", "Meet the design team at ten."],
  ["Rewrite", "Please review the launch brief by Friday."],
  ["Downloads", "Launch brief.pdf · Simulating a local download."],
  [
    "Summarise",
    "Two items remain today. Review the brief and share the build.",
  ],
  ["Translate", "Good morning → Bonjour"],
  ["Focus command", "Starting a 25 minute focus sprint."],
];
function Assistant() {
  const m = useLab(),
    reduced = useReducedMotion();
  const [text, edit] = useState(""),
    [n, type] = useState(0);
  const last = m.history.at(-1);
  const [progress, advance] = useState(0),
    [downloading, download] = useState(false);
  useEffect(() => {
    if (!downloading) return;
    if (progress >= 100) {
      download(false);
      m.send(activities[6]);
      return;
    }
    const timer = setTimeout(() => advance(progress + 10), 400);
    return () => clearTimeout(timer);
  }, [downloading, progress, m.send]);
  useEffect(() => {
    if (!last || reduced) return;
    const id = setInterval(
      () =>
        type((i) => {
          if (i >= last[1].length) clearInterval(id);
          return i + 1;
        }),
      32,
    );
    return () => clearInterval(id);
  }, [last, reduced]);
  function ask(q: string, i: number) {
    if (!q.trim()) return;
    if (i === 5) {
      m.tick(1500);
      m.run(Date.now() + 1500000);
    }
    if (i === 2) {
      advance(0);
      download(true);
    }
    type(0);
    m.chat(
      [
        ...m.history,
        [
          q,
          prompts[i]?.[1] ||
            "Try a preset above for a scripted example. Your message stays in this tab.",
        ],
      ].slice(-15),
    );
    edit("");
  }
  return (
    <>
      <small>Example responses · No AI provider or microphone connected</small>
      <div className="orb-line">
        {prompts.map(([q], i) => (
          <button key={q} onClick={() => ask(q, i)}>
            {q}
          </button>
        ))}
      </div>
      <form
        className="orb-line"
        onSubmit={(e) => {
          e.preventDefault();
          ask(
            text,
            prompts.findIndex(([q]) =>
              text.toLowerCase().includes(q.split(" ")[0].toLowerCase()),
            ),
          );
        }}
      >
        <input
          aria-label="Ask ORB"
          placeholder="Try “translate”"
          value={text}
          onChange={(e) => edit(e.target.value)}
          maxLength={300}
        />
        <button>Send</button>
      </form>
      {(downloading || progress > 0) && (
        <div className="orb-line">
          <Meter name="Launch brief" n={progress} />
          {progress < 100 && (
            <button onClick={() => download(!downloading)}>
              {downloading ? "Pause transfer" : "Resume transfer"}
            </button>
          )}
        </div>
      )}
      {m.history
        .slice()
        .reverse()
        .map(([q, a], i) => (
          <div key={i}>
            <small>{q}</small>
            {i || reduced ? a : a.slice(0, n)}
          </div>
        ))}
    </>
  );
}
function Extensions() {
  const m = useLab();
  const [pending, request] = useState(""),
    [active, toggle] = useState([false, false]);
  const installed = m.data.plugins;
  return (
    <>
      <small>Sandbox · Permissions are simulated</small>
      {["Calendar", "Meeting lights", "Shortcut palette"].map((x, i) => {
        const has = installed.includes(x);
        return (
          <div key={x}>
            <div className="orb-line">
              <b>{x}</b>
              <button
                onClick={() => {
                  if (has)
                    m.save({
                      ...m.data,
                      plugins: installed.filter((v) => v !== x),
                    });
                  else request(x);
                }}
              >
                {has ? "Uninstall" : "Install"}
              </button>
            </div>
            {pending === x && (
              <div className="orb-line">
                <ShieldCheck size={16} />
                {
                  [
                    "Read sample events",
                    "Read demo device status",
                    "Use in-page shortcuts",
                  ][i]
                }
                <button
                  onClick={() => {
                    m.save({ ...m.data, plugins: [...installed, x] });
                    request("");
                  }}
                >
                  Allow
                </button>
                <button onClick={() => request("")}>Deny</button>
              </div>
            )}
            {has && (
              <small>
                {
                  [
                    "10:30 · Design sync",
                    "Device indicators enabled",
                    "← → Switch category with tabs focused",
                  ][i]
                }
              </small>
            )}
          </div>
        );
      })}
      <div className="orb-line">
        {["Camera", "Mic"].map((x, i) => (
          <button
            key={x}
            aria-pressed={active[i]}
            onClick={() => toggle(active.map((a, j) => (j === i ? !a : a)))}
          >
            {active[i] ? "●" : "○"} {x}
          </button>
        ))}
      </div>
      <Range label="Brightness" min={30} value={m.brightness} set={m.light} />
      <Range label="Volume" value={m.volume} set={m.mix} />
    </>
  );
}
function Performance() {
  const [n, pick] = useState(0),
    [optimized, toggle] = useState(true);
  return (
    <>
      <small>UNDER THE HOOD</small>
      <strong>
        Small on screen.
        <br />
        Powerful underneath.
      </strong>
      <Choices
        labels={["Background", "Startup", "Offline", "Memory"]}
        index={n}
        pick={pick}
      />
      <div className="orb-flow" key={n + String(optimized)}>
        <span>React</span>
        <i />
        <b>Rust · Tauri</b>
        <i />
        <span>
          {
            (optimized
              ? ["Events", "Active view", "Local data", "Bounded cache"]
              : ["Polling", "All views", "Remote data", "All assets"])[n]
          }
        </span>
      </div>
      <div className="orb-line">
        <button aria-pressed={!optimized} onClick={() => toggle(false)}>
          Baseline model
        </button>
        <button aria-pressed={optimized} onClick={() => toggle(true)}>
          Engineering target
        </button>
      </div>
      <small>
        {
          (optimized
            ? [
                "Wake background tasks on events to reduce idle work.",
                "Show the shell first and defer inactive widgets.",
                "Keep local notes usable without a network connection.",
                "Release inactive views and bound retained data for 4 GB devices.",
              ]
            : [
                "Polling wakes tasks even when nothing changes.",
                "Loading every panel delays the first usable view.",
                "Server-only storage requires an active connection.",
                "Retaining every view keeps unused resources in memory.",
              ])[n]
        }{" "}
        Conceptual comparison · No measured benchmarks.
      </small>
    </>
  );
}

function System() {
  const m = useLab();
  const [load, set] = useState(false),
    [display, move] = useState(1),
    [event, notify] = useState("On battery"),
    [full, detect] = useState(false);
  useEffect(() => {
    const sync = () => detect(!!document.fullscreenElement);
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  return (
    <>
      <small>
        Sample telemetry · Pinned above windows ·{" "}
        {full ? "Fullscreen detected" : "Windowed"}
      </small>
      <div className="orb-line">
        {["CPU", "GPU", "RAM", "Network"].map((x, i) => {
          const value = (load ? [68, 85, 71, 92] : [14, 9, 38, 24])[i];
          return (
            <div className="orb-ring" key={x}>
              <svg viewBox="0 0 40 40">
                <circle
                  cx="20"
                  cy="20"
                  r="17"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 - value}
                />
              </svg>
              {value}
              {i === 3 ? " Mb/s" : "%"}
              <small>{x}</small>
            </div>
          );
        })}
      </div>
      <div className="orb-line">
        <button onClick={() => set(!load)}>
          {load ? "Idle workload" : "Run workload"}
        </button>
        <button
          onClick={() => {
            move(3 - display);
            m.setWall(display === 1 ? 2 : 0);
          }}
        >
          Display {display} → {3 - display}
        </button>
      </div>
      <small>{event} · Automatic alerts</small>
      <div className="orb-line">
        {[3, 4, 9].map((i) => (
          <button
            key={i}
            onClick={() => {
              notify(activities[i]);
              m.send(activities[i]);
            }}
          >
            {activities[i]}
          </button>
        ))}
      </div>
    </>
  );
}
function Studio() {
  const { style: s, patch, change } = useLab();
  return (
    <>
      {(
        [
          ["Width", "width", 300, 820],
          ["Height", "height", 240, 416],
          ["Corner radius", "radius", 8, 76],
          ["Animation speed", "speed", 40, 200],
          ["Opacity", "opacity", 50, 100],
        ] as const
      ).map(([label, key, min, max]) => (
        <Range
          key={key}
          label={label}
          min={min}
          max={max}
          value={s[key]}
          set={(x) => patch({ [key]: x })}
        />
      ))}
      <Choices
        labels={["Left", "Centre", "Right"]}
        index={s.position / 50}
        pick={(n) => patch({ position: n * 50 })}
      />
      <Choices
        labels={["Rounded", "Square", "Capsule"]}
        index={["Rounded", "Square", "Capsule"].indexOf(s.shape)}
        pick={(n) => patch({ shape: ["Rounded", "Square", "Capsule"][n] })}
      />
      <div className="orb-line">
        <label>
          Accent
          <input
            aria-label="Accent colour"
            type="color"
            value={s.accent}
            onChange={(e) => patch({ accent: e.target.value })}
          />
        </label>
        <button
          aria-pressed={s.glass}
          onClick={() => patch({ glass: !s.glass })}
        >
          {s.glass ? "Glass" : "Matte"}
        </button>
        <button
          aria-pressed={s.reverse}
          onClick={() => patch({ reverse: !s.reverse })}
        >
          Swap widgets
        </button>
        <button onClick={() => change(initial)}>Restore defaults</button>
      </div>
    </>
  );
}
function Founder() {
  const m = useLab();
  const [period, pick] = useState(1),
    [traffic, view] = useState(false);
  const days = [1, 7, 30][period],
    extra = m.sales * 29;
  const series = Array.from(
    { length: 30 },
    (_, i) => 158 + ((i * 79) % 183) + i * 4 + (i === 29 ? extra : 0),
  );
  const sum = (n: number) => series.slice(-n).reduce((a, b) => a + b, 0);
  const visitors = Array.from(
    { length: 30 },
    (_, i) => 420 + ((i * 167) % 337),
  );
  const chart = (traffic ? visitors : series).slice(-days);
  const total = sum(30);
  return (
    <>
      <div className="orb-line">
        <small>Demonstration data · USD</small>
        <Choices
          labels={["Day", "7 days", "30 days"]}
          index={period}
          pick={pick}
        />
      </div>
      <div className="orb-line">
        <div>
          <small>{traffic ? "Visitors" : "Net sales"}</small>
          {traffic ? (
            <strong>{chart.reduce((a, b) => a + b, 0)}</strong>
          ) : (
            <Revenue amount={sum(days)} />
          )}
        </div>
        <Chart
          values={days === 1 ? [0, ...chart] : chart}
          unit={traffic ? "" : "$"}
        />
      </div>
      <div className="orb-line">
        <button
          onClick={() => {
            view(false);
            m.sale();
          }}
        >
          Simulate Sale
        </button>
        <button onClick={() => view(!traffic)}>
          {traffic ? "Show revenue" : "Website traffic"}
        </button>
      </div>
      <Meter name="Goal · $12k" n={Math.min(100, Math.round(total / 120))} />
      <small>
        Today ${sum(1)} · Month ${total} · Stripe ${total - 2200} · Polar $2,200
      </small>
      <small>
        RevenueCat · {124 + m.sales} subscriptions · {840 + m.sales} active /{" "}
        {195 + m.sales} paying
      </small>
      <small>Vercel · Ready · Supabase · Healthy · GitHub · 2 reviews</small>
      <b>AI summary · Example</b>
      <small>
        {m.sales} new demo subscriptions added ${extra}.{" "}
        {total >= 12000
          ? "Monthly goal reached."
          : "Another $" + (12000 - total) + " reaches the monthly goal."}
      </small>
    </>
  );
}
function Smart({ choose }: Route) {
  const m = useLab();
  const [custom, pick] = useState(6);
  return (
    <>
      <Choices labels={modes} index={m.mode} pick={m.switchMode} />
      <div key={m.mode} className="orb-stack">
        {
          [
            <div key="f" className="orb-line">
              Demo sales · ${369 + m.sales * 29}
              <button onClick={m.sale}>Simulate Sale</button>
            </div>,
            <div key="d">
              <Meter name="Codex" n={28} />
              <button onClick={() => m.send(activities[1])}>
                Test deployment
              </button>
            </div>,
            <textarea
              key="s"
              aria-label="Study notes"
              placeholder="Study notes"
              value={m.data.note}
              onChange={(e) => m.save({ ...m.data, note: e.target.value })}
            />,
            <div key="g">
              <Meter name="GPU preview" n={68} />
              <Range label="Game mix" value={m.volume} set={m.mix} />
            </div>,
            <Music key="m" compact />,
            <Timer key="t" />,
            <button key="l" onClick={m.toggle}>
              {m.playing ? "Pause" : "Play"} · {songs[m.track]}
            </button>,
            <div key="c" className="orb-stack">
              <select
                aria-label="Custom widget"
                value={custom}
                onChange={(e) => pick(+e.target.value)}
              >
                {categories.slice(0, 11).map(([x], i) => (
                  <option key={x} value={i}>
                    {x}
                  </option>
                ))}
              </select>
              <button onClick={() => choose(custom)}>
                Open {categories[custom][0]} <ChevronRight size={15} />
              </button>
            </div>,
          ][m.mode]
        }
      </div>
    </>
  );
}
export default function Widgets({ index, choose }: Route & { index: number }) {
  const m = useLab();
  return (
    <div
      className="orb-stack"
      data-widget={index}
      style={{ "--order": m.style.reverse ? -1 : 1 } as React.CSSProperties}
    >
      {
        [
          <Developer key="dev" />,
          <Desktop key="desktop" choose={choose} />,
          <Productivity key="prod" />,
          <Assistant key="ai" />,
          <Music key="music" />,
          <Extensions key="ext" />,
          <Suspense key="daily" fallback="Opening tools…">
            <Utilities />
          </Suspense>,
          <Performance key="perf" />,
          <System key="sys" />,
          <Studio key="style" />,
          <Founder key="founder" />,
          <Smart key="modes" choose={choose} />,
        ][index]
      }
    </div>
  );
}
