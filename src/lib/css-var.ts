/** Read a design-token colour (e.g. "--primary") at runtime for canvas/map/3D drawing. */
export function cssVar(name: string, fallback = "#00D9FF") {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/** Resolve any CSS colour (incl. oklch) to an rgb() string usable by three.js / canvas. */
export function resolveColor(name: string, fallback = "#00D9FF") {
  if (typeof document === "undefined") return fallback;
  const raw = cssVar(name, fallback);
  const c = document.createElement("canvas").getContext("2d");
  if (!c) return fallback;
  c.fillStyle = fallback;
  c.fillStyle = raw;
  return c.fillStyle as string;
}
