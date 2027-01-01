import {
  useState,
  useEffect,
  useRef,
  useCallback,
  createContext,
  useContext,
  ReactNode,
} from "react";
import {
  Code2,
  PanelsTopLeft,
  Timer,
  Bot,
  Headphones,
  Blocks,
  Sun,
  Cpu,
  Monitor,
  SlidersHorizontal,
  ChartNoAxesCombined,
  Layers,
  Maximize,
  Minimize,
} from "lucide-react";
import { base } from "./island";

export const categories = [
  [
    "Developer Intelligence",
    Code2,
    "Follow coding sessions, commits and deploys from one live console.",
  ],
  [
    "Desktop Customisation",
    PanelsTopLeft,
    "Find an app, switch scenery and arrange your workspace.",
  ],
  [
    "Productivity",
    Timer,
    "Set a focus sprint, mix audio or drop a file onto your shelf.",
  ],
  [
    "ORB AI",
    Bot,
    "Explore sample conversations and commands without sending your text anywhere.",
  ],
  [
    "Entertainment",
    Headphones,
    "Scrub through original ORB Sessions tracks and follow the words.",
  ],
  [
    "Extensions",
    Blocks,
    "Review permissions and try tools in a private sandbox.",
  ],
  [
    "Daily Utilities",
    Sun,
    "Keep a schedule, take notes and work across time zones.",
  ],
  [
    "Performance",
    Cpu,
    "Explore the engineering targets behind the Windows app.",
  ],
  [
    "System Overlay",
    Monitor,
    "Simulate a second display, power events and resource changes.",
  ],
  [
    "Personalisation",
    SlidersHorizontal,
    "Shape the island and tune its movement in real time.",
  ],
  [
    "Founder Mode",
    ChartNoAxesCombined,
    "Follow a sample sale from checkout to the monthly goal.",
  ],
  [
    "Smart Modes",
    Layers,
    "Switch workspaces to change the island, widgets and shortcuts.",
  ],
] as const;
export const activities = [
  "New subscription",
  "Successful deployment",
  "AI task completed",
  "Battery charging",
  "Low battery",
  "Headphones connected",
  "Download completed",
  "Calendar reminder",
  "Incoming message",
  "USB connected",
  "Volume adjustment",
  "Focus session completed",
];
export const modes = [
  "Founder",
  "Developer",
  "Student",
  "Gaming",
  "Music",
  "Deep Focus",
  "Minimal",
  "Custom",
];
export const songs = ["Afterglow", "Still Water", "First Light"];
export const initial = {
  width: 560,
  height: 368,
  position: 50,
  radius: 36,
  speed: 100,
  opacity: 98,
  accent: "#94e8cf",
  shape: "Rounded",
  glass: false,
  reverse: false,
};
type Entry = { title: string; kind: string; at: number; done: boolean };
const empty = { note: "", entries: [] as Entry[], plugins: [] as string[] };
export function useQueue() {
  const [queue, set] = useState<string[]>([]);
  const send = useCallback((s: string) => set((q) => [...q, s]), []);
  const pop = useCallback(() => set((q) => q.slice(1)), []);
  const active = !!queue.length;
  // Only the head owns a timer. Appending an event never restarts it.
  const [serial, next] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => {
      pop();
      next((n) => n + 1);
    }, 5000);
    return () => clearTimeout(id);
  }, [active, serial, pop]);
  return { queue, send, serial };
}
function useModel() {
  const events = useQueue();
  const [wall, setWall] = useState(0),
    [style, change] = useState(initial),
    [mode, switchMode] = useState(0);
  const [sales, sell] = useState(0),
    [volume, mix] = useState(55),
    [brightness, light] = useState(100);
  const [data, save] = useState(empty),
    [loaded, ready] = useState(false),
    [local, storage] = useState(true);
  const [files, shelf] = useState<File[]>([]),
    [history, chat] = useState<string[][]>([]);
  const [seconds, tick] = useState(1500),
    [end, run] = useState(0);
  const [track, pick] = useState(0),
    [playing, play] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const { send } = events;
  useEffect(() => {
    try {
      const value = localStorage.getItem("orb-lab-v1");
      if (value) save(JSON.parse(value));
    } catch {
      storage(false);
    }
    ready(true);
  }, []);
  useEffect(() => {
    if (loaded)
      try {
        localStorage.setItem("orb-lab-v1", JSON.stringify(data));
      } catch {
        storage(false);
      }
  }, [loaded, data]);
  useEffect(() => {
    if (!end && !data.entries.some((e) => e.at && !e.done)) return;
    const id = setInterval(() => {
      const now = Date.now();
      if (end) {
        tick(Math.max(0, Math.ceil((end - now) / 1000)));
        if (now >= end) {
          run(0);
          send(activities[11]);
        }
      }
      const due = data.entries.filter((e) => e.at && !e.done && e.at <= now);
      if (due.length) {
        due.forEach((e) => send(e.kind + " · " + e.title));
        save((d) => ({
          ...d,
          entries: d.entries.map((e) =>
            due.includes(e) ? { ...e, done: true } : e,
          ),
        }));
      }
    }, 500);
    return () => clearInterval(id);
  }, [end, data.entries, send]);
  useEffect(() => {
    if (audio.current) audio.current.volume = volume / 100;
  }, [volume]);
  function start(n = track) {
    const el = audio.current!;
    if (!el.hasAttribute("src") || n !== track) {
      pick(n);
      el.src = base + "/" + n + ".mp3";
    }
    el.play().catch((e) => {
      if (e.name !== "AbortError") send("Audio unavailable");
    });
  }
  return {
    ...events,
    wall,
    setWall,
    style,
    change,
    mode,
    switchMode,
    sales,
    sell,
    volume,
    mix,
    brightness,
    light,
    data,
    save,
    local,
    files,
    shelf,
    history,
    chat,
    seconds,
    tick,
    end,
    run,
    track,
    playing,
    play,
    audio,
    start,
    toggle: () => (playing ? audio.current?.pause() : start()),
    sale: () => {
      sell((s) => s + 1);
      send("Stripe · New subscription +$29");
    },
    patch: (p: Partial<typeof initial>) => change((s) => ({ ...s, ...p })),
  };
}
const Lab = createContext<ReturnType<typeof useModel> | null>(null);
export function useLab() {
  return useContext(Lab)!;
}
export function Simulator({ children }: { children: ReactNode }) {
  const m = useModel();
  useEffect(() => {
    const el = new Audio();
    m.audio.current = el;
    el.volume = 0.55;
    el.onplay = () => m.play(true);
    el.onpause = () => m.play(false);
    el.onended = () => m.play(false);
    return () => {
      el.pause();
      el.removeAttribute("src");
    };
  }, []);
  return <Lab.Provider value={m}>{children}</Lab.Provider>;
}
export function Full({ label }: { label: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [full, set] = useState(false);
  useEffect(() => {
    const node = ref.current!.closest<HTMLElement>("[data-preview]")!;
    function sync() {
      set(document.fullscreenElement === node);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") set(false);
    }
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("keydown", escape);
    node.classList.toggle("orb-full", full);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("keydown", escape);
      node.classList.remove("orb-full");
    };
  }, [full]);
  return (
    <button
      ref={ref}
      aria-label={(full ? "Exit fullscreen " : "Fullscreen ") + label}
      onClick={async () => {
        const node = ref.current!.closest<HTMLElement>("[data-preview]")!;
        if (full) {
          if (document.fullscreenElement) await document.exitFullscreen();
          set(false);
        } else
          try {
            await node.requestFullscreen();
          } catch {
            set(true);
          }
      }}
    >
      {full ? <Minimize size={17} /> : <Maximize size={17} />}
    </button>
  );
}
