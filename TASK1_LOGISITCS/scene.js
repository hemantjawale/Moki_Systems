import { ocean } from "./sea";
import * as T from "three";
import { container, group, shadow, spreader, stacker, truck } from "./models";
import { clamp, ease } from "./motion";
const half = Math.PI / 2;
export function createScene(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-12, 12, 8, -8, 0.1, 200);
  camera.position.z = 70;
  scene.add(new T.HemisphereLight(0xffffff, 0xd6d4d1, 1.87));
  const sun = new T.DirectionalLight(0xfffaf3, 2.35);
  sun.position.set(-5, 6, 3.7);
  scene.add(sun);
  const frame = group(scene),
    yard = group(frame);
  const base = group(yard, 5.4);
  container(base, 0, 0, 0x10265c);
  container(base, 2.57, 0, 0xd72315);
  shadow(base, 1.3, 0, 8, 19);
  const load = container(yard, 5.4, 2.6, 0xf4f0e5);
  const handler = stacker(yard),
    head = spreader(yard),
    lorry = truck(yard);
  const shadows = lorry.getObjectsByProperty("name", "shadow");
  let w, h, sea;
  return function render(t) {
    canvas.hidden = false;
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 2000 / w));
      renderer.setSize(w, h, false);
    }
    const step = (a, b) => ease(t, a, b);
    const advance = step(0.35, 1.35),
      turn = step(1.6, 2.8),
      lift = step(1.36, 1.83),
      drop = step(2.75, 3.38),
      leave = step(3.4, 4.38);
    const zoom = step(3.45, 4.85),
      overhead = step(6.1, 7),
      rotate = step(7, 7.95);
    const width =
      Math.max(23, (12.7 * w) / h) +
      zoom * (2 + 8 * clamp(w / h - 0.6)) +
      rotate * 42 * clamp(w / h - 0.6) -
      step(1.5, 2.8) * (1 - zoom) * 3 * clamp(1.5 - w / h);
    const height = (width * h) / w;
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
    const portrait = clamp((1.1 - w / h) * 1.55);
    const floor =
      0.846 +
      0.125 * step(0.1, 1.18) -
      0.53 * zoom -
      portrait * (0.09 + 0.225 * step(0.1, 1.18)) * (1 - zoom);
    const road = step(8.4, 9.55);
    for (const m of shadows) m.material.opacity = 1 - overhead;
    frame.position.y =
      height * ((0.5 - floor) * (1 - overhead) + road * 0.88) - 1.2 * overhead;
    frame.rotation.z = -half * rotate;
    yard.rotation.x = 0.006 + (half - 0.006) * overhead;
    const travel = -1.1 * turn + 2.2 * step(4.65, 6.85) - 1.1 * rotate;
    const x = 5.4 * (1 - turn) + travel;
    const bottom = 2.6 + 0.95 * lift - 2.35 * drop;
    base.position.x = 5.4 + 17 * step(1.8, 2.65);
    load.position.set(x, bottom, 0);
    load.rotation.y = half * (1 - turn);
    head.rotation.y = load.rotation.y;
    head.position.set(
      x - 4 * (1 - advance) - 24 * leave,
      bottom + 2.6 + 1.03 * (1 - advance) + step(3.38, 3.8) * 0.81,
      0,
    );
    const angle = turn * half;
    const reach = 7.25 - 0.3 * advance + turn;
    handler.g.rotation.y = -angle;
    handler.g.position.set(
      head.position.x - Math.cos(angle) * reach,
      0,
      -Math.sin(angle) * reach,
    );
    handler.reach(reach, head.position.y + 0.55);
    lorry.position.x = travel + 23 * (1 - step(2.08, 2.83));
    handler.g.visible = head.visible = t < 4.38;
    base.visible = t < 2.65;
    if (t < 9.55) renderer.render(scene, camera);
    if (t > 8.4) {
      sea ??= ocean(renderer);
      const offset = Math.round(h * (1 - road));
      renderer.setScissorTest(true);
      renderer.setScissor(0, 0, w, h - offset);
      renderer.setViewport(0, -offset, w, h);
      sea(t, w, h);
      renderer.setViewport(0, 0, w, h);
      renderer.setScissorTest(false);
    }
  };
}
