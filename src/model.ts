import { invoke, isTauri } from "@tauri-apps/api/core";
import {
  getCurrentWindow,
  primaryMonitor,
  PhysicalPosition,
  PhysicalSize,
} from "@tauri-apps/api/window";
export const desktop = isTauri();
export const win = desktop ? getCurrentWindow() : null;
export const day = (d = new Date()) =>
  new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const defaults = {
  welcome: true,
  width: 460,
  offset: 0,
  opacity: 94,
  hover: true,
  hide: true,
  hidden: [] as string[],
  note: "",
  zone: "Asia/Tokyo",
  city: "",
  repo: "",
  site: "",
  files: [] as string[],
  timer: { mode: "Focus", length: 1500, left: 1500, end: 0 },
  tasks: [] as { date: string; text: string; done: boolean; id: number }[],
  reminders: [] as { time: number; text: string }[],
  alerts: [] as string[],
  active: {} as Record<string, number>,
  tracking: false,
  github: "",
};
export type Model = typeof defaults;
export async function load(): Promise<Model> {
  return {
    ...defaults,
    ...JSON.parse(
      desktop ? await invoke<string>("state") : localStorage.orbDesktop || "{}",
    ),
  };
}
let queue = Promise.resolve();
export function save(data: Model) {
  const content = JSON.stringify(data);
  queue = queue
    .catch(() => {})
    .then(async () => {
      if (desktop) await invoke("state", { content });
      else localStorage.orbDesktop = content;
    });
  return queue;
}
export async function position(width: number, offset: number, open: boolean) {
  if (!win) return;
  const m = await primaryMonitor();
  if (!m) throw Error("Display unavailable");
  const scale = m.scaleFactor;
  const w = Math.min(m.size.width, Math.round((open ? width : 244) * scale));
  const h = Math.min(m.size.height - 16, Math.round((open ? 552 : 60) * scale));
  await win.setSize(new PhysicalSize(w, h));
  await win.setPosition(
    new PhysicalPosition(
      m.position.x + Math.round(((m.size.width - w) * (offset + 100)) / 200),
      m.position.y + Math.round(6 * scale),
    ),
  );
}
export function countdown(t: Model["timer"], now: number) {
  const seconds = t.end ? Math.max(0, Math.ceil((t.end - now) / 1000)) : t.left;
  return {
    seconds,
    label: [Math.floor(seconds / 60), seconds % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":"),
  };
}
export type Sample = {
  cpu: number;
  ram: number;
  total: number;
  down: number;
  up: number;
  active: boolean;
  battery: number | null;
};
