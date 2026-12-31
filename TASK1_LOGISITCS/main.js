import "@fontsource-variable/inter";
import "./style.css";
import { ease, clamp } from "./motion";
import { chapters } from "./chapters";

const find = (selector) => document.querySelector(selector);
const canvas = find("canvas");
const updatePanels = chapters();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const duration = 13;
const stops = [0, 5, 6, 8.15, 11.7, 12.26, 13];
const range = () =>
  Math.max(1, document.documentElement.scrollHeight - innerHeight);
const progress = () => clamp(scrollY / range()) * duration;
let time = progress(),
  pending,
  renderScene;

function go(t) {
  window.scrollTo({
    top: Math.round((range() * t) / duration),
    behavior: reduced.matches ? "instant" : "smooth",
  });
}
document
  .querySelectorAll("[data-go]")
  .forEach((button) => (button.onclick = () => go(+button.dataset.go)));
find("#next").onclick = () =>
  go(stops.find((stop) => stop > progress() + 0.1) ?? 0);

let lastFrame;
function draw(now = performance.now()) {
  const elapsed =
    lastFrame === undefined ? 16.67 : clamp((now - lastFrame) / 42) * 42;
  lastFrame = now;
  const target = progress();
  const still = reduced.matches || !renderScene;
  const chapter = [0, 4.35, 7.35, 9.4].filter(
    (start) => target >= start,
  ).length;
  time =
    still || Math.abs(target - time) < 0.002
      ? target
      : time + (target - time) * (1 - Math.exp(-elapsed / 76));
  const t = still
    ? [0, 0, target < 5.45 ? 5 : 6, 8.15, target < 12.58 ? 12.26 : 13][chapter]
    : time;
  if (still) {
    canvas.className = ["", "yard", "truck", "road-view", "ship"][chapter];
  } else {
    canvas.className = "";
    renderScene(t);
  }
  updatePanels(t);
  const footer = find("footer");
  footer.style.opacity = 1 - ease(t, 0.05, 0.8) + ease(t, 4, 4.7);
  footer.inert = Number(footer.style.opacity) < 0.1;
  find("#hero").style.transform = "translateY(" + -t * 51 + "%)";
  find("header").style.transform = "translateY(" + -t * 220 + "%)";
  find("header").inert = t > 0.5;
  find("#progress b").textContent = "0" + chapter;
  find("em").style.transform =
    "scaleX(" + (0.05 + (0.95 * time) / duration) + ")";
  find("#next span").textContent =
    target > 12.89 ? "Back to top" : "Scroll to explore";
  find("i").textContent = target > 12.89 ? "↑" : "↓";
  const final = find("#final");
  const cards = find("#benefits");
  const enter = ease(t, 11.78, 12.21),
    depart = ease(t, 12.34, 12.75);
  cards.style.opacity = enter * (1 - depart);
  cards.style.transform =
    "translateY(" + (85 * (1 - enter) - 88 * depart) + "%)";
  const fade = ease(t, 12.6, 12.97);
  final.style.opacity = fade;
  final.inert = fade < 0.5;
  final.style.pointerEvents = fade < 0.5 ? "none" : "auto";
  final.style.transform = "translateY(" + (1 - fade) * 24 + "%)";
  if (time === target) lastFrame = undefined;
  pending = time !== target ? requestAnimationFrame(draw) : null;
}
function schedule() {
  if (!pending) pending = requestAnimationFrame(draw);
}
async function initialize() {
  if (
    !reduced.matches &&
    !renderScene &&
    canvas.getContext("webgl2", { alpha: true, antialias: true })
  ) {
    const { createScene } = await import("./scene");
    renderScene = createScene(canvas);
  }
  if (reduced.matches && renderScene) {
    const gl = canvas.getContext("webgl2");
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  schedule();
}
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", schedule);
reduced.addEventListener("change", initialize);
draw();
initialize();
