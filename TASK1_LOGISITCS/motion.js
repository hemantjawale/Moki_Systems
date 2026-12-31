export const clamp = (v) => Math.min(1, Math.max(0, v));
export function ease(t, a, b) {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}

// Road coordinates in model units, with the screen origin at its centre.
// The kingpin travels along a straight, a quarter circle and a straight.
export function route(t, aspect) {
  const r = 20;
  const bend = ease(t, 7.08, 7.4);
  const extent = clamp(aspect - 0.6);
  const initial = Math.max(23, 12.7 * aspect) + 3 + 12 * extent;
  const width =
    initial + (Math.max(46 + 36 * extent, 38 * aspect) - initial) * bend;
  const height = width / aspect;
  const follow = ease(t, 7.62, 8);
  const approach = 30 * (1 - ease(t, 7.08, 7.36));
  const distance =
    -26 - approach + 70 * ease(t, 7.08, 7.715) + height * 0.54 * follow;
  const angle = (clamp(distance / ((r * Math.PI) / 2)) * Math.PI) / 2;
  const trailing =
    (clamp((distance - 4.9) / ((r * Math.PI) / 2)) * Math.PI) / 2;
  // Keep the hitch in view until the junction is centred, including on portrait screens.
  const localX = -r + r * Math.sin(angle) + Math.min(0, distance);
  const focus = 3.04 - (11 + 4 * extent) * ease(t, 7.08, 7.36);
  const startX = (focus - localX) * (1 - ease(t, 7.32, 7.49));
  const pan = ease(t, 7.37, 7.74);
  const startY =
    -0.145 * height * bend -
    pan * (distance - (r * Math.PI) / 2 + r - 0.145 * height - 0.15 * height);
  const px = startX + localX;
  const py =
    startY +
    r * (1 - Math.cos(angle)) +
    Math.max(0, distance - (r * Math.PI) / 2);
  return { width, height, startX, startY, px, py, angle, trailing };
}
