import { useState, useEffect } from "react";
import { Pad } from "./apps";
import { Choices } from "./widgets";
import { useLab } from "./simulator";

function Clocks() {
  const [now, tick] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => tick(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <>
      {["Africa/Lusaka", "Europe/London", "Asia/Tokyo", "America/New_York"].map(
        (zone) => (
          <div key={zone} className="orb-line">
            <b>{zone.split("/")[1].replace("_", " ")}</b>
            {now.toLocaleTimeString("en-GB", { timeZone: zone })}
          </div>
        ),
      )}
    </>
  );
}
function Capture() {
  const [crop, set] = useState(false);
  function download() {
    const screen = document.querySelector<HTMLElement>(".orb-screen")!;
    const img = screen.querySelector<HTMLImageElement>(".wall img");
    const canvas = document.createElement("canvas");
    canvas.width = crop ? 720 : 1280;
    canvas.height = 720;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#22242a";
    ctx.fillRect(0, 0, 1280, 720);
    if (img?.naturalWidth) {
      const zoom = Math.max(
        canvas.width / img.naturalWidth,
        720 / img.naturalHeight,
      );
      ctx.filter = getComputedStyle(img).filter;
      ctx.drawImage(
        img,
        (canvas.width - img.naturalWidth * zoom) / 2,
        (720 - img.naturalHeight * zoom) / 2,
        img.naturalWidth * zoom,
        img.naturalHeight * zoom,
      );
      ctx.filter = "none";
    }
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.roundRect(canvas.width / 2 - 95, 28, 190, 50, 25);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = "white";
    ctx.font = "17px sans-serif";
    ctx.fillText(
      "ORB     •     " + new Date().toLocaleTimeString(),
      canvas.width / 2,
      60,
    );
    const a = document.createElement("a");
    a.href = canvas.toDataURL();
    a.download = "ORB-desktop.png";
    a.click();
  }
  return (
    <>
      <small>
        Screenshot simulation · Export the wallpaper and compact island only.
      </small>
      <Choices
        labels={["Desktop", "Square crop"]}
        index={+crop}
        pick={(i) => set(!!i)}
      />
      <button onClick={download}>Save PNG</button>
    </>
  );
}
const tools = [
  "Notes",
  "Tasks",
  "Timetable",
  "Reminders",
  "Alarms",
  "Clocks",
  "Weather",
  "Calculator",
  "Convert",
  "Screenshot",
];
export default function Utilities() {
  const { data, save, local } = useLab();
  const [tab, pick] = useState(0),
    [unit, set] = useState(0),
    [amount, change] = useState("1"),
    [f, temp] = useState(false);
  const type = tools[tab];
  const entries = data.entries;
  const scheduled = tab > 1 && tab < 5;
  return (
    <>
      <select
        aria-label="Daily utility"
        value={tab}
        onChange={(e) => pick(+e.target.value)}
      >
        {tools.map((x, i) => (
          <option value={i} key={x}>
            {x}
          </option>
        ))}
      </select>
      {tab < 5 && (
        <small>
          {local ? "Saved in this browser" : "Session only"}
          {scheduled ? " · Alerts run while this page is open" : ""}
        </small>
      )}
      {tab === 0 ? (
        <textarea
          rows={5}
          aria-label="Daily notes"
          placeholder="Write a note…"
          value={data.note}
          onChange={(e) => save({ ...data, note: e.target.value })}
        />
      ) : tab < 5 ? (
        <>
          <form
            className="orb-line"
            key={tab}
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const fields = new FormData(form);
              const title = String(fields.get("title")).trim();
              const at = scheduled
                ? new Date(String(fields.get("date"))).getTime()
                : 0;
              if (!title) return;
              save({
                ...data,
                entries: [
                  ...entries,
                  { kind: type, title, at, done: false },
                ].sort((a, b) => a.at - b.at),
              });
              form.reset();
            }}
          >
            <input
              required
              name="title"
              placeholder="Name"
              aria-label="Item name"
              maxLength={120}
            />
            {scheduled && (
              <input
                type="datetime-local"
                name="date"
                aria-label="Due time"
                required
              />
            )}
            <button>Add</button>
          </form>
          {entries.map(
            (e, i) =>
              e.kind === type && (
                <div key={i} className="orb-line">
                  <label>
                    <input
                      type="checkbox"
                      checked={e.done}
                      onChange={() =>
                        save({
                          ...data,
                          entries: entries.map((v) =>
                            v === e ? { ...v, done: !v.done } : v,
                          ),
                        })
                      }
                    />
                    {e.title}
                  </label>
                  {!!e.at && <small>{new Date(e.at).toLocaleString()}</small>}
                  <button
                    onClick={() =>
                      save({ ...data, entries: entries.filter((v) => v !== e) })
                    }
                  >
                    Delete
                  </button>
                </div>
              ),
          )}
        </>
      ) : tab === 5 ? (
        <Clocks />
      ) : tab === 6 ? (
        <>
          <strong>Lusaka · {f ? "77°F" : "25°C"}</strong>
          <small>Sample forecast · Partly cloudy</small>
          <button onClick={() => temp(!f)}>
            Use {f ? "Celsius" : "Fahrenheit"}
          </button>
        </>
      ) : tab === 7 ? (
        <Pad />
      ) : tab === 8 ? (
        <>
          <Choices
            labels={["km → mi", "kg → lb", "°C → °F"]}
            index={unit}
            pick={set}
          />
          <input
            type="number"
            aria-label="Quantity"
            value={amount}
            onChange={(e) => change(e.target.value)}
          />
          <strong>
            {amount
              ? Number(
                  [
                    +amount / 1.609344,
                    +amount / 0.45359237,
                    +amount * 1.8 + 32,
                  ][unit].toFixed(5),
                )
              : "—"}{" "}
            {["mi", "lb", "°F"][unit]}
          </strong>
        </>
      ) : (
        <Capture />
      )}
    </>
  );
}
