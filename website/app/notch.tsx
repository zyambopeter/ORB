import { useState, useEffect, useRef } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";
import { base, Windows } from "./island";

export function Notch() {
  const [menu, setMenu] = useState(false);
  const [dark, setDark] = useState(false);
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  function theme(value: boolean) {
    document.documentElement.classList.toggle("orb-dark", value);
    setDark(value);
  }
  useEffect(() => {
    try {
      theme(localStorage.getItem("orb-theme") === "dark");
    } catch {
      /* Storage is optional. */
    }
  }, []);
  useEffect(() => {
    if (!menu) return;
    header.current
      ?.querySelector<HTMLAnchorElement>("nav a")
      ?.focus({ preventScroll: true });
    const close = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setMenu(false);
    };
    const wide = matchMedia("(min-width: 420px)");
    const reset = () => setMenu(false);
    wide.addEventListener("change", reset);
    document.addEventListener("pointerdown", close);
    return () => {
      wide.removeEventListener("change", reset);
      document.removeEventListener("pointerdown", close);
    };
  }, [menu]);
  return (
    <div className="notch-space">
      <header
        className="notch"
        ref={header}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
            setMenu(false);
        }}
        onKeyDown={(e) => {
          if (menu && e.key === "Escape") {
            setMenu(false);
            trigger.current?.focus();
          }
        }}
      >
        <a
          href="#top"
          aria-label="ORB home"
          className="notch-logo"
          onClick={() => setMenu(false)}
        >
          <img src={base + "/orb.svg"} width="22" height="22" alt="" />
        </a>
        <button
          className="notch-menu"
          aria-label="Menu"
          aria-controls="notch-links"
          aria-expanded={menu}
          ref={trigger}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X size={17} /> : <Menu size={17} />}
        </button>
        <nav
          id="notch-links"
          aria-label="Main"
          data-open={menu}
          onClick={() => setMenu(false)}
        >
          {["Overview", "Features", "Pricing", "FAQ"].map((label, i) => (
            <a key={label} href={i ? "#" + label.toLowerCase() : "#top"}>
              {label}
            </a>
          ))}
        </nav>
        <button
          className="notch-theme"
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={() => {
            setMenu(false);
            theme(!dark);
            try {
              localStorage.setItem("orb-theme", dark ? "light" : "dark");
            } catch {
              /* Keep the current tab's choice. */
            }
          }}
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <a
          href="#download"
          className="cta notch-get"
          onClick={() => setMenu(false)}
        >
          <Windows />
          Get ORB
        </a>
      </header>
    </div>
  );
}
