export type EaseFn = (t: number) => number;

export function cubicBezier(x1: number, y1: number, x2: number, y2: number): EaseFn {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;
  const sampleDerivX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;

  const solveCurveX = (x: number) => {
    let t2 = x;
    for (let i = 0; i < 8; i++) {
      const x2Est = sampleX(t2) - x;
      if (Math.abs(x2Est) < 1e-6) return t2;
      const d2 = sampleDerivX(t2);
      if (Math.abs(d2) < 1e-6) break;
      t2 -= x2Est / d2;
    }
    let t0 = 0;
    let t1 = 1;
    t2 = x;
    while (t0 < t1) {
      const x2Est = sampleX(t2);
      if (Math.abs(x2Est - x) < 1e-6) return t2;
      if (x > x2Est) t0 = t2;
      else t1 = t2;
      t2 = (t1 - t0) * 0.5 + t0;
      if (t1 - t0 < 1e-6) break;
    }
    return t2;
  };

  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return sampleY(solveCurveX(t));
  };
}

export const E_INTRO = cubicBezier(0.5, 0, 0, 1);
export const EJ = cubicBezier(0.3, 0, 0.05, 1);
export const EP = cubicBezier(0.3, 0, 0.15, 1);
export const EF = cubicBezier(0.25, 0.1, 0.25, 1);
export const EY = cubicBezier(0.5, 0, 0.1, 1);

export interface SegmentSpec {
  to: number;
  delay?: number;
  dur: number;
  ease: EaseFn;
}

interface ActiveSegment {
  from: number;
  to: number;
  startTime: number;
  endTime: number;
  dur: number;
  ease: EaseFn;
}

export class Channel {
  val: number;
  private queue: ActiveSegment[] = [];

  constructor(initial: number) {
    this.val = initial;
  }

  get active(): boolean {
    return this.queue.length > 0;
  }

  eval(now: number): number {
    while (this.queue.length > 0) {
      const seg = this.queue[0];
      if (now < seg.startTime) {
        this.val = seg.from;
        return this.val;
      }
      if (now >= seg.endTime || seg.dur <= 0) {
        this.val = seg.to;
        this.queue.shift();
        continue;
      }
      const p = (now - seg.startTime) / seg.dur;
      this.val = seg.from + (seg.to - seg.from) * seg.ease(p);
      return this.val;
    }
    return this.val;
  }

  snap(target: number): void {
    this.queue.length = 0;
    this.val = target;
  }

  to(segments: SegmentSpec | SegmentSpec[], now: number, instant = false): void {
    const list = Array.isArray(segments) ? segments : [segments];
    this.eval(now);
    if (instant) {
      const last = list[list.length - 1];
      this.snap(last.to);
      return;
    }
    this.queue.length = 0;
    let cursorTime = now;
    let cursorVal = this.val;
    for (const s of list) {
      const delay = s.delay ?? 0;
      const startTime = cursorTime + delay;
      const endTime = startTime + s.dur;
      this.queue.push({
        from: cursorVal,
        to: s.to,
        startTime,
        endTime,
        dur: s.dur,
        ease: s.ease,
      });
      cursorTime = endTime;
      cursorVal = s.to;
    }
  }
}
