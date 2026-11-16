/** Pure physics helpers for the traffic-safety lab. Units: metres, seconds, km/h. */

export const G = 9.81;
export const FRICTION = { dry: 0.7, wet: 0.4, gravel: 0.35 } as const;
export type Surface = keyof typeof FRICTION;

export function kmhToMs(kmh: number) {
  return kmh / 3.6;
}

/** Reaction distance, braking distance and total stopping distance. */
export function stoppingBreakdown(kmh: number, reactionS: number, surface: Surface) {
  const v = kmhToMs(kmh);
  const reaction = v * reactionS;
  const braking = (v * v) / (2 * FRICTION[surface] * G);
  return { reaction, braking, total: reaction + braking };
}

/** Speed (km/h) at which the vehicle hits an obstacle `distance` metres ahead, 0 if it stops in time. */
export function impactSpeed(kmh: number, reactionS: number, surface: Surface, distance: number) {
  const v = kmhToMs(kmh);
  const afterReaction = distance - v * reactionS;
  if (afterReaction <= 0) return kmh;
  const v2 = v * v - 2 * FRICTION[surface] * G * afterReaction;
  return v2 <= 0 ? 0 : Math.sqrt(v2) * 3.6;
}

/**
 * Truck blind zones in the truck's frame: x forward (cab front at x = 0, body extends to -length),
 * y to the right (+) / left (-). Returns the zone a point is in, or null when visible.
 */
export const TRUCK = { length: 9, width: 2.5 };
export type BlindZone = "front" | "right" | "left" | "rear";

export function blindZoneAt(x: number, y: number): BlindZone | null {
  const hw = TRUCK.width / 2;
  // directly in front of the cab, low and close
  if (x >= 0 && x <= 2 && Math.abs(y) <= hw + 0.3) return "front";
  // right side: the big one, from cab to rear wheels, up to ~3.5 m out
  if (y > hw && y <= hw + 3.5 && x <= 1 && x >= -TRUCK.length + 1) return "right";
  // left side, narrow strip next to the cab
  if (y < -hw && y >= -hw - 1.5 && x <= 0.5 && x >= -3.5) return "left";
  // behind the truck
  if (x < -TRUCK.length && x >= -TRUCK.length - 6 && Math.abs(y) <= hw + 0.5) return "rear";
  return null;
}

/** Time (s) a pedestrian needs to cross a road of `widthM` at `walkMs` m/s plus a safety start delay. */
export function crossingTime(widthM: number, walkMs: number, startDelayS = 1) {
  return startDelayS + widthM / walkMs;
}

/** Time (s) until a vehicle `distanceM` away at `kmh` reaches the crossing. */
export function arrivalTime(distanceM: number, kmh: number) {
  const v = kmhToMs(kmh);
  return v <= 0 ? Infinity : distanceM / v;
}

/** Safety margin we require between finishing the crossing and the vehicle arriving. */
export const CROSSING_MARGIN_S = 3;

export function crossingVerdict(widthM: number, walkMs: number, distanceM: number, kmh: number) {
  const need = crossingTime(widthM, walkMs);
  const have = arrivalTime(distanceM, kmh);
  const margin = have - need;
  return { need, have, margin, safe: margin >= CROSSING_MARGIN_S, tight: margin >= 0 && margin < CROSSING_MARGIN_S };
}
