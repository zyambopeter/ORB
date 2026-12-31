import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Wallet,
  Bell,
  ChartNoAxesCombined,
  Bot,
  Clock3,
  Music2,
  ListChecks,
  Cpu,
  Play,
  Pause,
  SkipForward,
  Check,
  ChevronRight,
} from "lucide-react";
import { base, Wallpaper, Wave, Artwork } from "./island";
import { Revenue } from "./instruments";

const features = [
  [
    "Revenue",
    Wallet,
    "Revenue at a glance.",
    "Check Stripe sales after refunds without opening another tab. Switch between the last 7 and 30 days to see how sales are trending.",
  ],
  [
    "Alerts",
    Bell,
    "Catch the moments that matter.",
    "See reminders and deployment updates in the island. Dismiss each alert when you’re ready to get back to work.",
  ],
  [
    "Analytics",
    ChartNoAxesCombined,
    "See who’s visiting.",
    "Follow traffic from Plausible. Compare visitors and page views for the past week while you work.",
  ],
  [
    "AI Agents",
    Bot,
    "Keep an eye on token usage.",
    "Check local Claude Code and Codex session totals. Switch between agents to see how much of your daily token budget each used.",
  ],
  [
    "Screen Time",
    Clock3,
    "See where your time goes.",
    "Compare today’s app activity with yesterday’s. This preview shows how a screen time breakdown could look in ORB.",
  ],
  [
    "Music",
    Music2,
    "Stay in the song.",
    "Play, pause or skip a track without leaving your work. Try the original ORB Sessions tracks here.",
  ],
  [
    "Productivity",
    ListChecks,
    "One task at a time.",
    "Keep a short checklist close at hand. Tick off a task in the island as soon as you finish it.",
  ],
  [
    "System Stats",
    Cpu,
    "Check your PC’s pulse.",
    "See CPU and memory use, then switch to power and network stats without opening Task Manager.",
  ],
] as const;

function Tracks() {
  const audio = useRef<HTMLAudioElement>(null);
  const [track, setTrack] = useState(0);
  const [playing, play] = useState(false);
  const [error, failed] = useState(false);
  function start(next = track) {
    const el = audio.current!;
    failed(false);
    if (!el.hasAttribute("src") || next !== track) {
      el.src = base + "/" + next + ".mp3";
      setTrack(next);
    }
    el.play().catch((e) => {
      if (e.name !== "AbortError") failed(true);
    });
  }
  return (
    <>
      <audio
        ref={audio}
        preload="none"
        onPlay={() => play(true)}
        onPause={() => play(false)}
        onEnded={() => start((track + 1) % 3)}
      />
      <div className="feature-track">
        <Artwork />
        <div>
          <b>{["Afterglow", "Still Water", "First Light"][track]}</b>
          <small>{error ? "Playback unavailable" : "ORB Sessions"}</small>
        </div>
        <Wave active={playing} />
      </div>
      <div className="feature-row">
        <button onClick={() => (playing ? audio.current?.pause() : start())}>
          {playing ? <Pause /> : <Play />}
          {playing ? "Pause" : "Play"}
        </button>
        <button onClick={() => start((track + 1) % 3)}>
          Skip
          <SkipForward />
        </button>
      </div>
    </>
  );
}

function Widget({ index }: { index: number }) {
  const [alt, toggle] = useState(false);
  const [count, setCount] = useState(0);
  const [tasks, setTasks] = useState([true, false, false]);
  if (index === 5) return <Tracks />;
  if (index === 6)
    return (
      <>
        {[
          "Review launch notes",
          "Update the changelog",
          "Share the preview",
        ].map((task, i) => (
          <button
            key={task}
            className="task-line"
            role="checkbox"
            aria-checked={tasks[i]}
            onClick={() => setTasks(tasks.map((x, j) => (i === j ? !x : x)))}
          >
            <span>{tasks[i] && <Check />}</span>
            {task}
          </button>
        ))}
      </>
    );
  if (index === 1) {
    const alerts = [
      ["Calendar", "Stand-up in 5 minutes"],
      ["Vercel", "Production deployment ready"],
      ["Focus", "Time for a break"],
    ];
    const current = alerts[count];
    return (
      <>
        <div className="feature-message" role="status">
          <small>{current?.[0] ?? "Inbox"}</small>
          {current?.[1] ?? "All caught up"}
        </div>
        <div className="feature-row">
          <small>{alerts.length - count} remaining</small>
          <button onClick={() => setCount(current ? count + 1 : 0)}>
            {current ? "Dismiss" : "Replay alerts"}
            <ChevronRight />
          </button>
        </div>
      </>
    );
  }
  const options = [
    ["30 days", "7 days"],
    [],
    ["Visitors", "Page views"],
    ["Claude Code", "Codex"],
    ["Today", "Yesterday"],
    [],
    [],
    ["Resources", "Connection"],
  ][index];
  const meters =
    index === 3
      ? [
          [
            alt ? "28k tokens" : "42k tokens",
            alt ? "28%" : "42%",
            alt ? 28 : 42,
          ],
        ]
      : index === 4
        ? [
            ["VS Code", alt ? "1h 15m" : "2h 10m", alt ? 31 : 54],
            ["Browser", alt ? "1h 50m" : "48m", alt ? 46 : 20],
          ]
        : alt
          ? [
              ["Battery", "75%", 75],
              ["Download", "42 Mbps", 42],
            ]
          : [
              ["CPU", "18%", 18],
              ["Memory", "6.7 / 16 GB", 42],
            ];
  return (
    <>
      {index === 0 || index === 2 ? (
        <div className="feature-chart stats">
          <div>
            <small>
              {index === 0 ? "Stripe · Net sales" : "Plausible · 7 days"}
            </small>
            {index === 0 ? (
              <Revenue amount={alt ? 1830 : 8420} />
            ) : (
              <strong>{alt ? "12,480" : "4,126"}</strong>
            )}
          </div>
          <svg
            width="142"
            viewBox="0 0 140 66"
            role="img"
            aria-label={options[Number(alt)] + " trend"}
          >
            <defs>
              <linearGradient id="feature-fill" x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".36" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            {(() => {
              const d =
                index === 0
                  ? alt
                    ? "M2 51 L24 34 47 42 70 28 93 31 116 12 138 7"
                    : "M2 55 L10 48 19 51 31 38 39 40 51 29 63 36 78 23 88 26 99 14 112 21 125 15 138 5"
                  : alt
                    ? "M2 45 L24 20 47 38 70 15 93 34 116 6 138 18"
                    : "M2 42 L24 30 47 37 70 18 93 27 116 16 138 9";
              return (
                <>
                  <path d={d + " V66 H2 Z"} fill="url(#feature-fill)" />
                  <path
                    key={d}
                    pathLength="1"
                    d={d}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                </>
              );
            })()}
          </svg>
        </div>
      ) : (
        <div className="feature-meters">
          {meters.map(([label, value, percent], i) => (
            <div key={i}>
              <div>
                {label}
                <b>{value}</b>
              </div>
              <span>
                <i style={{ width: percent + "%" }} />
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="feature-row">
        {options.map((label, i) => (
          <button
            key={label}
            aria-pressed={alt === !!i}
            onClick={() => toggle(!!i)}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}

export function Features() {
  const [index, select] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [name, Icon, title, body] = features[index];
  function choose(i: number) {
    select(i);
    const el = list.current!.children[i] as HTMLButtonElement;
    el.focus({ preventScroll: true });
    const row = list.current!;
    row.scrollTo({
      left: el.offsetLeft - (row.clientWidth - el.clientWidth) / 2,
      behavior: reduced ? "instant" : "smooth",
    });
  }
  const entrance = {
    initial: reduced ? false : { opacity: 0, y: 9 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.32 },
  };
  return (
    <section className="feature-explorer" aria-labelledby="feature-title">
      <div className="feature-kicker">WHAT ORB DOES</div>
      <h2 id="feature-title">
        Less switching.
        <br />
        More doing.
      </h2>
      <div
        className="feature-tabs"
        role="tablist"
        aria-label="Explore ORB features"
        ref={list}
        onKeyDown={(e) => {
          const n = features.length;
          const dest: Record<string, number> = {
            ArrowLeft: (index + n - 1) % n,
            ArrowRight: (index + 1) % n,
            Home: 0,
            End: n - 1,
          };
          if (Object.hasOwn(dest, e.key)) {
            e.preventDefault();
            choose(dest[e.key]);
          }
        }}
      >
        {features.map(([label, Symbol], i) => (
          <button
            id={"feature-tab-" + i}
            role="tab"
            aria-controls="feature-panel"
            aria-selected={index === i}
            tabIndex={index === i ? 0 : -1}
            key={label}
            onClick={() => choose(i)}
          >
            {index === i && (
              <motion.span
                layoutId="feature-highlight"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
            <Symbol size={16} />
            {label}
          </button>
        ))}
      </div>
      <div
        className="feature-panel"
        role="tabpanel"
        id="feature-panel"
        aria-labelledby={"feature-tab-" + index}
      >
        <motion.div className="feature-copy" key={name} {...entrance}>
          <h3>{title}</h3>
          <p>{body}</p>
        </motion.div>
        <div className="feature-scene">
          <Wallpaper wall={0} />
          <div className="feature-island">
            <motion.div key={index} {...entrance}>
              <div className="feature-bar">
                <Icon size={17} />
                {name}
                <small>{index === 5 ? "Preview" : "Sample data"}</small>
              </div>
              <Widget index={index} />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
