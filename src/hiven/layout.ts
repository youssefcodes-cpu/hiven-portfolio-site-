import { HAND_R, INGREDIENTS, JAR_R } from './constants';

export interface JarKey {
  x: number;
  y: number;
  w: number;
}

export interface ChipLayout {
  id: string;
  x: number;
  y: number;
}

export interface LayoutMetrics {
  vw: number;
  vh: number;
  s: number;
  c: number;
  fl: number;
  ft: number;
  ul: number;
  ut: number;
  isPortrait: boolean;
  k0: JarKey;
  k1: JarKey;
  k2: JarKey;
  k4: JarKey;
  maxJarW: number;
  hw: number;
  hx0: number;
  handTop: number;
  chipSize: number;
  cn: number;
  cs: number;
  chips: Record<string, { x: number; y: number }>;
  rt: number;
  rh: number;
  rp: number;
  rg: number;
  rw: number | null;
  rowsLeft: number;
  rowsRight: number | null;
  rowsTop: number | null;
  th: number;
  tf: number;
  tb: number;
  ctaTop: number;
  wordmarkWidth: number;
}

export function computeLayout(
  vw: number,
  vh: number,
  navBottom: number,
  lowestChipBottom?: number,
): LayoutMetrics {
  const s = Math.max(vw / 1440, vh / 900);
  const c = Math.min(vw / 1440, vh / 900);
  const fl = (vw - 1440 * s) / 2;
  const ft = (vh - 900 * s) / 2;
  const ul = (vw - 1440 * c) / 2;
  const ut = (vh - 900 * c) / 2;

  const F = (x: number, y: number, w: number): JarKey => ({
    x: fl + x * s,
    y: ft + y * s,
    w: w * s,
  });

  const U = (x: number, y: number, w: number): JarKey => ({
    x: ul + x * c,
    y: ut + y * c,
    w: w * c,
  });

  const isPortrait = vw / vh < 0.9;

  const k0 = F(720, 490, 290);
  if (isPortrait) {
    k0.w = Math.min(k0.w, 0.48 * vw);
  }
  const k4 = F(720, 697, 183);

  const chips: Record<string, { x: number; y: number }> = {};

  if (isPortrait) {
    const chipSize = Math.min(Math.max(58, 0.17 * vw), 96);
    const cn = Math.min(Math.max(12, 0.034 * vw), 17);
    const cs = Math.min(Math.max(11, 0.029 * vw), 15);
    const top = Math.max(64, 0.06 * vh) + chipSize / 2 + 8;
    const row2 = top + chipSize + Math.max(84, 0.1 * vh);
    const yOff = 0.55 * chipSize;

    chips.lavender = { x: 0.2 * vw, y: top + 0.35 * chipSize + yOff };
    chips.honeycomb = { x: 0.5 * vw, y: top + yOff };
    chips.pollen = { x: 0.8 * vw, y: top + 0.35 * chipSize + yOff };
    chips.acacia = { x: 0.25 * vw, y: row2 + yOff };
    chips.resin = { x: 0.75 * vw, y: row2 + yOff };

    const w1 = Math.min(0.72 * vw, 0.42 * vh);
    const fallbackLowest =
      row2 + yOff + chipSize / 2 + 0.2 * chipSize + 1.25 * cn + 2.6 * cs;
    const labelBottom = lowestChipBottom ?? fallbackLowest;
    const k1: JarKey = {
      x: vw / 2,
      y: Math.max(vh + 0.16 * w1 * JAR_R, labelBottom + 10 + w1 * JAR_R),
      w: w1,
    };

    const w2 = Math.min(0.4 * vw, 0.22 * vh);
    const y2 = 0.8 * vh;
    const hw = w2 * 3.2;
    const x2 = vw / 2;
    const hx0 = x2 - 0.63 * hw;
    const k2: JarKey = { x: x2, y: y2, w: w2 };
    const handTop = y2 + 0.13 * (w2 * JAR_R) - 0.3 * (hw * HAND_R);

    const rt = Math.min(Math.max(48, 0.13 * vw), 76);
    const rh = Math.min(Math.max(15, 0.042 * vw), 22);
    const rp = Math.min(Math.max(12, 0.033 * vw), 16);
    const rg = Math.min(Math.max(12, 0.022 * vh), 26);
    const sidePad = Math.max(18, 0.06 * vw);
    const rowsTop = Math.max(64, 0.07 * vh) + 10;

    const th = Math.min(Math.max(16, 0.052 * vw), 34);
    const tf = 14;
    const tb = 20;
    const ctaTop = Math.max(84, 0.13 * vh);

    return {
      vw,
      vh,
      s,
      c,
      fl,
      ft,
      ul,
      ut,
      isPortrait,
      k0,
      k1,
      k2,
      k4,
      maxJarW: Math.max(k0.w, k1.w, k2.w, k4.w),
      hw,
      hx0,
      handTop,
      chipSize,
      cn,
      cs,
      chips,
      rt,
      rh,
      rp,
      rg,
      rw: null,
      rowsLeft: sidePad,
      rowsRight: sidePad,
      rowsTop,
      th,
      tf,
      tb,
      ctaTop,
      wordmarkWidth: 0.9 * vw,
    };
  }

  // Desktop / landscape
  const chipSize = Math.max(44, 116 * c);
  const cn = Math.max(12, 21 * c);
  const cs = Math.max(11, 17.5 * c);
  const kx = Math.max(c, (0.96 * vw) / 1440);
  const dy = Math.max(0, navBottom + 6 - (ut + 196 * c - chipSize / 2));

  for (const item of INGREDIENTS) {
    chips[item.id] = {
      x: vw / 2 + (item.desktop.x - 720) * kx,
      y: ut + item.desktop.y * c + dy,
    };
  }

  const k1 = U(720, 1012, 466);
  k1.y += dy;

  const k2Base = U(465, 640, 300);
  const hw = k2Base.w * 3.05;
  const hx0 = Math.min(0, k2Base.x - 0.56 * hw);
  const k2: JarKey = {
    x: hx0 + 0.63 * hw,
    y: k2Base.y,
    w: k2Base.w,
  };
  const handTop = k2.y + 0.13 * (k2.w * JAR_R) - 0.3 * (hw * HAND_R);

  const rt = Math.max(48, 96 * c);
  const rh = Math.max(14, 25 * c);
  const rp = Math.max(11, 16.5 * c);
  const rg = Math.max(14, 40 * c);
  const rw = Math.max(200, 330 * c);
  const rowsLeft = ul + 915 * c;

  const th = Math.max(17, 34 * c);
  const tf = Math.max(12, 16 * c);
  const tb = Math.max(16, 30 * c);
  const ctaTop = ut + 150 * c;

  return {
    vw,
    vh,
    s,
    c,
    fl,
    ft,
    ul,
    ut,
    isPortrait,
    k0,
    k1,
    k2,
    k4,
    maxJarW: Math.max(k0.w, k1.w, k2.w, k4.w),
    hw,
    hx0,
    handTop,
    chipSize,
    cn,
    cs,
    chips,
    rt,
    rh,
    rp,
    rg,
    rw,
    rowsLeft,
    rowsRight: null,
    rowsTop: null,
    th,
    tf,
    tb,
    ctaTop,
    wordmarkWidth: Math.min(960 * s, 0.9 * vw),
  };
}
