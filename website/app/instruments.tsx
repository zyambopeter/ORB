import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function Revenue({ amount }: { amount: number }) {
  const label = useRef<HTMLSpanElement>(null);
  const visible = useInView(label);
  const reduced = useReducedMotion();
  const current = useRef(0);
  useEffect(() => {
    const el = label.current;
    if (!visible || !el) return;
    const update = (v: number) => {
      current.current = v;
      el.textContent = dollars.format(Math.round(v));
    };
    if (reduced || current.current === amount) {
      update(amount);
      return;
    }
    const animation = animate(current.current, amount, {
      duration: 0.7,
      ease: "easeOut",
      onUpdate: update,
    });
    return () => animation.stop();
  }, [amount, visible, reduced]);
  return (
    <strong>
      <span className="sr-only">{dollars.format(amount)}</span>
      <span aria-hidden ref={label}>
        {dollars.format(amount)}
      </span>
    </strong>
  );
}

export function Countdown({
  seconds,
  children,
}: {
  seconds: number;
  children: React.ReactNode;
}) {
  return (
    <strong className="countdown">
      <svg
        aria-hidden
        viewBox="0 0 32 32"
        width="28"
        height="28"
        fill="none"
        strokeWidth="3"
      >
        <circle cx="16" cy="16" r="13" stroke="#ffffff30" />
        <circle
          cx="16"
          cy="16"
          r="13"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={1 - seconds / 1500}
          strokeLinecap="round"
          stroke="#ffac86"
        />
      </svg>
      {children}
    </strong>
  );
}
