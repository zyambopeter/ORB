import { useState, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { motion, MotionConfig } from "motion/react";
import {
  Settings,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Sun,
  Music2,
  Pause,
  Play,
  RotateCcw,
  ClipboardList,
  NotebookPen,
  Bell,
  Clock3,
  FolderOpen,
  ChartNoAxesColumn,
  LayoutGrid,
  CalendarDays,
  Timer,
  Activity,
  Sparkles,
  CloudSun,
  CodeXml,
  SkipBack,
  SkipForward,
  Plus,
  Check,
  X,
  Copy,
  ArrowRight,
  Command,
  Grip,
  House,
  Inbox,
  Trash2,
} from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import * as startup from "@tauri-apps/plugin-autostart";
import { register, unregister } from "@tauri-apps/plugin-global-shortcut";
import { readText, writeText } from "@tauri-apps/plugin-clipboard-manager";
import {
  load,
  save,
  desktop,
  win,
  day,
  position,
  countdown,
  type Model,
  type Sample,
} from "./model";
import "./style.css";

const tools = {
  Focus: Timer,
  Tasks: ClipboardList,
  Notes: NotebookPen,
  Calendar: CalendarDays,
  Media: Music2,
  System: Activity,
  Clipboard: Copy,
  Shelf: FolderOpen,
  World: CloudSun,
  "Screen time": ChartNoAxesColumn,
  Assistant: Sparkles,
  Developer: CodeXml,
  Business: ChartNoAxesColumn,
  Launcher: Command,
};
type Tool = keyof typeof tools;
type Page = Tool | "Today" | "Widgets" | "Settings" | "Notifications";
const providers = ["OpenAI", "GitHub", "Stripe", "Plausible"];
const names = Object.keys(tools) as Tool[];
const zones = [
  "UTC",
  ...((Intl as any).supportedValuesOf("timeZone") as string[]),
];
const clock = (time: number, timeZone?: string) =>
  new Date(time).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  });
function Orbit({ small = false }) {
  return (
    <svg aria-hidden className={small ? "mark" : "orbit"} viewBox="0 0 200 120">
      {Array.from({ length: small ? 7 : 32 }, (_, i) => (
        <ellipse
          key={i}
          cx="100"
          cy="60"
          rx="85"
          ry={small ? 43 : 29}
          transform={"rotate(" + ((small ? 13 : 3.6) * i - 55) + " 100 60)"}
          stroke="currentColor"
          opacity={0.35 + i / (small ? 11 : 52)}
          strokeWidth={small ? 6 : 1}
          fill="none"
        />
      ))}
    </svg>
  );
}
function Action({
  title,
  children,
  onClick,
}: {
  title: string;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button className="icon" title={title} aria-label={title} onClick={onClick}>
      {children}
    </button>
  );
}
function App({ initial }: { initial: Model }) {
  const [d, set] = useState(initial),
    [page, go] = useState<Page>("Today"),
    [open, expand] = useState(initial.welcome),
    [step, next] = useState(0);
  const [now, tick] = useState(Date.now),
    [date, choose] = useState(day()),
    [error, warn] = useState(""),
    [sample, meter] = useState<Sample>(),
    [clips, clip] = useState<string[]>([]),
    [watch, capture] = useState(false),
    [auto, boot] = useState(false);
  const [responses, show] = useState<Record<string, string>>({}),
    [keys, connected] = useState<Record<string, boolean>>({});
  const [prompt, ask] = useState(""),
    [pending, busy] = useState<string[]>([]);
  const latest = useRef(d),
    ignore = useRef(false),
    hoverDelay = useRef(0),
    shown = useRef(false),
    counter = useRef(0);
  latest.current = d;
  const viewingSystem = useRef(false);
  viewingSystem.current = open && page === "System";
  const patch = (p: Partial<Model>) => set((old) => ({ ...old, ...p }));
  const fail = (e: unknown) => warn(String(e));
  const alert = (text: string) =>
    set((old) => ({
      ...old,
      alerts: [new Date().toLocaleString() + " · " + text, ...old.alerts].slice(
        0,
        40,
      ),
    }));
  const navigate = (p: Page) => {
    warn("");
    go(p);
    expand(true);
  };
  const collapse = () => {
    ignore.current = true;
    expand(false);
  };
  const t = d.timer,
    { seconds, label } = countdown(t, Date.now());
  const timer = (p: Partial<Model["timer"]>) =>
    patch({ timer: { ...t, ...p } });
  const toggle = () =>
    timer(
      t.end
        ? { left: seconds, end: 0 }
        : { end: Date.now() + (seconds || t.length) * 1000 },
    );
  const tasks = d.tasks.filter(
    (a) => a.date === (page === "Today" ? day() : date),
  );
  const widgets = names.filter((n) => !d.hidden.includes(n));
  const checkKeys = () =>
    providers.forEach((service) =>
      invoke<boolean>("credential", { service })
        .then((value) => connected((k) => ({ ...k, [service]: value })))
        .catch(fail),
    );
  async function request(service: string, input = "") {
    if (!desktop) return fail("Open the Windows app to connect this service.");
    busy((p) => [...p, service]);
    try {
      const value = await invoke<string>(
        service === "Usage" ? "usage" : "request",
        { service, input },
      );
      if (service === "GitHub") {
        if (input !== latest.current.repo) return;
        if (value !== latest.current.github) {
          if (latest.current.github) alert(input + " · " + value);
          patch({ github: value });
        }
      }
      show((o) => ({ ...o, [service]: value }));
    } catch (e) {
      show((o) => ({ ...o, [service]: String(e) }));
    } finally {
      busy((p) => p.filter((x) => x !== service));
    }
  }
  useEffect(() => {
    const id = setInterval(() => {
      const at = Date.now(),
        { timer, reminders } = latest.current;
      tick((old) =>
        timer.end ||
        reminders.some((r) => r.time <= at) ||
        Math.floor(old / 60000) !== Math.floor(at / 60000)
          ? at
          : old,
      );
    }, 1000);
    if (!desktop) return () => clearInterval(id);
    checkKeys();
    startup.isEnabled().then(boot).catch(fail);
    const handlers = [
      listen("expand", () => expand(true)),
      listen<Sample>("sample", ({ payload: s }) => {
        if (viewingSystem.current) meter(s);
        if (latest.current.tracking && s.active) {
          counter.current += 2;
          if (counter.current >= 30) {
            const key = day(),
              n = counter.current;
            counter.current = 0;
            set((old) => ({
              ...old,
              active: { ...old.active, [key]: (old.active[key] || 0) + n },
            }));
          }
        }
      }),
      win!.onDragDropEvent(({ payload: p }) => {
        if (p.type === "drop") {
          set((old) => ({
            ...old,
            files: [...new Set([...p.paths, ...old.files])].slice(0, 50),
          }));
          navigate("Shelf");
        }
      }),
    ];
    const shortcut = "Control+Alt+Space";
    register(shortcut, (e) => {
      if (e.state === "Pressed") {
        win!.show();
        expand((v) => !v);
      }
    }).catch(fail);
    return () => {
      clearInterval(id);
      handlers.forEach((h) => h.then((f) => f()));
      unregister(shortcut);
    };
  }, []);
  useEffect(() => {
    const h = setTimeout(() => save(d).catch(fail), 180);
    return () => clearTimeout(h);
  }, [d]);
  useEffect(() => {
    if (!desktop) return;
    const h = setTimeout(
      () =>
        position(d.width, d.offset, open)
          .catch(fail)
          .finally(() => {
            if (!shown.current) {
              shown.current = true;
              win!.show();
            }
          }),
      open ? 0 : 320,
    );
    return () => clearTimeout(h);
  }, [open, d.width, d.offset]);
  useEffect(() => {
    if (desktop) invoke("fullscreen", { enabled: d.hide }).catch(fail);
  }, [d.hide]);
  useEffect(() => {
    if (!watch) return;
    let alive = true,
      last = "";
    const h = setInterval(async () => {
      try {
        const s = await readText();
        if (alive && s && s !== last && s.length <= 4096) {
          last = s;
          clip((a) => [s, ...a.filter((x) => x !== s)].slice(0, 15));
        }
      } catch {
        /* clipboard may be temporarily locked */
      }
    }, 1500);
    return () => {
      alive = false;
      clearInterval(h);
    };
  }, [watch]);
  useEffect(() => {
    if (!desktop || !d.repo) return;
    const h = setInterval(() => request("GitHub", d.repo), 300000);
    return () => clearInterval(h);
  }, [d.repo]);
  useEffect(() => {
    const due = d.reminders.filter((r) => r.time <= now);
    if (due.length) {
      patch({ reminders: d.reminders.filter((r) => r.time > now) });
      due.forEach((r) => alert(r.text));
    }
    if (t.end && t.end <= now) {
      alert(t.mode + " complete");
      timer({ end: 0, left: 0 });
    }
    if (due.length || (t.end && t.end <= now)) navigate("Notifications");
  }, [now]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !latest.current.welcome) collapse();
      if (e.ctrlKey && ["1", "2", "3"].includes(e.key)) {
        e.preventDefault();
        navigate((["Focus", "Tasks", "Notes"] as Tool[])[Number(e.key) - 1]);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const only = <p className="muted">Available in ORB for Windows.</p>;
  const row = (title: string, value: ReactNode) => (
    <div className="row" key={title}>
      <span>{title}</span>
      {value}
    </div>
  );
  const switcher = (
    title: string,
    value: boolean,
    change: (v: boolean) => void,
  ) =>
    row(
      title,
      <input
        type="checkbox"
        aria-label={title}
        checked={value}
        onChange={(e) => change(e.target.checked)}
      />,
    );
  const results = (s: string, input = "") => (
    <div className="card">
      <div className="row">
        <b>{s}</b>
        <button
          disabled={
            pending.includes(s) ||
            (["Weather", "GitHub", "Plausible"].includes(s) && !input.trim())
          }
          onClick={() => request(s, input)}
        >
          {pending.includes(s) ? "Checking…" : "Refresh"}
        </button>
      </div>
      <p>{responses[s] || (s === "GitHub" ? d.github : "")}</p>
    </div>
  );
  const taskList = (
    <>
      {tasks.map((a) => (
        <div className="row" key={a.id}>
          <label className="grow flex gap-3 items-center">
            <input
              type="checkbox"
              checked={a.done}
              onChange={() =>
                patch({
                  tasks: d.tasks.map((x) =>
                    x === a ? { ...a, done: !x.done } : x,
                  ),
                })
              }
            />
            <span className={a.done ? "line-through opacity-50" : ""}>
              {a.text}
            </span>
          </label>
          <Action
            title="Delete task"
            onClick={() => patch({ tasks: d.tasks.filter((x) => x !== a) })}
          >
            <X />
          </Action>
        </div>
      ))}
    </>
  );
  const addTask = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const input = e.currentTarget.elements.namedItem(
          "task",
        ) as HTMLInputElement;
        if (input.value.trim()) {
          patch({
            tasks: [
              ...d.tasks,
              {
                date: page === "Today" ? day() : date,
                text: input.value.trim(),
                done: false,
                id: Date.now(),
              },
            ],
          });
          input.value = "";
        }
      }}
    >
      <input name="task" required placeholder="Add a task…" maxLength={300} />
      <ActionSubmit />
    </form>
  );
  const focus = (
    <div className="focus card">
      <div className="dial">
        <svg viewBox="0 0 120 120">
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={i % 5 ? "M60 3v5" : "M60 2v10"}
              transform={"rotate(" + i * 6 + " 60 60)"}
              stroke={i < (seconds / t.length) * 60 ? "white" : "#444"}
              strokeWidth="1.6"
            />
          ))}
        </svg>
        <Timer size={25} />
      </div>
      <button className="plain grow text-left" onClick={() => go("Focus")}>
        <small>
          {t.mode} {t.end ? "· Running" : ""}
        </small>
        <div className="digits">{label}</div>
      </button>
      <Action title={t.end ? "Pause" : "Start"} onClick={toggle}>
        {t.end ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </Action>
    </div>
  );
  function content() {
    switch (page) {
      case "Today":
        return (
          <>
            <div className="row">
              <h1>
                {new Date(now).toLocaleDateString("en-US", { weekday: "long" })}
                <span>
                  ,{" "}
                  {new Date(now).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </h1>
              <button onClick={() => go("Widgets")}>
                <Grip />
                Widgets
              </button>
            </div>
            {!d.hidden.includes("Focus") && focus}
            {!d.hidden.includes("Tasks") && (
              <>
                <div className="row">
                  <b>Daily tasks</b>
                  <button
                    className="plain"
                    onClick={() => {
                      choose(day());
                      go("Tasks");
                    }}
                  >
                    {tasks.filter((x) => x.done).length} / {tasks.length}
                    <ChevronRight />
                  </button>
                </div>
                {addTask}
                {taskList}
              </>
            )}
            <div className="grid grid-cols-4 gap-2">
              {widgets
                .filter((x) => !["Focus", "Tasks"].includes(x))
                .map((n) => {
                  const Icon = tools[n];
                  return (
                    <button className="tile" key={n} onClick={() => go(n)}>
                      <Icon />
                      {n}
                    </button>
                  );
                })}
            </div>
          </>
        );
      case "Widgets":
        return (
          <div className="grid grid-cols-3 gap-2">
            {names.map((n) => {
              const Icon = tools[n];
              return (
                <button className="tile" key={n} onClick={() => go(n)}>
                  <Icon />
                  {n}
                </button>
              );
            })}
          </div>
        );
      case "Focus":
        return (
          <>
            {focus}
            <div className="flex gap-2">
              {[25, 5, 15].map((n) => (
                <button
                  key={n}
                  onClick={() =>
                    timer({
                      mode: n === 25 ? "Focus" : "Break",
                      length: n * 60,
                      left: n * 60,
                      end: 0,
                    })
                  }
                >
                  {n === 25 ? "Focus" : "Break"} · {n}m
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const n =
                  Number(new FormData(e.currentTarget).get("minutes")) * 60;
                timer({ mode: "Focus", length: n, left: n, end: 0 });
              }}
            >
              <input
                name="minutes"
                type="number"
                min="1"
                max="240"
                placeholder="Minutes"
                required
              />
              <button>Set timer</button>
            </form>
            <button onClick={() => timer({ left: t.length, end: 0 })}>
              <RotateCcw />
              Reset
            </button>
          </>
        );
      case "Tasks":
        return (
          <>
            <input
              type="date"
              value={date}
              onChange={(e) => choose(e.target.value || day())}
            />
            {addTask}
            {taskList}
          </>
        );
      case "Notes":
        return (
          <>
            <textarea
              rows={10}
              placeholder="Capture a thought…"
              value={d.note}
              onChange={(e) => patch({ note: e.target.value })}
            />
            <small>Saved locally · {d.note.length} characters</small>
          </>
        );
      case "Calendar":
        return (
          <>
            <input
              type="date"
              value={date}
              onChange={(e) => choose(e.target.value || day())}
            />
            {taskList}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget),
                  time = +new Date(date + "T" + f.get("time"));
                if (time <= Date.now()) return fail("Choose a future time.");
                warn("");
                patch({
                  reminders: [
                    ...d.reminders,
                    { time, text: String(f.get("text")) },
                  ].sort((a, b) => a.time - b.time),
                });
                e.currentTarget.reset();
              }}
            >
              <input name="text" required placeholder="Remind me…" />
              <input className="max-w-32" name="time" type="time" required />
              <ActionSubmit />
            </form>
            <small>Upcoming · alerts appear in ORB while running</small>
            {d.reminders.map((r, i) => (
              <div key={i} className="row">
                {new Date(r.time).toLocaleString()} · {r.text}
                <Action
                  title="Delete reminder"
                  onClick={() =>
                    patch({ reminders: d.reminders.filter((x) => x !== r) })
                  }
                >
                  <X />
                </Action>
              </div>
            ))}
          </>
        );
      case "Media":
        return desktop ? (
          <>
            <p>
              Play Spotify or YouTube first. ORB controls the active Windows
              media session.
            </p>
            <div className="card flex justify-center gap-4">
              {["previous", "play", "next"].map((action, i) => (
                <Action
                  key={action}
                  title={action}
                  onClick={() => invoke("media", { action }).catch(fail)}
                >
                  {[<SkipBack />, <Play />, <SkipForward />][i]}
                </Action>
              ))}
            </div>
          </>
        ) : (
          only
        );
      case "System":
        return sample ? (
          <>
            {row("CPU", sample.cpu.toFixed(1) + "%")}
            <progress value={sample.cpu} max="100" />
            {row(
              "Memory",
              (sample.ram / 2 ** 30).toFixed(1) +
                " / " +
                (sample.total / 2 ** 30).toFixed(1) +
                " GiB",
            )}
            <progress value={sample.ram} max={sample.total} />
            {row(
              "Battery",
              sample.battery == null ? "Unavailable" : sample.battery + "%",
            )}
            {row("Download", (sample.down / 1024).toFixed(1) + " KiB/s")}
            {row("Upload", (sample.up / 1024).toFixed(1) + " KiB/s")}
          </>
        ) : desktop ? (
          "Reading sensors…"
        ) : (
          only
        );
      case "Clipboard":
        return desktop ? (
          <>
            {switcher("Record copied text", watch, capture)}
            <p>
              Includes sensitive text. Up to 15 entries in memory until cleared
              or quit.
            </p>
            <button onClick={() => clip([])}>Clear history</button>
            {clips.map((s) => (
              <button
                className="truncate block"
                key={s}
                onClick={() => writeText(s).catch(fail)}
              >
                {s}
              </button>
            ))}
          </>
        ) : (
          only
        );
      case "Shelf":
        return desktop ? (
          <>
            <div className="drop">Drop files here to pin their locations</div>
            {d.files.map((f) => (
              <div key={f} className="row">
                <button
                  title={f}
                  onClick={() =>
                    invoke("launch", { app: "Explorer", path: f }).catch(fail)
                  }
                >
                  {f.split("\\").pop()}
                </button>
                <Action
                  title="Unpin"
                  onClick={() =>
                    patch({ files: d.files.filter((x) => x !== f) })
                  }
                >
                  <X />
                </Action>
              </div>
            ))}
          </>
        ) : (
          only
        );
      case "World":
        return (
          <>
            {row("Local time", clock(now))}
            {row(d.zone, clock(now, d.zone))}
            <select
              value={d.zone}
              onChange={(e) => patch({ zone: e.target.value })}
            >
              {zones.map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
            {desktop && (
              <>
                <input
                  placeholder="City"
                  value={d.city}
                  onChange={(e) => patch({ city: e.target.value })}
                />
                {results("Weather", d.city)}
                <small>Weather by Open-Meteo</small>
              </>
            )}
          </>
        );
      case "Screen time":
        return desktop ? (
          <>
            {switcher("Measure active time", d.tracking, (v) =>
              patch({ tracking: v }),
            )}
            <p>
              Last seven days · pauses after a minute without input. Updates
              every 30 active seconds.
            </p>
            {Array.from({ length: 7 }, (_, i) => {
              const x = new Date();
              x.setDate(x.getDate() - i);
              const k = day(x),
                n = d.active[k];
              return row(
                k,
                <>
                  {n ? (
                    <progress
                      className="max-w-32"
                      max={Math.max(3600, ...Object.values(d.active))}
                      value={n}
                    />
                  ) : null}
                  {n ? Math.round(n / 60) + " min" : "—"}
                </>,
              );
            })}
            <button
              onClick={() => {
                counter.current = 0;
                patch({ active: {} });
              }}
            >
              Clear data
            </button>
          </>
        ) : (
          only
        );
      case "Assistant":
        return desktop ? (
          <>
            <p>
              Only your prompt goes to OpenAI · GPT-4.1 mini. API fees may
              apply.
            </p>
            <textarea
              rows={3}
              placeholder="Ask a question…"
              value={prompt}
              onChange={(e) => ask(e.target.value)}
            />
            <button
              disabled={!prompt.trim() || pending.includes("OpenAI")}
              onClick={() => request("OpenAI", prompt)}
            >
              {pending.includes("OpenAI") ? "Thinking…" : "Send to OpenAI"}
            </button>
            <p>{responses.OpenAI}</p>
          </>
        ) : (
          only
        );
      case "Developer":
        return desktop ? (
          <>
            <input
              placeholder="GitHub owner/repository"
              value={d.repo}
              onChange={(e) => patch({ repo: e.target.value, github: "" })}
            />
            {results("GitHub", d.repo)}
            <small>
              Latest event and deployment · checked every five minutes
            </small>
            {results("Usage")}
            <small>
              Latest 30 local logs per tool · Claude input + output and Codex
              session totals. Estimates, not billing data.
            </small>
          </>
        ) : (
          only
        );
      case "Business":
        return desktop ? (
          <>
            {results("Stripe")}
            <input
              placeholder="Plausible site domain"
              value={d.site}
              onChange={(e) => patch({ site: e.target.value })}
            />
            {results("Plausible", d.site)}
          </>
        ) : (
          only
        );
      case "Launcher":
        return desktop ? (
          <>
            {["Calculator", "Explorer", "Notepad", "Paint"].map((app) => (
              <button
                key={app}
                onClick={() => invoke("launch", { app }).catch(fail)}
              >
                {app}
                <ArrowRight />
              </button>
            ))}
            <p>
              Ctrl + Alt + Space · Toggle ORB
              <br />
              Ctrl + 1 / 2 / 3 · Focus, tasks, notes while in ORB
            </p>
          </>
        ) : (
          only
        );
      case "Notifications":
        return d.alerts.length ? (
          <>
            <button onClick={() => patch({ alerts: [] })}>Clear all</button>
            {d.alerts.map((a, i) => (
              <p className="card" key={i}>
                {a}
              </p>
            ))}
          </>
        ) : (
          <div className="drop">
            <Inbox />
            No notifications yet
          </div>
        );
      case "Settings":
        return (
          <>
            <small>Appearance</small>
            {(
              [
                ["width", "Width", 386, 600],
                ["offset", "Position", -100, 100],
                ["opacity", "Glass", 65, 100],
              ] as const
            ).map(([key, title, min, max]) =>
              row(
                title + " · " + d[key],
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={d[key]}
                  onChange={(e) => patch({ [key]: Number(e.target.value) })}
                />,
              ),
            )}
            {switcher("Expand on hover", d.hover, (v) => patch({ hover: v }))}
            {desktop && (
              <>
                {switcher("Hide during fullscreen", d.hide, (v) =>
                  patch({ hide: v }),
                )}
                {switcher("Launch at sign-in", auto, (v) =>
                  (v ? startup.enable() : startup.disable())
                    .then(() => boot(v))
                    .catch(fail),
                )}
              </>
            )}
            <small>Home widgets</small>
            {names.map((n) =>
              switcher(n, widgets.includes(n), (v) =>
                patch({
                  hidden: v
                    ? d.hidden.filter((x) => x !== n)
                    : [...d.hidden, n],
                }),
              ),
            )}
            {desktop && (
              <>
                <small>Windows Credential Manager</small>
                {providers.map((service) => (
                  <form
                    key={service}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = e.currentTarget;
                      invoke("credential", {
                        service,
                        key: new FormData(f).get("key"),
                      })
                        .then(() => {
                          f.reset();
                          checkKeys();
                        })
                        .catch(fail);
                    }}
                  >
                    <input
                      type="password"
                      required
                      name="key"
                      autoComplete="off"
                      placeholder={
                        service + (keys[service] ? " · connected" : " API key")
                      }
                    />
                    <button>Save</button>
                    {keys[service] && (
                      <Action
                        title={"Remove " + service}
                        onClick={() =>
                          invoke("credential", { service, key: "" })
                            .then(checkKeys)
                            .catch(fail)
                        }
                      >
                        <Trash2 />
                      </Action>
                    )}
                  </form>
                ))}
              </>
            )}
            <button
              onClick={() => {
                next(0);
                patch({ welcome: true });
              }}
            >
              Replay welcome
            </button>
          </>
        );
    }
  }
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={desktop ? "stage" : "stage preview"}
        style={{
          justifyContent: "center",
          ...(desktop
            ? {}
            : {
                paddingLeft: Math.max(0, d.offset) * 0.5 + "%",
                paddingRight: Math.max(0, -d.offset) * 0.5 + "%",
              }),
        }}
      >
        <motion.main
          animate={{
            width: open ? d.width : 230,
            height: open ? 526 : 46,
            borderRadius: open ? 32 : 25,
          }}
          initial={false}
          transition={{ type: "spring", stiffness: 360, damping: 32 }}
          style={{ backgroundColor: "rgba(6,6,7," + d.opacity / 100 + ")" }}
          onPointerDown={() => clearTimeout(hoverDelay.current)}
          onMouseEnter={() => {
            if (!open && d.hover && !ignore.current)
              hoverDelay.current = window.setTimeout(() => expand(true), 220);
          }}
          onMouseLeave={() => {
            clearTimeout(hoverDelay.current);
            ignore.current = false;
          }}
        >
          <header>
            <button
              className="plain brand"
              onClick={() => (open ? navigate("Today") : expand(true))}
              aria-label={open ? "Home" : "Expand ORB"}
            >
              <Orbit small />
              ORB
            </button>
            {open ? (
              <>
                <div className="grow" />
                {!d.welcome && (
                  <>
                    <Action
                      title="Notifications"
                      onClick={() => go("Notifications")}
                    >
                      <Bell />
                      {!!d.alerts.length && <i />}
                    </Action>
                    <Action title="Settings" onClick={() => go("Settings")}>
                      <Settings />
                    </Action>
                    <Action title="Collapse" onClick={collapse}>
                      <ChevronUp />
                    </Action>
                  </>
                )}
              </>
            ) : (
              <button
                className="plain grow justify-end"
                onClick={() => expand(true)}
              >
                {t.end ? (
                  <>
                    <Timer />
                    {label}
                  </>
                ) : (
                  clock(now)
                )}
                <ChevronDown />
              </button>
            )}
          </header>
          {open && (
            <motion.section
              key={d.welcome ? "welcome" + step : page}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
            >
              {error && (
                <button className="error" onClick={() => warn("")}>
                  {error}
                  <X />
                </button>
              )}
              {d.welcome ? (
                <div className="welcome">
                  {step === 0 ? (
                    <>
                      <Orbit />
                      <h1>Meet ORB.</h1>
                      <p>
                        A quiet space for your day, always within reach at the
                        top of your screen.
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="mini">
                        <Orbit small />
                        ORB<span>{clock(now)}</span>
                      </div>
                      <h1>Make it yours.</h1>
                      <p>
                        Click the pill to open it. Press Esc to tuck it away.
                        Your notes and tasks stay on this device.
                      </p>
                      {switcher("Open on hover", d.hover, (v) =>
                        patch({ hover: v }),
                      )}
                    </>
                  )}
                  <div className="dots">
                    <i className={!step ? "on" : ""} />
                    <i className={step ? "on" : ""} />
                  </div>
                  <button
                    className="primary"
                    onClick={() => {
                      if (step) {
                        patch({ welcome: false });
                        navigate("Today");
                      } else next(1);
                    }}
                  >
                    {step ? "Open workspace" : "Get started"}
                    <ArrowRight />
                  </button>
                </div>
              ) : (
                <>
                  {page !== "Today" && <h1>{page}</h1>}
                  {content()}
                </>
              )}
            </motion.section>
          )}
          {open && !d.welcome && (
            <nav>
              {(
                [
                  ["Today", House],
                  ["Focus", Timer],
                  ["Tasks", ClipboardList],
                  ["Notes", NotebookPen],
                  ["Widgets", LayoutGrid],
                ] as const
              ).map(([p, Icon]) => (
                <button
                  key={p}
                  aria-current={page === p}
                  onClick={() => {
                    if (p === "Tasks") choose(day());
                    navigate(p);
                  }}
                >
                  <Icon />
                  {p}
                </button>
              ))}
            </nav>
          )}
        </motion.main>
      </div>
    </MotionConfig>
  );
}
function ActionSubmit() {
  return (
    <button aria-label="Add">
      <Plus />
    </button>
  );
}
const root = createRoot(document.getElementById("root")!);
load()
  .then((initial) => root.render(<App initial={initial} />))
  .catch((e) => {
    root.render(<div className="card">Cannot load workspace. {String(e)}</div>);
    win?.show();
  });
