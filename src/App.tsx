import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { ReviewsSection } from './components/ReviewsSection';
import { ShopDrawer } from './components/ShopDrawer';
import {
  ASSETS,
  BENEFITS,
  HAND_CROP,
  INGREDIENTS,
  JAR_CROP,
  JAR_R,
  NAV_ITEMS,
  QUADRANT_POS,
} from './hiven/constants';
import { INGREDIENT_DETAILS, type IngredientDetail } from './hiven/content';
import { prepareCutout } from './hiven/cutout';
import { computeLayout, type LayoutMetrics } from './hiven/layout';
import { Channel, E_INTRO, EF, EJ, EP, EY } from './hiven/motion';

declare global {
  interface Window {
    hiven?: {
      go: (n: number, instant?: boolean) => void;
      readonly state: number;
    };
  }
}

const RAIL_LABELS = [
  'Lake',
  'Ingredients',
  'Ritual',
  'Kitchen',
  'About',
  'Reviews',
  'Contact',
];

export default function App() {
  const [jarSrc, setJarSrc] = useState<string>(ASSETS.jar);
  const [handSrc, setHandSrc] = useState<string>(ASSETS.hand);
  const [activeScene, setActiveScene] = useState<number>(0);
  const [selectedIngredient, setSelectedIngredient] = useState<IngredientDetail['id'] | null>(null);
  const [shopOpen, setShopOpen] = useState<boolean>(false);

  const shopOpenRef = useRef(false);
  shopOpenRef.current = shopOpen;

  const stageRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const heroLayerRef = useRef<HTMLElement>(null);
  const heroFrameRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLHeadingElement>(null);
  const vidARef = useRef<HTMLVideoElement>(null);
  const vidBRef = useRef<HTMLVideoElement>(null);
  const ingrLayerRef = useRef<HTMLElement>(null);
  const chipRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const beneLayerRef = useRef<HTMLElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const sceneLayerRef = useRef<HTMLElement>(null);
  const aboutLayerRef = useRef<HTMLElement>(null);
  const reviewsLayerRef = useRef<HTMLElement>(null);
  const contactLayerRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const jarImgRef = useRef<HTMLImageElement>(null);
  const handImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let destroyed = false;
    const blobUrls: string[] = [];

    const stage = stageRef.current;
    const navEl = navRef.current;
    const heroLayer = heroLayerRef.current;
    const heroFrame = heroFrameRef.current;
    const wordmarkEl = wordmarkRef.current;
    const ingrLayer = ingrLayerRef.current;
    const beneLayer = beneLayerRef.current;
    const rowsEl = rowsRef.current;
    const sceneLayer = sceneLayerRef.current;
    const aboutLayer = aboutLayerRef.current;
    const reviewsLayer = reviewsLayerRef.current;
    const contactLayer = contactLayerRef.current;
    const railEl = railRef.current;
    const jarImg = jarImgRef.current;
    const handImg = handImgRef.current;
    const vidA = vidARef.current;
    const vidB = vidBRef.current;

    if (
      !stage ||
      !navEl ||
      !heroLayer ||
      !heroFrame ||
      !wordmarkEl ||
      !ingrLayer ||
      !beneLayer ||
      !rowsEl ||
      !sceneLayer ||
      !aboutLayer ||
      !reviewsLayer ||
      !contactLayer ||
      !jarImg ||
      !handImg
    ) {
      return;
    }

    const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reduceMQ.matches;

    let currState = 0;
    let metrics: LayoutMetrics | null = null;
    let classTimer: number | null = null;
    let lockUntil = 0;

    // Channels
    const ch = {
      intro: new Channel(0),
      jarX: new Channel(0),
      jarY: new Channel(0),
      jarW: new Channel(0),
      hero: new Channel(1),
      bene: new Channel(0),
      handOut: new Channel(0),
      rows: new Channel(0),
      scene: new Channel(0),
      about: new Channel(0),
      reviews: new Channel(0),
      contact: new Channel(0),
    };

    const vidState = {
      activeIdx: 0 as 0 | 1,
      fading: false,
      fadeStart: 0,
    };

    const getKeyForState = (m: LayoutMetrics, s: number) => {
      if (s === 0) return m.k0;
      if (s === 1) return m.k1;
      if (s === 2) return m.k2;
      return m.k4;
    };

    const applyLayout = (snapChannels: boolean) => {
      const vw = window.innerWidth;
      const vh = stage.clientHeight || window.innerHeight;
      const navBottom = navEl.getBoundingClientRect().bottom;

      let m = computeLayout(vw, vh, navBottom);

      stage.style.setProperty('--s', `${m.s}px`);
      stage.style.setProperty('--c', `${m.c}px`);
      stage.style.setProperty('--fl', `${m.fl}px`);
      stage.style.setProperty('--ft', `${m.ft}px`);
      stage.style.setProperty('--chip', `${m.chipSize}px`);
      stage.style.setProperty('--cn', `${m.cn}px`);
      stage.style.setProperty('--cs', `${m.cs}px`);
      stage.style.setProperty('--rt', `${m.rt}px`);
      stage.style.setProperty('--rh', `${m.rh}px`);
      stage.style.setProperty('--rp', `${m.rp}px`);
      stage.style.setProperty('--rg', `${m.rg}px`);
      stage.style.setProperty('--rw', m.rw !== null ? `${m.rw}px` : 'none');
      stage.style.setProperty('--rows-left', `${m.rowsLeft}px`);
      if (m.rowsRight !== null) {
        stage.style.setProperty('--rows-right', `${m.rowsRight}px`);
      }
      if (m.rowsTop !== null) {
        stage.style.setProperty('--rows-top', `${m.rowsTop}px`);
      }
      stage.style.setProperty('--th', `${m.th}px`);
      stage.style.setProperty('--tf', `${m.tf}px`);
      stage.style.setProperty('--tb', `${m.tb}px`);
      stage.style.setProperty('--cta-top', `${m.ctaTop}px`);

      for (const item of INGREDIENTS) {
        const el = chipRefs.current[item.id];
        const pos = m.chips[item.id];
        if (el && pos) {
          el.style.left = `${pos.x}px`;
          el.style.top = `${pos.y}px`;
        }
      }

      if (m.isPortrait) {
        let lowestBottom = 0;
        for (const item of INGREDIENTS) {
          const el = chipRefs.current[item.id];
          const pos = m.chips[item.id];
          if (el && pos) {
            const b = pos.y - m.chipSize / 2 + el.offsetHeight;
            if (b > lowestBottom) lowestBottom = b;
          }
        }
        if (lowestBottom > 0) {
          m = computeLayout(vw, vh, navBottom, lowestBottom);
        }
      }

      rowsEl.classList.toggle('portrait', m.isPortrait);
      rowsEl.classList.toggle('desktop', !m.isPortrait);

      jarImg.style.width = `${m.maxJarW}px`;
      handImg.style.width = `${m.hw}px`;

      const textNode = wordmarkEl.firstChild;
      if (textNode) {
        wordmarkEl.style.fontSize = '100px';
        const range = document.createRange();
        range.selectNodeContents(textNode);
        const rect = range.getBoundingClientRect();
        const fontSize = rect.width > 0 ? 100 * (m.wordmarkWidth / rect.width) : 100;
        wordmarkEl.style.fontSize = `${fontSize}px`;

        const jarH = m.k0.w * JAR_R;
        const jarTop = m.k0.y - jarH;
        const capCentre = jarTop + 0.25 * jarH;
        const rawCapTop = capCentre - 0.354 * fontSize;
        const capTop = Math.max(navBottom + 12, rawCapTop);
        const h1Top = capTop - 0.2 * fontSize;
        wordmarkEl.style.top = `${h1Top}px`;
      }

      metrics = m;

      if (snapChannels) {
        const k = getKeyForState(m, currState);
        ch.jarX.snap(k.x);
        ch.jarY.snap(k.y);
        ch.jarW.snap(k.w);
        ch.hero.snap(currState === 0 ? 1 : 0);
        ch.bene.snap(currState >= 2 ? 1 : 0);
        ch.handOut.snap(currState >= 3 ? 1 : 0);
        ch.rows.snap(currState === 2 ? 1 : 0);
        ch.scene.snap(currState >= 3 ? 1 : 0);
        ch.about.snap(currState >= 4 ? 1 : 0);
        ch.reviews.snap(currState >= 5 ? 1 : 0);
        ch.contact.snap(currState >= 6 ? 1 : 0);
      }
    };

    const clearClassTimer = () => {
      if (classTimer !== null) {
        window.clearTimeout(classTimer);
        classTimer = null;
      }
    };

    const setClassForState = (state: number) => {
      ingrLayer.classList.toggle('on', state === 1);
      beneLayer.classList.toggle('on', state === 2);
      sceneLayer.classList.toggle('on', state === 3);
      aboutLayer.classList.toggle('on', state === 4);
      reviewsLayer.classList.toggle('on', state === 5);
      contactLayer.classList.toggle('on', state === 6);
    };

    const go = (targetRaw: number, instant = false) => {
      if (!metrics) return;
      const next = Math.max(0, Math.min(6, Math.round(targetRaw)));
      const prev = currState;
      const isInstant = instant || reducedMotion;
      const now = performance.now();

      currState = next;
      setActiveScene(next);
      if (next !== 1) setSelectedIngredient(null);
      clearClassTimer();

      const m = metrics;

      if (next === 0) {
        setClassForState(0);
        ch.jarX.to({ to: m.k0.x, dur: 1150, ease: EJ }, now, isInstant);
        ch.jarY.to({ to: m.k0.y, dur: 1150, ease: EJ }, now, isInstant);
        ch.jarW.to({ to: m.k0.w, dur: 1150, ease: EJ }, now, isInstant);
        ch.hero.to({ to: 1, dur: 700, ease: EP }, now, isInstant);
        ch.bene.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        if (prev >= 3) {
          ch.handOut.to({ to: 0, delay: 650, dur: 0, ease: EP }, now, isInstant);
        } else {
          ch.handOut.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        }
        ch.rows.to({ to: 0, dur: 400, ease: EF }, now, isInstant);
        ch.scene.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        ch.about.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        ch.reviews.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        ch.contact.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
      } else if (next === 1) {
        beneLayer.classList.remove('on');
        sceneLayer.classList.remove('on');
        aboutLayer.classList.remove('on');
        reviewsLayer.classList.remove('on');
        contactLayer.classList.remove('on');

        ch.jarX.to({ to: m.k1.x, dur: 1150, ease: EJ }, now, isInstant);
        ch.jarY.to({ to: m.k1.y, dur: 1150, ease: EJ }, now, isInstant);
        ch.jarW.to({ to: m.k1.w, dur: 1150, ease: EJ }, now, isInstant);
        ch.hero.to({ to: 0, dur: 700, ease: EP }, now, isInstant);
        ch.bene.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        if (prev >= 3) {
          ch.handOut.to({ to: 0, delay: 650, dur: 0, ease: EP }, now, isInstant);
        } else {
          ch.handOut.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        }
        ch.rows.to({ to: 0, dur: 400, ease: EF }, now, isInstant);
        ch.scene.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        ch.about.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        ch.reviews.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        ch.contact.to({ to: 0, dur: 650, ease: EP }, now, isInstant);

        if (isInstant) {
          ingrLayer.classList.add('on');
        } else if (prev !== 1) {
          const delay = prev < 1 ? 1000 : 600;
          classTimer = window.setTimeout(() => {
            if (currState === 1) ingrLayer.classList.add('on');
          }, delay);
        } else {
          ingrLayer.classList.add('on');
        }
      } else if (next === 2) {
        ingrLayer.classList.remove('on');
        sceneLayer.classList.remove('on');
        aboutLayer.classList.remove('on');
        reviewsLayer.classList.remove('on');
        contactLayer.classList.remove('on');

        ch.jarX.to({ to: m.k2.x, dur: 1150, ease: EJ }, now, isInstant);
        ch.jarY.to({ to: m.k2.y, dur: 1150, ease: EJ }, now, isInstant);
        ch.jarW.to({ to: m.k2.w, dur: 1150, ease: EJ }, now, isInstant);
        ch.hero.to({ to: 0, dur: 700, ease: EP }, now, isInstant);
        ch.bene.to({ to: 1, dur: 650, ease: EP }, now, isInstant);
        ch.scene.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        ch.about.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        ch.reviews.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        ch.contact.to({ to: 0, dur: 650, ease: EP }, now, isInstant);

        if (prev >= 3) {
          ch.handOut.to({ to: 0, delay: 150, dur: 650, ease: EP }, now, isInstant);
          ch.rows.to({ to: 1, delay: 300, dur: 500, ease: EF }, now, isInstant);
        } else {
          ch.handOut.to({ to: 0, dur: 600, ease: EP }, now, isInstant);
          ch.rows.to({ to: 1, dur: 500, ease: EF }, now, isInstant);
        }

        if (isInstant) {
          beneLayer.classList.add('on');
        } else if (prev !== 2) {
          const delay = prev < 2 ? 550 : 350;
          classTimer = window.setTimeout(() => {
            if (currState === 2) beneLayer.classList.add('on');
          }, delay);
        } else {
          beneLayer.classList.add('on');
        }
      } else if (next === 3) {
        ingrLayer.classList.remove('on');
        beneLayer.classList.remove('on');
        aboutLayer.classList.remove('on');
        reviewsLayer.classList.remove('on');
        contactLayer.classList.remove('on');

        ch.about.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        ch.reviews.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
        ch.contact.to({ to: 0, dur: 650, ease: EP }, now, isInstant);

        if (prev === 2) {
          ch.jarX.to({ to: m.k4.x, dur: 700, ease: EJ }, now, isInstant);
          ch.jarY.to({ to: m.k4.y, dur: 1600, ease: EY }, now, isInstant);
          ch.jarW.to({ to: m.k4.w, dur: 1600, ease: EJ }, now, isInstant);
          ch.bene.to({ to: 1, dur: 650, ease: EP }, now, isInstant);
          ch.handOut.to({ to: 1, dur: 600, ease: EP }, now, isInstant);
          ch.rows.to({ to: 0, dur: 400, ease: EF }, now, isInstant);
          ch.scene.to({ to: 1, delay: 350, dur: 650, ease: EP }, now, isInstant);
        } else if (prev >= 4) {
          ch.jarX.snap(m.k4.x);
          ch.jarY.snap(m.k4.y);
          ch.jarW.snap(m.k4.w);
          ch.bene.snap(1);
          ch.handOut.snap(1);
          ch.rows.snap(0);
          ch.scene.snap(1);
        } else {
          ch.jarX.to({ to: m.k4.x, dur: 1150, ease: EJ }, now, isInstant);
          ch.jarY.to({ to: m.k4.y, dur: 1150, ease: EJ }, now, isInstant);
          ch.jarW.to({ to: m.k4.w, dur: 1150, ease: EJ }, now, isInstant);
          ch.handOut.to({ to: 1, dur: 0, ease: EP }, now, true);
          ch.rows.to({ to: 0, dur: 0, ease: EF }, now, true);
          ch.scene.to({ to: 1, dur: 650, ease: EP }, now, isInstant);
          ch.bene.to({ to: 1, delay: 650, dur: 0, ease: EP }, now, isInstant);
        }

        ch.hero.to({ to: 0, dur: 700, ease: EP }, now, isInstant);

        if (isInstant) {
          sceneLayer.classList.add('on');
        } else if (prev !== 3) {
          const delay = prev >= 4 ? 220 : 1350;
          classTimer = window.setTimeout(() => {
            if (currState === 3) sceneLayer.classList.add('on');
          }, delay);
        } else {
          sceneLayer.classList.add('on');
        }
      } else if (next >= 4) {
        ingrLayer.classList.remove('on');
        beneLayer.classList.remove('on');
        sceneLayer.classList.remove('on');

        const prepUnderlying = () => {
          if (prev < 3) {
            ch.jarX.to({ to: m.k4.x, delay: 650, dur: 0, ease: EJ }, now, isInstant);
            ch.jarY.to({ to: m.k4.y, delay: 650, dur: 0, ease: EJ }, now, isInstant);
            ch.jarW.to({ to: m.k4.w, delay: 650, dur: 0, ease: EJ }, now, isInstant);
            ch.hero.to({ to: 0, delay: 650, dur: 0, ease: EP }, now, isInstant);
            ch.bene.to({ to: 1, delay: 650, dur: 0, ease: EP }, now, isInstant);
            ch.handOut.to({ to: 1, delay: 650, dur: 0, ease: EP }, now, isInstant);
            ch.rows.to({ to: 0, delay: 650, dur: 0, ease: EF }, now, isInstant);
            ch.scene.to({ to: 1, delay: 650, dur: 0, ease: EP }, now, isInstant);
          }
        };

        prepUnderlying();

        if (next === 4) {
          reviewsLayer.classList.remove('on');
          contactLayer.classList.remove('on');
          ch.about.to({ to: 1, dur: 650, ease: EP }, now, isInstant);
          ch.reviews.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
          ch.contact.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
          if (isInstant) {
            aboutLayer.classList.add('on');
          } else {
            classTimer = window.setTimeout(() => {
              if (currState === 4) aboutLayer.classList.add('on');
            }, 220);
          }
        } else if (next === 5) {
          aboutLayer.classList.remove('on');
          contactLayer.classList.remove('on');
          if (prev < 4) {
            ch.about.to({ to: 1, delay: 650, dur: 0, ease: EP }, now, isInstant);
          } else {
            ch.about.snap(1);
          }
          ch.reviews.to({ to: 1, dur: 650, ease: EP }, now, isInstant);
          ch.contact.to({ to: 0, dur: 650, ease: EP }, now, isInstant);
          if (isInstant) {
            reviewsLayer.classList.add('on');
          } else {
            classTimer = window.setTimeout(() => {
              if (currState === 5) reviewsLayer.classList.add('on');
            }, 220);
          }
        } else if (next === 6) {
          aboutLayer.classList.remove('on');
          reviewsLayer.classList.remove('on');
          if (prev < 4) {
            ch.about.to({ to: 1, delay: 650, dur: 0, ease: EP }, now, isInstant);
          } else {
            ch.about.snap(1);
          }
          if (prev < 5) {
            ch.reviews.to({ to: 1, delay: 650, dur: 0, ease: EP }, now, isInstant);
          } else {
            ch.reviews.snap(1);
          }
          ch.contact.to({ to: 1, dur: 650, ease: EP }, now, isInstant);
          if (isInstant) {
            contactLayer.classList.add('on');
          } else {
            classTimer = window.setTimeout(() => {
              if (currState === 6) contactLayer.classList.add('on');
            }, 220);
          }
        }
      }
    };

    const step = (dir: number) => {
      const target = Math.max(0, Math.min(6, currState + dir));
      if (target === currState) return;
      go(target);
      lockUntil = performance.now() + 900;
    };

    window.hiven = {
      go: (n: number, instant = false) => {
        go(n, instant);
      },
      get state() {
        return currState;
      },
    };

    applyLayout(true);

    let rafId = 0;
    const renderFrame = (now: number) => {
      if (destroyed) return;
      const m = metrics;
      if (m) {
        const introOffset = ch.intro.eval(now);
        const jx = ch.jarX.eval(now);
        const jy = ch.jarY.eval(now);
        const jw = ch.jarW.eval(now);
        const heroVal = ch.hero.eval(now);
        const beneVal = ch.bene.eval(now);
        const handOutVal = ch.handOut.eval(now);
        const rowsVal = ch.rows.eval(now);
        const sceneVal = ch.scene.eval(now);
        const aboutVal = ch.about.eval(now);
        const reviewsVal = ch.reviews.eval(now);
        const contactVal = ch.contact.eval(now);

        heroLayer.style.opacity = String(heroVal);
        const heroScale = 1 + (1 - heroVal) * 0.06;
        heroFrame.style.transform = `translate3d(0, ${introOffset}px, 0) scale(${heroScale})`;

        beneLayer.style.transform = `translateY(${(1 - beneVal) * 100}%)`;
        rowsEl.style.opacity = String(rowsVal);

        sceneLayer.style.transform = `translateY(${(1 - sceneVal) * 100}%)`;
        aboutLayer.style.transform = `translateY(${(1 - aboutVal) * 100}%)`;
        reviewsLayer.style.transform = `translateY(${(1 - reviewsVal) * 100}%)`;
        contactLayer.style.transform = `translateY(${(1 - contactVal) * 100}%)`;

        const isDarkSurface =
          (sceneVal > 0.96 && aboutVal < 0.04 && reviewsVal < 0.04 && contactVal < 0.04) ||
          contactVal > 0.96;
        navEl.classList.toggle('light', isDarkSurface);
        if (railEl) {
          railEl.classList.toggle('light', isDarkSurface);
        }

        const scale = m.maxJarW > 0 ? jw / m.maxJarW : 1;
        jarImg.style.transform = `translate3d(${jx - m.maxJarW / 2}px, ${
          jy - m.maxJarW * JAR_R + introOffset
        }px, 0) scale(${scale})`;

        const handX = m.hx0 - handOutVal * (m.hx0 + 1.05 * m.hw);
        const handY = m.handTop + (1 - beneVal) * m.vh;
        handImg.style.transform = `translate3d(${handX}px, ${handY}px, 0)`;

        if (vidA && vidB) {
          const videos = [vidA, vidB];
          const heroVisible =
            (currState === 0 || heroVal >= 0.01) &&
            aboutVal < 0.99 &&
            reviewsVal < 0.99 &&
            contactVal < 0.99;

          if (reducedMotion || !heroVisible) {
            if (!vidA.paused) vidA.pause();
            if (!vidB.paused) vidB.pause();
            if (reducedMotion) {
              vidA.style.opacity = '0';
              vidB.style.opacity = '0';
            }
          } else {
            const active = videos[vidState.activeIdx];
            const standby = videos[1 - vidState.activeIdx];

            if (active.paused) {
              active.play().catch(() => {});
            }

            if (!vidState.fading) {
              if (active.readyState >= 2 && active.currentTime > 0) {
                active.style.zIndex = '1';
                active.style.opacity = '1';
              }
              if (
                active.readyState >= 2 &&
                Number.isFinite(active.duration) &&
                active.duration > 1 &&
                active.currentTime >= active.duration - 0.6
              ) {
                vidState.fading = true;
                vidState.fadeStart = now;
                standby.currentTime = 0;
                standby.style.zIndex = '2';
                active.style.zIndex = '1';
                standby.style.opacity = '0';
                standby.play().catch(() => {});
              }
            } else {
              const p = Math.min(1, (now - vidState.fadeStart) / 600);
              standby.style.opacity = String(p);
              if (p >= 1) {
                active.pause();
                active.style.opacity = '0';
                active.style.zIndex = '1';
                standby.style.zIndex = '2';
                vidState.activeIdx = vidState.activeIdx === 0 ? 1 : 0;
                vidState.fading = false;
              }
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    let introStarted = false;
    const startIntro = () => {
      if (destroyed || introStarted) return;
      introStarted = true;
      applyLayout(true);
      const vh = stage.clientHeight || window.innerHeight;
      if (!reducedMotion) {
        ch.intro.snap(0.276 * vh);
        ch.intro.to({ to: 0, dur: 1600, ease: E_INTRO }, performance.now(), false);
      } else {
        ch.intro.snap(0);
      }
      document.documentElement.classList.remove('intro');
    };

    const readiness = Promise.all([
      document.fonts.ready.catch(() => undefined),
      prepareCutout(ASSETS.jar, JAR_CROP).then(async (url) => {
        if (destroyed) return;
        if (url.startsWith('blob:')) blobUrls.push(url);
        jarImg.src = url;
        await jarImg.decode().catch(() => undefined);
        if (!destroyed) setJarSrc(url);
      }),
      prepareCutout(ASSETS.hand, HAND_CROP).then(async (url) => {
        if (destroyed) return;
        if (url.startsWith('blob:')) blobUrls.push(url);
        handImg.src = url;
        await handImg.decode().catch(() => undefined);
        if (!destroyed) setHandSrc(url);
      }),
    ]);

    const failsafe = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 3500);
    });

    Promise.race([readiness, failsafe]).then(() => {
      startIntro();
    });

    const canInnerScroll = (target: EventTarget | null, dy: number): boolean => {
      let el = target as HTMLElement | null;
      while (el && el !== stage) {
        if (el.classList?.contains('panel-shell')) {
          const hasOverflow = el.scrollHeight > el.clientHeight + 2;
          if (!hasOverflow) return false;
          if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 2) return true;
          if (dy < 0 && el.scrollTop > 2) return true;
          return false;
        }
        el = el.parentElement;
      }
      return false;
    };

    // Wheel input
    let lastWheelTime = 0;
    let lastWheelDelta = 0;
    let wheelAccum = 0;

    const onWheel = (e: WheelEvent) => {
      if (shopOpenRef.current) return;
      if (canInnerScroll(e.target, e.deltaY)) return;

      e.preventDefault();
      const now = performance.now();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      else if (e.deltaMode === 2) dy *= stage.clientHeight || window.innerHeight;

      const absD = Math.abs(dy);
      if (now < lockUntil) {
        wheelAccum = 0;
        lastWheelTime = now;
        lastWheelDelta = absD;
        return;
      }

      if (now - lastWheelTime > 160 || absD > lastWheelDelta * 1.6 + 4) {
        wheelAccum = 0;
      }
      lastWheelTime = now;
      lastWheelDelta = absD;
      wheelAccum += dy;

      if (Math.abs(wheelAccum) >= 24) {
        const dir = wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;
        step(dir);
      }
    };

    // Touch input
    let touchStartY = 0;
    let touchActive = false;

    const onTouchStart = (e: TouchEvent) => {
      if (shopOpenRef.current || e.touches.length === 0) return;
      touchStartY = e.touches[0].clientY;
      touchActive = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (shopOpenRef.current) return;
      if (!touchActive || e.touches.length === 0) return;
      const dy = touchStartY - e.touches[0].clientY;
      if (canInnerScroll(e.target, dy)) return;

      e.preventDefault();
      if (performance.now() < lockUntil) return;
      if (Math.abs(dy) > 40) {
        touchActive = false;
        step(dy > 0 ? 1 : -1);
      }
    };

    const onTouchEnd = () => {
      touchActive = false;
    };

    // Keyboard input
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (shopOpenRef.current) {
          setShopOpen(false);
          return;
        }
        setSelectedIngredient(null);
        return;
      }

      if (shopOpenRef.current) return;

      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
        return;
      }

      if (
        e.key === 'ArrowDown' ||
        e.key === 'PageDown' ||
        e.key === ' ' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
        if (performance.now() < lockUntil) return;
        step(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        if (performance.now() < lockUntil) return;
        step(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        go(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        go(6);
      }
    };

    const onResize = () => {
      applyLayout(true);
    };

    const onReduceChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        ch.intro.snap(0);
        applyLayout(true);
        setClassForState(currState);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    reduceMQ.addEventListener('change', onReduceChange);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      clearClassTimer();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      reduceMQ.removeEventListener('change', onReduceChange);
      for (const u of blobUrls) {
        URL.revokeObjectURL(u);
      }
      delete window.hiven;
    };
  }, []);

  const handleNavClick = (target: number) => {
    setShopOpen(false);
    window.hiven?.go(target);
  };

  const activeDetail = selectedIngredient ? INGREDIENT_DETAILS[selectedIngredient] : null;

  return (
    <div ref={stageRef} className="stage">
      {/* 1. Nav */}
      <nav ref={navRef} className="nav" aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            type="button"
            className={`nav-link ${activeScene === item.target ? 'active' : ''}`}
            onClick={() => handleNavClick(item.target)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Subtle right-edge chapter rail */}
      <aside ref={railRef} className="chapter-rail" aria-label="Story progress">
        {RAIL_LABELS.map((label, idx) => (
          <button
            key={label}
            type="button"
            className={`rail-tick ${activeScene === idx ? 'active' : ''}`}
            onClick={() => handleNavClick(idx)}
            aria-label={`Go to ${label}`}
          >
            <span className="rail-label">{label}</span>
            <span className="rail-line" />
          </button>
        ))}
      </aside>

      {/* 2. Hero layer */}
      <section ref={heroLayerRef} className="hero" aria-label="Hiven Raw Honey">
        <div ref={heroFrameRef} className="frame">
          <img
            src={ASSETS.heroPlate}
            alt="Still pale lake in warm mist with a basalt rock"
            draggable={false}
          />
          <video
            ref={vidARef}
            src={ASSETS.heroVideo}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
          />
          <video
            ref={vidBRef}
            src={ASSETS.heroVideo}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
          />
        </div>
        <h1 ref={wordmarkRef} className="wordmark">
          HIVEN
        </h1>
        <div className={`hero-cue ${activeScene === 0 ? 'visible' : ''}`} aria-hidden="true">
          <span>Scroll to explore</span>
          <i />
        </div>
      </section>

      {/* 3. Ingredients layer */}
      <section
        ref={ingrLayerRef}
        className="ingr"
        aria-label="Ingredients"
        style={{ pointerEvents: activeScene === 1 ? 'auto' : 'none' }}
      >
        {INGREDIENTS.map((item) => {
          const isSelected = selectedIngredient === item.id;
          return (
            <div
              key={item.id}
              ref={(el) => {
                chipRefs.current[item.id] = el;
              }}
              className={`chip ${activeScene === 1 ? 'interactive' : ''} ${
                isSelected ? 'selected' : ''
              }`}
            >
              <button
                type="button"
                className="in-w chip-btn"
                tabIndex={activeScene === 1 ? 0 : -1}
                aria-expanded={isSelected}
                onClick={() =>
                  setSelectedIngredient((prev) => (prev === item.id ? null : item.id))
                }
              >
                <div className="chip-circle">
                  <i
                    style={{
                      backgroundImage: `url("${item.sheet}")`,
                      backgroundPosition: QUADRANT_POS[item.quadrant],
                    }}
                  />
                </div>
                <div className="chip-name">{item.name}</div>
                <div className="chip-line">{item.line}</div>
              </button>
            </div>
          );
        })}

        {activeScene === 1 && !activeDetail ? (
          <div className="ingr-bar">
            <span className="ingr-hint">Select an ingredient to inspect its harvest note</span>
            <button
              type="button"
              className="ingr-acquire"
              onClick={() => setShopOpen(true)}
            >
              Acquire Harvest
            </button>
          </div>
        ) : null}

        {activeScene === 1 && activeDetail ? (
          <div className="ingr-card" role="region" aria-label={activeDetail.name}>
            <div className="ingr-card-head">
              <div>
                <p className="ingr-card-meta">
                  {activeDetail.origin} · {activeDetail.harvest}
                </p>
                <h3>{activeDetail.name}</h3>
              </div>
              <button
                type="button"
                className="ingr-card-close"
                aria-label="Close ingredient note"
                onClick={() => setSelectedIngredient(null)}
              >
                <X size={15} strokeWidth={1.6} />
              </button>
            </div>
            <p className="ingr-card-note">{activeDetail.note}</p>
            <div className="ingr-card-foot">
              <span>{activeDetail.compound}</span>
              <button
                type="button"
                className="ingr-acquire"
                onClick={() => setShopOpen(true)}
              >
                Acquire Harvest
              </button>
            </div>
          </div>
        ) : null}
      </section>

      {/* 4. Benefits layer */}
      <section ref={beneLayerRef} className="bene" aria-label="Benefits">
        <div ref={rowsRef} className="rows desktop">
          {BENEFITS.map((item) => (
            <div key={item.title} className="row">
              <div className="row-thumb">
                <i
                  style={{
                    backgroundImage: `url("${item.sheet}")`,
                    backgroundPosition: QUADRANT_POS[item.quadrant],
                  }}
                />
              </div>
              <div className="row-text">
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Scene layer */}
      <section
        ref={sceneLayerRef}
        className="scene"
        aria-label="From the hive, straight to you"
        style={{ pointerEvents: activeScene === 3 ? 'auto' : 'none' }}
      >
        <div className="frame">
          <img
            src={ASSETS.scenePlate}
            alt="Dark terracotta kitchen with wooden pedestal"
            draggable={false}
          />
        </div>
        <div className="cta">
          <h2>
            FROM THE HIVE,
            <br />
            STRAIGHT TO YOU.
          </h2>
          <a
            href="#discover"
            className="cta-btn"
            tabIndex={activeScene === 3 ? 0 : -1}
            onClick={(e) => {
              e.preventDefault();
              setShopOpen(true);
            }}
          >
            Discover
          </a>
        </div>
      </section>

      {/* 6. Jar and Hand */}
      <img
        ref={jarImgRef}
        className="jar"
        src={jarSrc}
        alt="HIVEN Raw Honey glass jar"
        draggable={false}
      />
      <img
        ref={handImgRef}
        className="hand"
        src={handSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
      />

      {/* 7. About layer (Scene 4) */}
      <section
        ref={aboutLayerRef}
        className="story-layer about-layer"
        aria-label="About HIVEN"
        style={{ pointerEvents: activeScene === 4 ? 'auto' : 'none' }}
      >
        <AboutSection
          onOpenShop={() => setShopOpen(true)}
          onGoReviews={() => handleNavClick(5)}
        />
      </section>

      {/* 8. Reviews layer (Scene 5) */}
      <section
        ref={reviewsLayerRef}
        className="story-layer reviews-layer"
        aria-label="Reviews"
        style={{ pointerEvents: activeScene === 5 ? 'auto' : 'none' }}
      >
        <ReviewsSection />
      </section>

      {/* 9. Contact layer (Scene 6) */}
      <section
        ref={contactLayerRef}
        className="story-layer contact-layer"
        aria-label="Contact"
        style={{ pointerEvents: activeScene === 6 ? 'auto' : 'none' }}
      >
        <ContactSection
          onOpenShop={() => setShopOpen(true)}
          onGoHome={() => handleNavClick(0)}
        />
      </section>

      {/* Harvest Acquisition Drawer */}
      <ShopDrawer open={shopOpen} onClose={() => setShopOpen(false)} />
    </div>
  );
}
