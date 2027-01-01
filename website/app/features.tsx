import {
  lazy,
  Suspense,
  useState,
  useRef,
  useEffect,
  CSSProperties,
  ReactNode,
} from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Bell,
  Minus,
  LayoutGrid,
  Expand,
  Orbit,
  Focus,
  Plus,
} from "lucide-react";
import { Wallpaper, Wave } from "./island";
import {
  Full,
  activities,
  categories,
  useLab,
  useQueue,
  modes,
} from "./simulator";
const Widgets = lazy(() => import("./widgets"));
type State =
  "Collapsed" | "Hover" | "Expanded" | "Notification" | "Dashboard" | "Focus";
const tones = [
  "#8ef1cb",
  "#94caff",
  "#ffbb74",
  "#b1a1ff",
  "#ff91ae",
  "#8ecaff",
  "#ffdb81",
  "#dce1ef",
  "#91dfef",
  "#e4aeff",
  "#80ebaf",
  "#bdb6ff",
];
function Shell({
  state,
  children,
  small = false,
  custom = false,
}: {
  state: State;
  children: ReactNode;
  small?: boolean;
  custom?: boolean;
}) {
  const { style: s, mode } = useLab();
  const studio = custom && mode === 7;
  const [width, height, radius] =
    state === "Collapsed"
      ? [166, 46, 26]
      : state === "Hover"
        ? [295, 64, 32]
        : state === "Notification"
          ? [400, 80, 37]
          : state === "Focus"
            ? [240, 64, 32]
            : state === "Dashboard"
              ? [780, 406, 40]
              : small
                ? [370, 134, 34]
                : custom && !studio
                  ? [
                      [516, 305, 38],
                      [580, 320, 20],
                      [430, 290, 32],
                      [550, 300, 16],
                      [470, 300, 60],
                      [380, 280, 44],
                      [318, 260, 40],
                    ][mode]
                  : [
                      s.width,
                      s.height,
                      s.shape === "Capsule"
                        ? 90
                        : s.shape === "Square"
                          ? 10
                          : s.radius,
                    ];
  return (
    <div
      className="orb-shell"
      data-state={state}
      style={
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: "rgba(4,5,7," + s.opacity / 100 + ")",
          backdropFilter: s.glass ? "blur(18px)" : undefined,
          "--pace": 48 / s.speed + "s",
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
function Banner({ message, count }: { message: string; count: number }) {
  return (
    <div role="status" className="orb-banner">
      <Bell size={18} />
      <b>{message}</b>
      {count > 1 && <small>+{count - 1}</small>}
      <i />
    </div>
  );
}
export function Features() {
  const m = useLab();
  const [index, select] = useState(0),
    [state, set] = useState<State>("Expanded");
  const [hover, peek] = useState(false);
  const list = useRef<HTMLDivElement>(null),
    rail = useRef<HTMLDivElement>(null);
  const near = useInView(rail, { once: true, margin: "400px 0px" }),
    reduced = useReducedMotion();
  const manual = useRef(false);
  const [name, Icon, description] = categories[index];
  const effective = hover && state === "Collapsed" ? "Hover" : state;
  function choose(i: number) {
    manual.current = true;
    select((i + 12) % 12);
    set("Expanded");
    peek(false);
  }
  useEffect(() => {
    const row = list.current!,
      el = row.children[index] as HTMLElement;
    row.scrollTo({
      left: el.offsetLeft - (row.clientWidth - el.clientWidth) / 2,
      behavior: reduced ? "instant" : "smooth",
    });
  }, [index, reduced]);
  useEffect(() => {
    if (reduced || !near) return;
    const node = rail.current!;
    const update = () => {
      if (
        !matchMedia("(min-width: 900px) and (min-height: 820px)").matches ||
        document.fullscreenElement
      )
        return;
      const { top, bottom } = node.getBoundingClientRect();
      if (bottom < 0 || top > innerHeight) {
        manual.current = false;
        return;
      }
      const travel = node.offsetHeight - node.children[0].clientHeight;
      if (manual.current || travel <= 0) return;
      const progress = Math.min(1, Math.max(0, (76 - top) / travel));
      select(Math.round(progress * 11));
      node.style.setProperty("--drift", progress * 28 - 14 + "px");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [near, reduced]);
  const accent = index === 11 && m.mode !== 7 ? tones[m.mode] : m.style.accent;
  return (
    <section className="feature-explorer" aria-labelledby="feature-title">
      <div className="feature-kicker">EXPLORE ORB</div>
      <h2 id="feature-title">
        One island. <span>Endless possibilities.</span>
      </h2>
      <p>Discover everything ORB brings to your desktop.</p>
      <div ref={rail} className="orb-rail">
        <div
          className="orb-stage"
          data-preview=""
          onPointerDownCapture={() => (manual.current = true)}
          onFocusCapture={() => (manual.current = true)}
        >
          <div
            className="feature-tabs"
            role="tablist"
            aria-label="Explore ORB features"
            ref={list}
            onKeyDown={(e) => {
              const dest: Record<string, number> = {
                ArrowLeft: (index + 11) % 12,
                ArrowRight: (index + 1) % 12,
                Home: 0,
                End: 11,
              };
              if (Object.hasOwn(dest, e.key)) {
                e.preventDefault();
                choose(dest[e.key]);
                (list.current!.children[dest[e.key]] as HTMLElement).focus({
                  preventScroll: true,
                });
              }
            }}
          >
            {categories.map(([title, Glyph], i) => (
              <button
                role="tab"
                id={"feature-tab-" + i}
                aria-selected={index === i}
                aria-controls="feature-panel"
                tabIndex={index === i ? 0 : -1}
                key={title}
                onClick={() => choose(i)}
              >
                {index === i && (
                  <motion.span
                    layoutId="feature-highlight"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <Glyph size={16} />
                {title}
              </button>
            ))}
          </div>
          <div
            className="orb-screen feature-scene"
            id="feature-panel"
            role="tabpanel"
            aria-labelledby={"feature-tab-" + index}
            style={
              { "--tone": accent, "--lum": m.brightness + "%" } as CSSProperties
            }
          >
            <Wallpaper wall={m.wall} />
            {index === 8 && (
              <div className="orb-windows" aria-hidden="true">
                <div>
                  <b>● ● ● Workspace</b>
                  <hr />
                  <p>
                    Documents
                    <br />
                    Downloads
                    <br />
                    Projects
                  </p>
                </div>
                <div>
                  <b>● ● ● Terminal</b>
                  <hr />
                  <code>
                    ~/orb $ npm run build
                    <br />✓ Compiled
                  </code>
                </div>
              </div>
            )}
            <div className="orb-bar">
              <span>
                <Orbit size={16} /> ORB <em> / Windows simulator</em>
              </span>
              <button
                aria-label={
                  state === "Dashboard" ? "Restore island" : "Expand dashboard"
                }
                onClick={() =>
                  set(state === "Dashboard" ? "Expanded" : "Dashboard")
                }
              >
                <Expand size={16} />
              </button>
              <Full label="showcase" />
            </div>
            <div
              className="orb-position"
              style={{
                justifyContent:
                  m.style.position === 50
                    ? "center"
                    : m.style.position === 0
                      ? "start"
                      : "end",
              }}
            >
              <Shell state={effective} custom={index === 11}>
                {effective === "Collapsed" ||
                effective === "Hover" ||
                effective === "Focus" ? (
                  <button
                    className="orb-compact"
                    onPointerLeave={() => peek(false)}
                    onPointerEnter={(e) =>
                      e.pointerType === "mouse" && peek(true)
                    }
                    onClick={() => {
                      set("Expanded");
                      peek(false);
                    }}
                  >
                    <Icon size={18} />
                    {effective === "Hover"
                      ? name
                      : effective === "Focus"
                        ? "Focus · " + Math.ceil(m.seconds / 60) + " min"
                        : "ORB"}
                    <Wave active={m.playing} />
                  </button>
                ) : (
                  <>
                    <div className="orb-head">
                      {m.playing && index !== 4 && (
                        <button
                          aria-label="Pause background music"
                          onClick={m.toggle}
                        >
                          <Wave active />
                        </button>
                      )}
                      <Icon size={17} />
                      <b>{index === 11 ? modes[m.mode] : name}</b>
                      <button
                        aria-label="Focus view"
                        onClick={() => set("Focus")}
                      >
                        <Focus size={16} />
                      </button>
                      <button
                        aria-label="Collapse island"
                        onClick={() => set("Collapsed")}
                      >
                        <Minus size={17} />
                      </button>
                    </div>
                    <div className="orb-body" key={index + "-" + state}>
                      {state === "Dashboard" && (
                        <div className="orb-grid">
                          {categories.map(([label, Glyph], i) => (
                            <button key={label} onClick={() => choose(i)}>
                              <Glyph size={16} />
                              {label}
                            </button>
                          ))}
                        </div>
                      )}
                      {near && (
                        <Suspense fallback={<small>Opening workspace…</small>}>
                          <Widgets index={index} choose={choose} />
                        </Suspense>
                      )}
                    </div>
                  </>
                )}
              </Shell>
            </div>
            {m.queue.length > 0 && (
              <div className="orb-toast">
                <Banner
                  key={m.serial}
                  message={m.queue[0]}
                  count={m.queue.length}
                />
              </div>
            )}
            <div className="orb-dock" aria-label="Feature dock" role="group">
              {categories.map(([label, Glyph], i) => (
                <button
                  key={label}
                  title={label}
                  aria-label={"Show " + label}
                  aria-pressed={i === index}
                  onClick={() => choose(i)}
                  style={{ color: tones[i] }}
                >
                  <Glyph size={20} />
                </button>
              ))}
            </div>
          </div>
          <div className="orb-caption">
            <button
              aria-label="Previous feature"
              onClick={() => choose(index - 1)}
            >
              <ChevronLeft />
            </button>
            <div key={name}>
              <h3>
                <small>{String(index + 1).padStart(2, "0")} / 12</small>
                {name}
              </h3>
              <p>{description}</p>
            </div>
            <button aria-label="Next feature" onClick={() => choose(index + 1)}>
              <ChevronRight />
            </button>
          </div>
          <small>
            Browser simulation · Sample data only. Windows controls and
            integrations are previews.
          </small>
        </div>
      </div>
    </section>
  );
}
export function Activities() {
  const { queue, send, serial } = useQueue();
  const [state, set] = useState<State>("Collapsed");
  const { wall, playing, toggle, track } = useLab();
  const active = queue.length ? "Notification" : state;
  return (
    <section className="section activity-lab">
      <span className="eyebrow">NOTIFICATION PLAYGROUND</span>
      <h2>Try an activity.</h2>
      <p>
        Sample events play for five seconds each. Add a few to build a queue.
      </p>
      <div className="orb-sky feature-scene">
        <Wallpaper wall={wall} />
        <div className="orb-bubbles">
          <button aria-label="Quick focus" onClick={() => set("Focus")}>
            <Focus size={17} />
          </button>
          <Shell small state={active}>
            {active === "Notification" ? (
              <Banner key={serial} message={queue[0]} count={queue.length} />
            ) : active === "Expanded" || active === "Dashboard" ? (
              <div className="orb-body">
                <div className="orb-line">
                  <b>ORB Sessions · 0{track + 1}</b>
                  <Wave active={playing} />
                  <button onClick={toggle}>
                    {playing ? "Pause track" : "Play track"}
                  </button>
                  <button
                    aria-label="Minimise activity"
                    onClick={() => set("Collapsed")}
                  >
                    <Minus size={16} />
                  </button>
                </div>
                {active === "Dashboard" ? (
                  <div className="orb-grid">
                    {activities.map((a) => (
                      <button
                        key={a}
                        onClick={() => {
                          set("Collapsed");
                          send(a);
                        }}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                ) : (
                  <button onClick={() => set("Dashboard")}>
                    <LayoutGrid size={16} />
                    Command centre
                  </button>
                )}
              </div>
            ) : (
              <button
                className="orb-compact"
                onMouseEnter={() => state === "Collapsed" && set("Hover")}
                onMouseLeave={() => state === "Hover" && set("Collapsed")}
                onClick={() => set("Expanded")}
              >
                <Orbit size={18} />
                {active === "Hover"
                  ? "ORB Sessions"
                  : active === "Focus"
                    ? "Deep focus"
                    : "ORB"}
                <Wave active={playing} />
              </button>
            )}
          </Shell>
          <button aria-label="Open activities" onClick={() => set("Dashboard")}>
            <Plus size={18} />
          </button>
        </div>
      </div>
      <div className="orb-states">
        {(
          [
            "Collapsed",
            "Hover",
            "Expanded",
            "Notification",
            "Dashboard",
            "Focus",
          ] as State[]
        ).map((s) => (
          <button
            key={s}
            aria-label={s + " state"}
            aria-pressed={active === s}
            onClick={() => {
              if (s === "Notification") {
                send(activities[0]);
                set("Collapsed");
              } else set(s);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="orb-events">
        {activities.map((a, i) => (
          <button
            key={a}
            onClick={() => {
              set("Collapsed");
              send(a);
            }}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            {a}
            <Plus size={15} />
          </button>
        ))}
      </div>
    </section>
  );
}
