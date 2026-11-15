/**
 * Pure traffic simulation for a 4-way signalised rural intersection.
 * No React / three.js imports: the scene only draws this state.
 *
 * Coordinates: x = east, z = south, y = up. Right-hand traffic.
 */

export type LaneId = "E" | "W" | "N" | "S"; // direction of travel
export type Axis = "EW" | "NS";
export type LightColor = "green" | "yellow" | "red";
export type VehicleKind = "car" | "taxi" | "van" | "truck" | "delivery" | "moto" | "bike";
export type ScenarioId = "normal" | "red-light" | "blind-spot" | "school-crossing";

export const ROAD = {
  laneOffset: 1.8,
  halfWidth: 3.6,
  stopDist: 8.2, // distance from centre to stop line
  crosswalkDist: 6.2, // centre of the crosswalk from intersection centre
  spawn: 70, // vehicles spawn this far before the centre
  despawn: 75,
};

export const FEEL = {
  ACCEL: 2.2, // m/s²
  BRAKE: 4.5, // comfortable braking m/s²
  MIN_GAP: 2.2, // m
  HEADWAY: 1.2, // s
  PED_SPEED: 1.3, // m/s
};

export const PHASES: { ns: LightColor; ew: LightColor; dur: number }[] = [
  { ns: "green", ew: "red", dur: 12 },
  { ns: "yellow", ew: "red", dur: 3 },
  { ns: "red", ew: "red", dur: 1.5 },
  { ns: "red", ew: "green", dur: 12 },
  { ns: "red", ew: "yellow", dur: 3 },
  { ns: "red", ew: "red", dur: 1.5 },
];
export const CYCLE = PHASES.reduce((a, p) => a + p.dur, 0);

export const KIND_SPEC: Record<VehicleKind, { length: number; width: number; maxSpeed: number }> = {
  car: { length: 4.4, width: 1.8, maxSpeed: 11 },
  taxi: { length: 4.4, width: 1.8, maxSpeed: 11 },
  van: { length: 4.8, width: 2, maxSpeed: 10 },
  delivery: { length: 5.2, width: 2.1, maxSpeed: 9.5 },
  truck: { length: 7.5, width: 2.4, maxSpeed: 9 },
  moto: { length: 1.9, width: 0.7, maxSpeed: 10 },
  bike: { length: 1.7, width: 0.6, maxSpeed: 4.5 },
};

export type Vehicle = {
  id: number;
  kind: VehicleKind;
  lane: LaneId;
  /** distance travelled along the lane; centre of the intersection is at s = ROAD.spawn */
  s: number;
  speed: number;
  maxSpeed: number;
  length: number;
  /** lateral shift inside the lane (two-wheelers ride nearer the kerb) */
  lateral: number;
  runsRed: boolean;
  colorIndex: number;
  flagged: boolean;
  countedStop: boolean;
};

export type Pedestrian = {
  id: number;
  /** which road the pedestrian crosses */
  crosses: Axis;
  /** crosswalk arm: -1 (west / north side) or +1 */
  arm: -1 | 1;
  /** progress across the road 0..1 */
  t: number;
  dir: 1 | -1;
  waiting: boolean;
  child: boolean;
};

export type SimEvent = { t: number; kind: "violation" | "near-miss" | "info"; message: string };

export type SimState = {
  time: number;
  scenario: ScenarioId;
  vehicles: Vehicle[];
  pedestrians: Pedestrian[];
  events: SimEvent[];
  nextId: number;
  spawnTimers: Record<LaneId, number>;
  rng: number;
  stats: { passed: number; stoppedAtRed: number; violations: number };
};

export const AXIS_OF: Record<LaneId, Axis> = { E: "EW", W: "EW", N: "NS", S: "NS" };

export function lightAt(time: number): { ns: LightColor; ew: LightColor; phaseIndex: number; remaining: number } {
  let t = ((time % CYCLE) + CYCLE) % CYCLE;
  for (let i = 0; i < PHASES.length; i++) {
    const p = PHASES[i]!;
    if (t < p.dur) return { ns: p.ns, ew: p.ew, phaseIndex: i, remaining: p.dur - t };
    t -= p.dur;
  }
  return { ns: "red", ew: "red", phaseIndex: 0, remaining: 0 };
}

export function lightFor(lane: LaneId, time: number): LightColor {
  const l = lightAt(time);
  return AXIS_OF[lane] === "NS" ? l.ns : l.ew;
}

/** Stopping distance on a dry road: reaction distance + braking distance. */
export function stoppingDistance(speed: number, reactionS: number, decel: number) {
  return speed * reactionS + (speed * speed) / (2 * decel);
}

function rand(state: SimState) {
  // mulberry32 — deterministic so tests and replays are stable
  state.rng = (state.rng + 0x6d2b79f5) | 0;
  let t = state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function createSim(scenario: ScenarioId, seed = 7): SimState {
  const s: SimState = {
    time: scenario === "red-light" ? 18 : 0,
    scenario,
    vehicles: [],
    pedestrians: [],
    events: [],
    nextId: 1,
    spawnTimers: { E: 0.5, W: 2, N: 1, S: 3 },
    rng: seed,
    stats: { passed: 0, stoppedAtRed: 0, violations: 0 },
  };
  const pedCount = scenario === "school-crossing" ? 8 : 3;
  for (let i = 0; i < pedCount; i++) {
    s.pedestrians.push({
      id: s.nextId++,
      crosses: i % 2 === 0 ? "EW" : "NS",
      arm: i % 4 < 2 ? -1 : 1,
      t: i % 3 === 0 ? 0 : 1,
      dir: i % 3 === 0 ? 1 : -1,
      waiting: true,
      child: scenario === "school-crossing" || i === 0,
    });
  }
  if (scenario === "blind-spot") {
    // a truck waiting at the red light with a cyclist alongside, inside the right-side blind zone
    s.time = 15.5; // EW red
    s.vehicles.push(makeVehicle(s, "E", "truck", ROAD.spawn - ROAD.stopDist - 3.75, 0));
    const bike = makeVehicle(s, "E", "bike", ROAD.spawn - ROAD.stopDist - 4.5, 0);
    bike.lateral = 1.55;
    bike.flagged = true;
    s.vehicles.push(bike);
  }
  return s;
}

function makeVehicle(s: SimState, lane: LaneId, kind: VehicleKind, at = 0, speed?: number): Vehicle {
  const spec = KIND_SPEC[kind];
  const two = kind === "moto" || kind === "bike";
  return {
    id: s.nextId++,
    kind,
    lane,
    s: at,
    speed: speed ?? spec.maxSpeed * 0.8,
    maxSpeed: spec.maxSpeed * (0.9 + rand(s) * 0.2),
    length: spec.length,
    lateral: two ? 0.9 + rand(s) * 0.4 : 0,
    runsRed: false,
    colorIndex: Math.floor(rand(s) * 6),
    flagged: false,
    countedStop: false,
  };
}

const MIX: VehicleKind[] = ["moto", "moto", "moto", "moto", "car", "moto", "bike", "taxi", "moto", "van", "delivery", "truck", "moto", "car"];

function trySpawn(s: SimState, lane: LaneId) {
  const last = s.vehicles.filter((v) => v.lane === lane).sort((a, b) => a.s - b.s)[0];
  if (last && last.s - last.length / 2 < 8) return false;
  const kind = MIX[Math.floor(rand(s) * MIX.length)]!;
  const v = makeVehicle(s, lane, kind, 0);
  if (s.scenario === "red-light" && lane === "W" && !s.vehicles.some((x) => x.runsRed) && kind === "moto") {
    v.runsRed = true;
    v.flagged = true;
    v.maxSpeed = 12;
  }
  s.vehicles.push(v);
  return true;
}

export function frontOf(v: Vehicle) {
  return v.s + v.length / 2;
}

/** Advance the simulation by dt seconds. */
export function step(s: SimState, dtIn: number) {
  const dt = Math.min(dtIn, 0.1);
  s.time += dt;
  const stopS = ROAD.spawn - ROAD.stopDist;

  // spawning
  for (const lane of ["E", "W", "N", "S"] as LaneId[]) {
    s.spawnTimers[lane] -= dt;
    if (s.spawnTimers[lane] <= 0) {
      const spawned = trySpawn(s, lane);
      s.spawnTimers[lane] = spawned ? 2.2 + rand(s) * 3.5 : 0.5;
    }
  }

  const byLane: Record<LaneId, Vehicle[]> = { E: [], W: [], N: [], S: [] };
  for (const v of s.vehicles) byLane[v.lane].push(v);
  for (const lane of Object.keys(byLane) as LaneId[]) byLane[lane].sort((a, b) => b.s - a.s); // leader first

  const pedsOnRoad = (axis: Axis) => s.pedestrians.some((p) => p.crosses === axis && !p.waiting && p.t > 0.02 && p.t < 0.98);

  for (const lane of Object.keys(byLane) as LaneId[]) {
    const list = byLane[lane];
    for (let i = 0; i < list.length; i++) {
      const v = list[i]!;
      const leader = i > 0 ? list[i - 1]! : null;
      let target = v.maxSpeed;

      // car following
      if (leader) {
        const gap = leader.s - leader.length / 2 - frontOf(v);
        const desired = FEEL.MIN_GAP + v.speed * FEEL.HEADWAY;
        if (gap < desired) target = Math.min(target, Math.max(0, leader.speed * (gap / desired) - 0.5));
        if (gap < FEEL.MIN_GAP * 0.6) target = 0;
      }

      // signal
      const color = lightFor(lane, s.time);
      const toStop = stopS - frontOf(v);
      const blockedByPeds = pedsOnRoad(AXIS_OF[lane] === "EW" ? "NS" : "EW") && toStop > -1 && toStop < 6;
      if (toStop > -0.5 && !v.runsRed) {
        const need = (v.speed * v.speed) / (2 * Math.max(toStop, 0.1));
        const mustStop = color === "red" || (color === "yellow" && need < FEEL.BRAKE * 1.2);
        if (mustStop && toStop < 40) {
          const allowed = Math.sqrt(Math.max(0, 2 * FEEL.BRAKE * Math.max(toStop - 0.3, 0)));
          target = Math.min(target, allowed);
        }
      }
      if (blockedByPeds && !v.runsRed) target = Math.min(target, Math.sqrt(Math.max(0, 2 * FEEL.BRAKE * Math.max(toStop - 0.3, 0))));

      // blind-spot scenario: stay parked
      if (s.scenario === "blind-spot" && (v.kind === "truck" || v.flagged) && v.lane === "E" && frontOf(v) < stopS + 1) {
        if (lightFor("E", s.time) !== "green") target = 0;
      }

      // integrate
      if (target > v.speed) v.speed = Math.min(target, v.speed + FEEL.ACCEL * dt);
      else v.speed = Math.max(target, v.speed - FEEL.BRAKE * 1.6 * dt);
      const prevFront = frontOf(v);
      v.s += v.speed * dt;

      // events
      if (prevFront < stopS && frontOf(v) >= stopS) {
        if (color === "red") {
          s.stats.violations++;
          const crossGreen = lightFor(lane === "E" || lane === "W" ? "N" : "E", s.time) === "green";
          pushEvent(s, crossGreen ? "near-miss" : "violation", crossGreen
            ? `${kindLabel(v.kind)} vượt đèn đỏ khi hướng cắt ngang đang đèn xanh — nguy cơ va chạm cao!`
            : `${kindLabel(v.kind)} vượt đèn đỏ tại vạch dừng.`);
        } else s.stats.passed++;
      }
      if (v.speed < 0.05 && toStop > 0 && toStop < 3 && color === "red" && !v.countedStop) {
        v.countedStop = true; // count once
        s.stats.stoppedAtRed++;
      }
    }
  }

  s.vehicles = s.vehicles.filter((v) => v.s < ROAD.spawn + ROAD.despawn);
  if (s.scenario === "red-light" && !s.vehicles.some((v) => v.runsRed) && rand(s) < 0.002) {
    // allow a new violator occasionally so the lesson repeats
    const w = s.vehicles.find((v) => v.lane === "W" && v.kind === "moto" && frontOf(v) < stopS - 30);
    if (w) { w.runsRed = true; w.flagged = true; }
  }

  // pedestrians: cross the road whose traffic currently has red
  const l = lightAt(s.time);
  for (const p of s.pedestrians) {
    const roadLight = p.crosses === "EW" ? l.ew : l.ns;
    if (p.waiting) {
      if (roadLight === "red" && l.remaining > 5) p.waiting = false;
      continue;
    }
    const len = ROAD.halfWidth * 2 + 2;
    p.t += (p.dir * FEEL.PED_SPEED * (p.child ? 0.85 : 1) * dt) / len;
    if (p.t >= 1 || p.t <= 0) {
      p.t = Math.min(1, Math.max(0, p.t));
      p.dir = p.dir === 1 ? -1 : 1;
      p.waiting = true;
    }
  }

  if (s.events.length > 30) s.events.splice(0, s.events.length - 30);
}

function pushEvent(s: SimState, kind: SimEvent["kind"], message: string) {
  s.events.push({ t: s.time, kind, message });
}

export function kindLabel(k: VehicleKind) {
  return { car: "Ô tô", taxi: "Taxi", van: "Xe van", delivery: "Xe tải nhỏ", truck: "Xe tải", moto: "Xe máy", bike: "Xe đạp" }[k];
}

/** World pose of a vehicle: position and heading (radians around +y, 0 = facing +x). */
export function vehiclePose(v: Vehicle): { x: number; z: number; heading: number } {
  const d = v.s - ROAD.spawn; // negative before centre
  const off = ROAD.laneOffset + v.lateral;
  switch (v.lane) {
    case "E": return { x: d, z: off, heading: 0 };
    case "W": return { x: -d, z: -off, heading: Math.PI };
    case "S": return { x: -off, z: d, heading: -Math.PI / 2 };
    case "N": return { x: off, z: -d, heading: Math.PI / 2 };
  }
}

export function pedestrianPose(p: Pedestrian): { x: number; z: number; heading: number } {
  const span = ROAD.halfWidth + 1;
  const along = -span + p.t * span * 2;
  const c = ROAD.crosswalkDist * p.arm;
  if (p.crosses === "EW") return { x: c + (p.dir > 0 ? -0.5 : 0.5), z: along, heading: p.dir > 0 ? -Math.PI / 2 : Math.PI / 2 };
  return { x: along, z: c + (p.dir > 0 ? 0.5 : -0.5), heading: p.dir > 0 ? 0 : Math.PI };
}

export const SCENARIOS: Record<ScenarioId, { title: string; summary: string; lesson: string[]; question: { q: string; options: string[]; answer: number; explain: string } }> = {
  normal: {
    title: "Nút giao có đèn tín hiệu",
    summary: "Quan sát chu kỳ đèn: xanh – vàng – đỏ và cách các phương tiện dừng trước vạch.",
    lesson: [
      "Đèn đỏ: dừng trước vạch dừng.",
      "Đèn vàng: phải dừng trước vạch dừng; chỉ được đi tiếp nếu đã đi quá vạch dừng.",
      "Người đi bộ chỉ qua đường khi dòng xe trên đường đó đang dừng.",
    ],
    question: {
      q: "Đèn chuyển sang vàng khi xe của bạn còn cách vạch dừng một đoạn đủ để dừng an toàn. Bạn nên làm gì?",
      options: ["Tăng tốc để qua kịp", "Dừng lại trước vạch dừng", "Bấm còi và đi tiếp", "Rẽ phải để tránh đèn"],
      answer: 1,
      explain: "Đèn vàng báo hiệu phải dừng trước vạch dừng; chỉ đi tiếp khi đã đi quá vạch dừng.",
    },
  },
  "red-light": {
    title: "Hậu quả khi vượt đèn đỏ",
    summary: "Một xe máy (được đánh dấu) cố tình vượt đèn đỏ khi hướng cắt ngang đang đi.",
    lesson: [
      "Vượt đèn đỏ đặt xe vào đúng đường đi của dòng xe đang có đèn xanh.",
      "Các xe hướng xanh không kịp dự đoán: va chạm thường xảy ra ở giữa nút giao.",
      "Vài giây chờ đèn luôn rẻ hơn một vụ tai nạn.",
    ],
    question: {
      q: "Vì sao vượt đèn đỏ ở nút giao đặc biệt nguy hiểm?",
      options: [
        "Vì đường hẹp hơn",
        "Vì xe hướng cắt ngang đang được đi và không dự đoán bạn xuất hiện",
        "Vì đèn đỏ làm lóa mắt",
        "Không nguy hiểm nếu đi nhanh",
      ],
      answer: 1,
      explain: "Hướng cắt ngang đang có đèn xanh nên tài xế không chờ đợi bạn — đó là nguyên nhân của va chạm vuông góc.",
    },
  },
  "blind-spot": {
    title: "Điểm mù của xe tải",
    summary: "Xe tải dừng đèn đỏ; một bạn đi xe đạp đứng sát bên phải thân xe — vùng tài xế không nhìn thấy.",
    lesson: [
      "Xe tải có điểm mù lớn ở phía trước sát đầu xe, hai bên thân và phía sau.",
      "Không dừng, đỗ sát bên phải xe tải, nhất là khi xe chuẩn bị rẽ phải.",
      "Nếu bạn không nhìn thấy gương chiếu hậu của tài xế, tài xế cũng không nhìn thấy bạn.",
    ],
    question: {
      q: "Khi dừng đèn đỏ cạnh một xe tải, vị trí nào an toàn hơn cho người đi xe đạp?",
      options: ["Sát bên phải thân xe tải", "Ngay trước đầu xe tải", "Lùi lại phía sau, nơi tài xế nhìn thấy qua gương", "Giữa hai bánh xe tải"],
      answer: 2,
      explain: "Đứng lùi phía sau, ở vị trí nhìn thấy được gương chiếu hậu, giúp tài xế thấy bạn.",
    },
  },
  "school-crossing": {
    title: "Giờ tan trường",
    summary: "Nhiều học sinh qua đường cùng lúc. Các xe phải dừng nhường đường tại vạch kẻ đường.",
    lesson: [
      "Đi bộ qua đường tại vạch kẻ đường dành cho người đi bộ, khi đèn cho phép.",
      "Quan sát trái – phải – trái trước khi bước xuống lòng đường; không chạy, không đùa nghịch.",
      "Người lái xe phải giảm tốc độ và nhường đường cho người đi bộ tại nơi có vạch kẻ.",
    ],
    question: {
      q: "Khi qua đường trước cổng trường, em nên làm gì đầu tiên?",
      options: ["Chạy thật nhanh qua đường", "Dừng lại trên vỉa hè, quan sát hai phía", "Vừa đi vừa xem điện thoại", "Đi chéo cho nhanh"],
      answer: 1,
      explain: "Dừng trên vỉa hè và quan sát hai phía giúp em chọn thời điểm qua đường an toàn.",
    },
  },
};
