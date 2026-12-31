const $ = (selector) => document.querySelector(selector);
const pill = $("#pill"),
  panel = $("#panel");
function expand(open) {
  pill.classList.toggle("open", open);
  panel.hidden = !open;
  $("#expand").setAttribute("aria-expanded", String(open));
  $("#hint").hidden = open;
}
$("#expand").onclick = () => expand(panel.hidden);
$("#try").onclick = () => {
  expand(true);
  pill.scrollIntoView({ block: "center" });
  $("#play").focus({ preventScroll: true });
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !panel.hidden) {
    expand(false);
    $("#expand").focus();
  }
});
let remaining = 1500,
  deadline = 0;
function render() {
  if (deadline) {
    remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (!remaining) deadline = 0;
  }
  const duration = [Math.floor(remaining / 60), remaining % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  $("strong").textContent = duration;
  $("time").textContent =
    remaining < 1500 || deadline
      ? duration
      : new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
  $("#play").textContent = deadline ? "Ⅱ" : "▶";
  $("#play").setAttribute(
    "aria-label",
    deadline ? "Pause timer" : "Start timer",
  );
  $("#timer small").textContent = !remaining
    ? "Complete"
    : deadline
      ? "Focusing"
      : "Focus";
}
$("#play").onclick = () => {
  deadline = deadline ? 0 : Date.now() + (remaining || 1500) * 1000;
  render();
};
$("#reset").onclick = () => {
  deadline = 0;
  remaining = 1500;
  render();
};
render();
setInterval(render, 1000);
$("form").onsubmit = (event) => {
  event.preventDefault();
  const input = $("form input");
  if (!input.value.trim()) return;
  const row = document.createElement("label");
  const check = document.createElement("input");
  check.type = "checkbox";
  row.append(check, input.value.trim());
  $("#list").prepend(row);
  $("#list").scrollTop = 0;
  input.value = "";
};
// Layered contour lines along the lower edge of the hero.
function landscape() {
  const canvas = $("canvas"),
    ctx = canvas.getContext("2d");
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    scale = Math.min(devicePixelRatio, 2);
  canvas.width = w * scale;
  canvas.height = h * scale;
  ctx.scale(scale, scale);
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 100; i++) {
      const t = i / 100;
      ctx.beginPath();
      for (let x = 0; x <= w + 4; x += 4) {
        const u = x / w;
        const wave = Math.cos(u * 7 + layer * 1.3 - t * 2.7);
        const y =
          h *
          (0.66 +
            layer * 0.16 +
            t * 0.54 -
            wave * 0.16 -
            Math.pow(2 * u - 1, 2) * 0.39);
        ctx.lineTo(x, y);
      }
      if (i === 0) {
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#fff");
        g.addColorStop(1, ["#bec4cd", "#e3e6eb", "#a4abb6"][layer]);
        ctx.fillStyle = g;
        ctx.fill();
      } else {
        ctx.strokeStyle = "rgba(50,58,70," + 0.24 * (1 - t) + ")";
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    }
  }
}
landscape();
window.addEventListener("resize", landscape);
