export const clamp = (v) => Math.min(1, Math.max(0, v));
export function ease(t, a, b) {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}
