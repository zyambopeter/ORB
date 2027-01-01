"use client";
import { Notch } from "./notch";
import { Showcase } from "./cinema";
import { useEffects } from "./effects";
import { useRef, useState, useEffect } from "react";
import {
  MotionConfig,
  motion,
  useTransform,
  useMotionValueEvent,
  useScroll,
  useReducedMotion,
} from "framer-motion";
import {
  X,
  CirclePlay,
  Check,
  ChevronDown,
  Terminal,
  Orbit,
  Aperture,
  RotateCcw,
} from "lucide-react";
import {
  base,
  Sample,
  Wallpaper,
  Artwork,
  Wave,
  Windows,
  defaults,
  scenes,
  modes,
  walls,
} from "./island";
import { Features, Activities } from "./features";
import { Simulator } from "./simulator";
import { AppExplorer } from "./apps";
const repo = "https://github.com/zyambopeter/ORB";
const installer = process.env.NEXT_PUBLIC_INSTALLER;
const services = [
  ["Spotify", "Controls the active Windows media session."],
  ["YouTube", "Playback keys through a supported browser."],
  ["GitHub", "Latest repository event and deployment status."],
  ["Claude", "Local Claude Code usage logs only."],
  ["Codex", "Reads local session token totals."],
  ["Stripe", "Latest 100 charges over 30 days, less refunds."],
  ["Plausible", "Seven days of visitors and page views."],
  [
    "ChatGPT",
    "Account sync is planned. The assistant uses a separate OpenAI API key.",
  ],
  ["Vercel", "Deployment notifications."],
  ["Supabase", "Project health."],
  ["Polar", "Sales updates."],
  ["RevenueCat", "Subscription activity."],
  ["Discord", "Channel notifications."],
  ["Google Calendar", "Upcoming meetings."],
];
const plans = [
  ["Free", "0", "Local essentials", "Timer, notes and tasks", "1 device"],
  [
    "Plus",
    "4.99",
    "Everything in Free",
    "Media, file shelf and clipboard",
    "1 device",
  ],
  [
    "Pro",
    "14.99",
    "Everything in Plus",
    "Developer and system widgets",
    "3 devices",
  ],
  [
    "Founder",
    "29.99",
    "Everything in Pro",
    "Revenue and traffic dashboards",
    "5 devices",
  ],
  [
    "AI",
    "9.99",
    "Optional add-on",
    "Hosted assistant access",
    "100 prompts / month",
  ],
];
const faqs = [
  [
    "Will ORB run on my computer?",
    "Windows 10 and 11 on x64 with Microsoft Edge WebView2 are the targets. Runtime compatibility, including performance on 4 GB machines, is still unverified.",
  ],
  [
    "What can I try on this page?",
    "Play original audio, set a focus timer, check off tasks, take notes, change clocks and send a test reminder. Daily utilities and plugin selections are saved in this browser. Revenue, AI, developer and system examples are simulated.",
  ],
  [
    "Does it work offline?",
    "The desktop timer, tasks and notes use local storage. Connected services require internet access and may need separate API keys.",
  ],
  [
    "Is an AI subscription required?",
    "No. The early build uses your own OpenAI API key for individual prompts. Provider fees may apply. The proposed hosted AI plan is separate.",
  ],
  [
    "How do I open the island?",
    "In the desktop build, hover over the pill or click it. Press Escape to collapse, or Ctrl + Alt + Space to toggle ORB.",
  ],
];
const terms: Record<string, string> = {
  About:
    "ORB is a floating Windows workspace for music, focus and everyday tools. This site previews the early desktop build and future design concepts.",
  "Privacy Policy":
    "Daily Utilities saves notes, tasks, schedules and demo plugin selections in browser storage. The app tour shares those notes. The original live demo uses tab memory. Files stay on your device. It never reads your system clipboard. Assets are served locally by the website host, which may log requests. Desktop notes and tasks use unencrypted local SQLite. Optional clipboard history stays in memory. Connected providers receive the relevant requests, including prompts you send. Windows Credential Manager holds service keys.",
  Terms:
    "ORB is experimental software for evaluation. Its Windows compatibility has not been verified. Keep backups and avoid sensitive information in the preview. Third-party services have their own terms and fees. No paid access is offered here.",
  "Refund Policy":
    "Purchasing is unavailable. ORB does not collect payments on this site. Refund terms for paid plans will be published before checkout opens. Contact third-party providers about their own charges.",
};
function Brand() {
  return (
    <a className="brand" href="#top">
      <img src={base + "/orb.svg"} alt="" width="34" height="34" />
      ORB
    </a>
  );
}
function Download() {
  return (
    <a className="cta white" href="#download">
      <Windows />
      Download for Windows
    </a>
  );
}
const chapters = [-1, 0, 7, 2, 4, 1, 5, 3, 6, 8, 9];
const titles = [
  "Overview",
  "Music",
  "Notifications",
  "AI assistant",
  "Revenue",
  "Productivity",
  "Customisation",
];
const shapes = [
  [184, 48, 24],
  [360, 136, 32],
  [314, 116, 26],
  [370, 152, 32],
  [360, 144, 28],
  [336, 136, 32],
  [350, 132, 24],
];
function Example({ index }: { index: number }) {
  const [alternate, toggle] = useState<number | null>(null);
  useEffect(() => toggle(null), [index]);
  const alt = alternate === index;
  const [width, height, borderRadius] =
    shapes[chapters.indexOf(index)] || shapes[1];
  const reduced = useReducedMotion();
  const actions = [
    "Preview next track",
    "Show break",
    "Next question",
    "Preview build",
    "Switch period",
    "Toggle opacity",
    "Battery status",
    "Next notification",
    "Next snippet",
    "Next file",
  ];
  return (
    <div className="stage">
      <motion.div
        className="shell"
        initial={false}
        animate={{
          width,
          height,
          borderRadius,
          backgroundColor: alt && index === 5 ? "#0009" : "#060607",
        }}
        transition={
          reduced
            ? { duration: 0 }
            : { type: "spring", stiffness: 280, damping: 28 }
        }
      >
        <motion.div
          key={index}
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduced ? 0 : 0.24,
            delay: reduced ? 0 : 0.07,
          }}
        >
          {index < 0 ? (
            <div className="rest">
              <Artwork />
              <Wave active />
            </div>
          ) : (
            <Sample index={index} alternate={alt} />
          )}
        </motion.div>
      </motion.div>
      {index >= 0 && (
        <button
          className="previewAction"
          onClick={() => toggle(alt ? null : index)}
        >
          {alt ? "Back to example" : actions[index]}
        </button>
      )}
    </div>
  );
}
function Tour() {
  const ref = useRef<HTMLDivElement>(null);
  const [index, set] = useState(-1);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const chapter = useTransform(scrollYProgress, (v) =>
    Math.max(0, Math.min(6, Math.floor(v * 7))),
  );
  useMotionValueEvent(chapter, "change", (v) => {
    if (!reduced && window.innerHeight > 710) set(chapters[v]);
  });
  const scene = scenes[index] || [
    "Overview",
    "Everything. One Island.",
    "Your music, AI, productivity and business. Always one hover away.",
  ];
  return (
    <section ref={ref} className="tour" id="tour">
      <div className="stickyScene" data-step={index}>
        <span className="eyebrow">The island in motion</span>
        <h2 key={index}>{scene[1]}</h2>
        <p key={scene[0]}>{scene[2]}</p>
        <div className="showcase">
          <Example index={index} />
        </div>
        <div className="choices">
          {chapters.map((i, j) => (
            <button aria-pressed={index === i} onClick={() => set(i)} key={i}>
              {titles[j] || scenes[i][0]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
function Modes() {
  const [i, set] = useState(0);
  return (
    <section id="smart-modes" className="section split">
      <div>
        <span className="eyebrow">Smart modes · Coming soon</span>
        <h2>Switch your setup.</h2>
        <div className="choices">
          {modes.map((m, j) => (
            <button key={m} aria-pressed={i === j} onClick={() => set(j)}>
              {m}
            </button>
          ))}
        </div>
      </div>
      <div className="frame">
        <Wallpaper wall={[1, 2, 0, 3, 0, 1][i]} />
        <motion.div
          key={i}
          initial={{ scale: 0.87, opacity: 0 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Sample index={[4, 3, 1, 6, 0, 1][i]} mode={modes[i]} />
        </motion.div>
      </div>
    </section>
  );
}
function Playground() {
  const [wave, setWave] = useState(true);
  const [v, set] = useState(defaults);
  return (
    <section className="section" id="playground">
      <div className="flex items-center justify-between">
        <span className="eyebrow">Customisation playground</span>
        <button
          className="link"
          onClick={() => {
            set(defaults);
            setWave(true);
          }}
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </div>
      <h2>Make it yours.</h2>
      <div className="editor">
        <div className="frame">
          <Wallpaper wall={v.wall} />
          <motion.div
            className="custom"
            animate={{
              left: v.position + "%",
              x: -v.position + "%",
              borderRadius: v.shape,
              width: 2.42 * v.size,
              backgroundColor:
                v.colour +
                Math.round(v.opacity * 2.55)
                  .toString(16)
                  .padStart(2, "0"),
            }}
            transition={{
              type: "spring",
              stiffness: v.speed * 2,
              damping: Math.sqrt(v.speed * 2) * 1.6,
            }}
          >
            <Artwork />
            <b className="grow">Afterglow</b>
            <Wave active={wave} />
          </motion.div>
        </div>
        <div className="settings">
          {(
            [
              ["size", "Size", 82, 135, "%"],
              ["shape", "Shape", 4, 35, "px"],
              ["position", "Position", 0, 100, "%"],
              ["opacity", "Transparency", 0, 70, "%"],
              ["speed", "Animation speed", 30, 200, "%"],
            ] as const
          ).map(([k, title, min, max, unit]) => {
            const value = k === "opacity" ? 100 - v.opacity : v[k];
            return (
              <label key={k}>
                {title}
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={value}
                  onChange={(e) =>
                    set({
                      ...v,
                      [k]:
                        k === "opacity"
                          ? 100 - Number(e.target.value)
                          : Number(e.target.value),
                    })
                  }
                />
                <output>
                  {value}
                  {unit}
                </output>
              </label>
            );
          })}
          <label>
            Animate waveform
            <input
              role="switch"
              type="checkbox"
              checked={wave}
              onChange={(e) => setWave(e.target.checked)}
            />
          </label>
          <label>
            Colour
            <input
              type="color"
              value={v.colour}
              onChange={(e) => set({ ...v, colour: e.target.value })}
            />
          </label>
          <label>
            Wallpaper
            <select
              value={v.wall}
              onChange={(e) => set({ ...v, wall: Number(e.target.value) })}
            >
              {walls.map((w, i) => (
                <option value={i} key={w}>
                  {w}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <p className="fine">
        Preview only. Custom colours, shape, animation speed and wallpapers are
        coming soon.
      </p>
    </section>
  );
}
function Marketplace() {
  const [filter, choose] = useState("All");
  return (
    <section id="integrations" className="section">
      <span className="eyebrow">Integrations</span>
      <h2>Tools you already use.</h2>
      <p>
        Early build connections need Windows testing. Some services require your
        own keys.
      </p>
      <div className="choices">
        {["All", "Early build", "Coming soon"].map((n) => (
          <button key={n} aria-pressed={filter === n} onClick={() => choose(n)}>
            {n}
          </button>
        ))}
      </div>
      <div id="marketplace" className="market">
        {services.map(([name, detail], i) => {
          const status = i < 7 ? "Early build" : "Coming soon";
          const Fallback = (
            {
              Codex: Terminal,
              ChatGPT: Aperture,
              Polar: Orbit,
              Plausible: Orbit,
            } as Record<string, typeof Terminal>
          )[name];
          return filter !== "All" && filter !== status ? null : (
            <article key={name}>
              {Fallback ? (
                <Fallback size={25} />
              ) : (
                <img
                  loading="lazy"
                  alt=""
                  width="25"
                  height="25"
                  src={
                    base +
                    "/brands/" +
                    name.toLowerCase().replace(" ", "") +
                    ".svg"
                  }
                />
              )}
              <div>
                <b>{name}</b>
                <small>{status}</small>
                <p>{detail}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
function Hero() {
  const [launch, start] = useState(0);
  return (
    <section className="hero">
      <div className="headline">
        <h1>
          <span className="first-line">Everything.</span>{" "}
          <span>One Island.</span>
        </h1>
        <p>Your music, AI, productivity and business. Always one hover away.</p>
        <div className="actions">
          <Download />
          <button
            className="cta"
            onClick={() => {
              start((x) => x + 1);
              document
                .querySelector("#demo")
                ?.scrollIntoView({ block: "center" });
            }}
          >
            <CirclePlay size={18} />
            Try Live Demo
          </button>
        </div>
        <small>
          Targeting Windows 10 &amp; 11 · Compatibility testing pending
        </small>
      </div>
      <Showcase launch={launch} />
      <p className="caption">
        Interactive preview · Hover to open · Scroll over the island to switch
        tools
      </p>
    </section>
  );
}

function Footer() {
  const [info, read] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <footer>
        <Brand />
        <div>
          {Object.keys(terms).map((n) => (
            <button
              key={n}
              onClick={() => {
                read(n);
                dialog.current?.showModal();
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <div>
          <a href={repo + "/issues"}>Support</a>
          <a href={repo + "#readme"}>Documentation</a>
          <a href={repo + "/commits/main"}>Changelog</a>
        </div>
        <div>
          <a href={repo}>
            GitHub <span className="outbound">↗</span>
          </a>
          <a href="https://github.com/zyambopeter">Creator ↗</a>
        </div>
      </footer>
      <dialog aria-label={info} ref={dialog}>
        <button aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h3>{info}</h3>
        <p>{terms[info]}</p>
      </dialog>
    </>
  );
}

export default function Page() {
  useEffects();
  return (
    <MotionConfig reducedMotion="user">
      <Notch />
      <main id="top">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "ORB",
              url: "https://orb-zf9t.vercel.app/",
              applicationCategory: "UtilitiesApplication",
              operatingSystem: "Windows",
              description:
                "A floating Windows workspace for music, focus and everyday tools.",
              image: "https://orb-zf9t.vercel.app/preview.jpg",
            }),
          }}
        />
        <Hero />
        <div id="features">
          <Simulator>
            <Features />
            <AppExplorer />
            <Activities />
          </Simulator>
          <Tour />
        </div>
        <Modes />
        <Marketplace />
        <Playground />
        <section className="section" id="pricing">
          <span className="eyebrow">Pricing · Coming soon</span>
          <h2>Choose your island.</h2>
          <p>Proposed plans and limits. Checkout is closed.</p>
          <div className="plans">
            {plans.map(([name, price, ...items], i) => (
              <article key={name}>
                <b>{name}</b>
                <strong>${price}</strong>
                <small>{i === 4 ? "per month" : i ? "lifetime" : "free"}</small>
                {items.map((line) => (
                  <div key={line}>
                    <Check size={14} />
                    {line}
                  </div>
                ))}
              </article>
            ))}
          </div>
        </section>
        <section className="section split faq" id="faq">
          <h2>Questions?</h2>
          <div>
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown size={17} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="download">
          <img
            className="floating"
            loading="lazy"
            src={base + "/orb.svg"}
            width="94"
            height="94"
            alt=""
          />
          <h2>Your desktop deserves an upgrade.</h2>
          {installer ? (
            <>
              <p>
                Unsigned early build · v0.1.0 · x64
                <br />
                Windows 10 &amp; 11 are targets. Runtime testing is pending.
              </p>
              <a className="cta white" download href={base + "/" + installer}>
                <Windows />
                Download for Windows
              </a>
              <a
                className="checksum"
                download
                href={base + "/ORB-0.1.0.sha256"}
              >
                SHA-256 checksum
              </a>
            </>
          ) : (
            <p>Windows installer · Coming soon</p>
          )}
        </section>
      </main>
      <Footer />
    </MotionConfig>
  );
}
