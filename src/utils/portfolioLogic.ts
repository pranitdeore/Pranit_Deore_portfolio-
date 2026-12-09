export interface SpinState {
  from: number;
  target: number;
  started: number;
  speed: number;
  fastFor: number;
  coastFor: number;
}

export interface SpinStepResult {
  angle: number;
  speed: number;
  finished: boolean;
}

export function computeWordmarkSpin(state: SpinState | null, now: number): SpinStepResult {
  if (!state) {
    return { angle: 0, speed: 0, finished: true };
  }
  const elapsed = Math.max(0, now - state.started);
  if (elapsed < state.fastFor) {
    return {
      angle: state.from + state.speed * elapsed,
      speed: state.speed,
      finished: false,
    };
  }
  const t = Math.min(1, (elapsed - state.fastFor) / state.coastFor);
  const coastDistance = (state.speed * state.coastFor) / 2;
  return {
    angle: state.from + state.speed * state.fastFor + coastDistance * (2 * t - t * t),
    speed: state.speed * (1 - t),
    finished: t === 1,
  };
}

export function wrapCodeLinesForCanvas(
  code: string,
  maxWidth: number,
  measureWidth: (text: string) => number
): string[] {
  if (maxWidth <= 0) return [];
  return code.split('\n').flatMap((line) => {
    const out: string[] = [];
    let indented = false;
    let remaining = line;
    while (remaining && measureWidth(`${indented ? '  ' : ''}${remaining}`) > maxWidth) {
      const prefix = indented ? '  ' : '';
      let cut = remaining.length;
      while (cut > 1 && measureWidth(prefix + remaining.slice(0, cut)) > maxWidth) {
        cut--;
      }
      const lastSpace = remaining.lastIndexOf(' ', cut);
      if (lastSpace > cut / 2) {
        cut = lastSpace;
      }
      out.push(prefix + remaining.slice(0, cut));
      remaining = remaining.slice(cut).trimStart();
      indented = true;
    }
    return [...out, `${indented && remaining ? '  ' : ''}${remaining}`];
  });
}

export interface Point2D {
  x: number;
  y: number;
}

export function buildExperienceRoadmapPath(points: Point2D[], isCompact: boolean): string {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    if (isCompact) {
      const midY = (prev.y + curr.y) / 2;
      d += ` C ${prev.x + 28} ${midY}, ${curr.x - 20} ${midY}, ${curr.x} ${curr.y}`;
    } else {
      const midX = (prev.x + curr.x) / 2;
      d += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`;
    }
  }
  return d;
}

export interface ContactDraftInput {
  name: string;
  email: string;
  project: string;
}

export function buildMailtoDraftUrl(input: ContactDraftInput): string {
  const name = input.name.trim();
  const email = input.email.trim();
  const project = input.project.trim();
  if (!name || !email || !project) {
    return '';
  }
  const body = `Name: ${name}\nEmail: ${email}\n\n${project}`;
  return `mailto:pranitdeore09@gmail.com?subject=${encodeURIComponent('Portfolio inquiry')}&body=${encodeURIComponent(body)}`;
}

export function pseudoRandomHash(seed: number): number {
  const x = Math.sin(127.1 * seed + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export interface CrowdPedestrian {
  cell: number;
  layer: number;
  h: number;
  w: number;
  baseline: number;
  speed: number;
  phase: number;
  direction: 1 | -1;
}

export function createCrowdPedestrians(
  sceneWidth: number,
  sceneHeight: number,
  portraitHeight: number
): CrowdPedestrian[] {
  const isWide = sceneWidth >= 600;
  const scaleFactor = Math.min(1, portraitHeight / 310);
  const ratio = sceneWidth / (1440 * scaleFactor);
  const counts: [number, number] = isWide
    ? [25, 16]
    : [Math.max(9, Math.round(25 * ratio)), Math.max(6, Math.round(16 * ratio))];
  const total = counts[0] + counts[1];

  return Array.from({ length: total }, (_, idx) => {
    const row = idx < counts[0] ? 0 : 1;
    const rowIndex = idx - (row === 0 ? 0 : counts[0]);
    const rowCount = counts[row];
    const h =
      (row === 1
        ? 250 + 30 * pseudoRandomHash(idx + 8)
        : 170 + 35 * pseudoRandomHash(idx + 8)) * scaleFactor;
    const baseline =
      row === 0
        ? sceneHeight - portraitHeight - 12 + 24 * pseudoRandomHash(idx + 4)
        : sceneHeight - h + 30 * scaleFactor + 15 * pseudoRandomHash(idx + 4);
    const cell = (37 * Math.floor((105 * idx) / total)) % 105;
    const speed = [0.7, 1.05][row] * (0.88 + 0.24 * pseudoRandomHash(idx + 97));
    return {
      cell,
      layer: Number(row > 0 || rowIndex % 3 === 0),
      h,
      w: 0.8 * h,
      baseline,
      speed,
      phase: (rowIndex + 0.85 * pseudoRandomHash(idx + 41)) / rowCount,
      direction: (row === 1 ? -1 : 1) as 1 | -1,
    };
  }).sort((a, b) => a.baseline - b.baseline);
}

export interface PendulumGeometry {
  pivotX: number;
  pivotY: number;
  armLength: number;
  maxAngle: number;
  topX: number;
  bottomX: number;
  topPct: number;
  bottomPct: number;
  badgeX: number;
  badgeY: number;
  angleDeg: number;
}

export function computePendulumGeometry(
  width: number,
  height: number,
  angleRad: number
): PendulumGeometry {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const pivotX = safeW * 0.5;
  const pivotY = -safeH * 0.6;
  const armLength = safeH * 1.14;
  const maxReach = Math.min(safeW * 0.42, safeW * 0.5 - 36);
  const ratio = Math.max(0.18, Math.min(0.92, maxReach / armLength));
  const maxAngle = Math.min(0.52, Math.asin(ratio));
  const theta = Math.max(-0.95, Math.min(0.95, angleRad));
  const tanTheta = Math.tan(theta);

  const topX = pivotX + (0 - pivotY) * tanTheta;
  const bottomX = pivotX + (safeH - pivotY) * tanTheta;
  const badgeX = pivotX + armLength * Math.sin(theta);
  const badgeY = pivotY + armLength * Math.cos(theta);

  return {
    pivotX,
    pivotY,
    armLength,
    maxAngle,
    topX,
    bottomX,
    topPct: (topX / safeW) * 100,
    bottomPct: (bottomX / safeW) * 100,
    badgeX,
    badgeY,
    angleDeg: (theta * 180) / Math.PI,
  };
}

export const MUSIC_LOOP_START_SEC = 18;
export const MUSIC_LOOP_END_SEC = 120;

export function getLoopSeekTime(
  currentTime: number,
  startSec = MUSIC_LOOP_START_SEC,
  endSec = MUSIC_LOOP_END_SEC
): number | null {
  if (!Number.isFinite(currentTime) || currentTime < startSec || currentTime >= endSec) {
    return startSec;
  }
  return null;
}
