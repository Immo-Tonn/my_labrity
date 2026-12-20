'use client';

import * as React from 'react';
import { createLiquidHeadline } from './liquidHeadline';
import type { LiquidHeadline, LiquidLine } from './liquidHeadline';

/**
 * HelixRibbonHero — a portfolio hero on a flat colour field. The name lands
 * letter by letter beside a small portrait; scrolling pulls the two lines of
 * the name apart while a ribbon of project screenshots, bent around a helix,
 * rises through the screen and spins past. When it has gone, the first six
 * projects drop into a captioned grid.
 *
 * The section pins its stage for "screens" screen heights of scroll. "height"
 * is the stage height and must be a definite length (default 100svh).
 * autoPlay (off by default) runs the scroll story on a loop for an unattended
 * preview; the first wheel, touch, key or scroll hands control back.
 */

export type HelixProject = {
  /** Screenshot, about 3:2. */
  src: string;
  /** Caption under the card in the closing grid. */
  title: string;
  /** Custom tile content instead of the image. */
  node?: React.ReactNode;
  /** Show this tile on phones only. */
  mobileOnly?: boolean;
};

export interface HelixRibbonHeroProps {
  /** Stage height. Must be a definite length. */
  height?: string;
  /** Screen heights of scroll the story takes. */
  screens?: number;
  /** Scroll length on phones, in screens (default: same as screens). The helix keeps its pace; only what follows it is compressed. */
  mobileScreens?: number;
  /** First line of the headline. */
  greeting?: string;
  /** Second line, set under the first. */
  name?: string;
  portrait?: string;
  portraitAlt?: string;
  /** Up to twelve ride the ribbon; the first six fill the closing grid. */
  projects?: HelixProject[];
  /** Closing row; defaults to the first six projects. */
  gallery?: HelixProject[];
  /** Closing-row columns on wide screens (default 3). */
  gridCols?: number;
  /** closing grid: tiles fly in scattered, then merge into one photo */
  mosaic?: boolean;
  /** Closing-row tile width / height (default 1.5). */
  tileRatio?: number;
  /** Decorative layer behind everything; fades out as the closing row arrives. */
  backdrop?: React.ReactNode;
  /** Drawn above the headline (e.g. a cursor-lit glass layer); fades with the backdrop. */
  overlay?: React.ReactNode;
  /** The glass headline fades out and back in while the hero rests. */
  headlinePulse?: boolean;
  brand?: string;
  links?: { label: string; href: string }[];
  cta?: { label: string; href: string };
  /** Small label beside the headline. */
  count?: string;
  bio?: string;
  scrollHint?: string;
  /** Accessible label of the arrow that unfolds the description on phones. */
  bioToggleLabel?: string;
  /** Field colour. */
  background?: string;
  /** Type colour. */
  foreground?: string;
  autoPlay?: boolean;
  /** Google Fonts stylesheet, or null to bring your own Anton and Inter Tight. */
  fontHref?: string | null;
  /** CSS font-family for the headline (must be condensed + uppercase friendly). */
  headlineFont?: string;
  headlineWeight?: number;
  /** CSS text-transform of the headline (default uppercase). */
  headlineTransform?: string;
  /** CSS letter-spacing of the headline. */
  headlineTracking?: string;
  /** glass (transparent, iridescent) headline letters */
  headlineGlass?: boolean;
  /** Where the pinned stage sticks, e.g. under a fixed header. */
  stickyTop?: string;
  /** Show the component's own top bar (off when the site already has a header). */
  showNav?: boolean;
  /** Replaces the scroll hint, bottom right. */
  actions?: React.ReactNode;
  className?: string;
}

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@500;600;700&display=swap';
const IMG = '';

const DEFAULT_PROJECTS: HelixProject[] = [
  { src: IMG + 'client-01.webp', title: 'Client 01' },
  { src: IMG + 'client-02.webp', title: 'Client 02' },
  { src: IMG + 'client-03.webp', title: 'Client 03' },
  { src: IMG + 'client-04.webp', title: 'Client 04' },
  { src: IMG + 'client-05.webp', title: 'Client 05' },
  { src: IMG + 'client-06.webp', title: 'Client 06' },
  { src: IMG + 'client-07.webp', title: 'Client 07' },
  { src: IMG + 'client-08.webp', title: 'Client 08' },
  { src: IMG + 'client-09.webp', title: 'Index' },
  { src: IMG + 'client-10.webp', title: 'Journal' },
  { src: IMG + 'client-11.webp', title: 'Studio' },
  { src: IMG + 'client-12.webp', title: 'Archive' },
];

const DEFAULT_LINKS = [
  { label: 'Home', href: '#' },
  { label: 'Services', href: '#' },
  { label: 'About', href: '#' },
  { label: 'Contact', href: 'mailto:kedhareswer.12110626@gmail.com' },
];

// #region motion
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** 0 before a, 1 after b, linear between. */
export const seg = (p: number, a: number, b: number) =>
  clamp01((p - a) / (b - a));
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

/** Scroll windows of the story, 0 to 1 over the pin. */
export const PHASE = {
  bio: [0, 0.06],
  split: [0.08, 0.36],
  helix: [0.02, 0.62],
  grid: [0.53, 0.63],
  gridStagger: 0.026,
  gridScroll: [0.66, 0.92],
  /** reduced motion: fades in place instead */
  calmOut: [0.04, 0.2],
  calmIn: [0.42, 0.58],
};

/** Cards per helix turn, and the turn's rise in card heights. */
/** Mosaic scatter per tile: x and y factors and tilt in degrees. */
const MOSAIC_JIT = [
  [-1, -0.7, -6],
  [0.6, -1, 5],
  [1, -0.6, -4],
  [-0.8, 0.9, 5],
  [0.5, 1, -6],
  [1, 0.8, 4],
];

export const HELIX = {
  perTurn: 8,
  slices: 4,
  pitch: 1.34,
  tiltZ: -17,
  tiltX: -9,
};

/** Phones: more, narrower cards per turn (the same ring, flatter faces). */
const MOBILE_PER_TURN = 12;

/** Headline lines slide apart: line one right, line two left, by this fraction of the width. */
export function headline(p: number) {
  const t = easeInOut(seg(p, PHASE.split[0], PHASE.split[1]));
  return { l1: t, l2: -t, gone: t >= 1 };
}

/** Where the ribbon is: rise 0 = hidden below, 1 = gone above; spin in radians. */
export function helix(p: number) {
  const t = seg(p, PHASE.helix[0], PHASE.helix[1]);
  return {
    rise: easeSine(t) * 0.35 + t * 0.65,
    spin: -0.85 * Math.PI + t * 2.1 * Math.PI,
    t,
  };
}

/** Landing progress of grid card i. */
export function gridCard(p: number, i: number) {
  const a = PHASE.grid[0] + i * PHASE.gridStagger;
  return easeOut(seg(p, a, a + (PHASE.grid[1] - PHASE.grid[0])));
}

export function gridScroll(p: number) {
  return easeInOut(seg(p, PHASE.gridScroll[0], PHASE.gridScroll[1]));
}

/** Autoplay: play forward, hold on the grid, rewind, rest on the hero, repeat. */
export const AUTO = { play: 10000, hold: 2400, rewind: 3400, rest: 1600 };
export function autoProgress(ms: number) {
  const cycle = AUTO.play + AUTO.hold + AUTO.rewind + AUTO.rest;
  const m = ((ms % cycle) + cycle) % cycle;
  if (m < AUTO.play) return easeSine(m / AUTO.play);
  if (m < AUTO.play + AUTO.hold) return 1;
  if (m < AUTO.play + AUTO.hold + AUTO.rewind)
    return 1 - easeSine((m - AUTO.play - AUTO.hold) / AUTO.rewind);
  return 0;
}
// #endregion

/** Resolves "var(--x)" to the font-family it holds, so canvas and FontFaceSet can use it. */
function resolveFont(el: Element | null, family: string): string {
  const m = /^var\((--[\w-]+)\)$/.exec(family.trim());
  if (!m || !el) return family;
  const v = getComputedStyle(el).getPropertyValue(m[1]).trim();
  return v || 'sans-serif';
}

const CSS = [
  '.hrh-root{position:relative;width:100%;isolation:isolate;height:var(--hrh-hd)}',
  '@media (max-width:719px){.hrh-root{height:var(--hrh-hm)}}',
  '.hrh-root img{max-width:none;display:block}',
  '.hrh-stage{position:sticky;top:0;overflow:hidden;color:var(--hrh-fg);background:var(--hrh-bg);--hrh-g:clamp(16px,2.2vw,32px);font-family:inherit}',
  '.hrh-bg{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}',
  '.hrh-overlay{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden}',
  '.hrh-view{position:absolute;inset:0;perspective-origin:50% 50%}',
  '.hrh-scene{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}',
  '.hrh-screw,.hrh-group{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d}',
  '.hrh-slice{position:absolute;left:0;top:0;transform-origin:0 0;background-repeat:no-repeat;backface-visibility:hidden}',
  '.hrh-line{position:absolute;left:0;top:0;white-space:nowrap;font-family:var(--hrh-head);font-weight:var(--hrh-hw,400);line-height:1;letter-spacing:var(--hrh-ls,-0.005em);text-transform:var(--hrh-tt,uppercase)}',
  '.hrh-ch{display:inline-block}',
  '.hrh-glass .hrh-ch{color:#fff}',
  '.hrh-glass .hrh-line{filter:url(#hrh-liquid)}',
  '.hrh-liq{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:0}',
  '.hrh-root[data-ready=true][data-liquid=on] .hrh-liq{opacity:1;transition:opacity .9s ease .3s}',
  '.hrh-root[data-liquid=on] .hrh-line{opacity:0!important;filter:none}',
  '.hrh-port{position:absolute;left:0;top:0;overflow:hidden;background:#1c1c1c}',
  '.hrh-root:not([data-ready=true]) .hrh-view,.hrh-root:not([data-ready=true]) .hrh-count,.hrh-root:not([data-ready=true]) .hrh-fade{visibility:hidden}',
  '.hrh-root[data-ready=true] .hrh-ch{animation:hrh-rise .7s cubic-bezier(.2,.75,.2,1) both}',
  '.hrh-root[data-ready=true] .hrh-port{animation:hrh-port .8s cubic-bezier(.2,.75,.2,1) .32s both}',
  '.hrh-port img{width:100%;height:100%;object-fit:cover}',
  '.hrh-root[data-ready=true] .hrh-fade{animation:hrh-fade .7s ease-out .55s both}',
  '.hrh-nav{position:absolute;left:0;right:0;top:0;z-index:6;display:flex;align-items:center;justify-content:space-between;padding:var(--hrh-g);padding-top:calc(var(--hrh-g) * .7);padding-bottom:calc(var(--hrh-g) * .7);background:var(--hrh-bg);font-size:13px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;line-height:1}',
  '.hrh-nav a{color:inherit;text-decoration:none}',
  '.hrh-nav a:hover{opacity:.7}',
  '.hrh-links{position:absolute;left:50%;transform:translateX(-50%);display:flex;gap:.7em;white-space:nowrap}',
  '.hrh-links span{opacity:.75}',
  '.hrh-foot>div{margin-left:auto}',
  '.hrh-foot{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding:var(--hrh-g)}',
  '@media (max-width:767px){.hrh-foot{flex-direction:column;align-items:flex-start;gap:14px}.hrh-foot>div{margin-right:0!important;margin-left:0!important}}',
  '.hrh-bio{margin:0 0 0 clamp(0px,9vw,150px);max-width:24em;font-size:clamp(14px,1.3vw,19px);font-weight:600;line-height:1.22;letter-spacing:-0.01em}',
  // Phones: the hero's small texts take the headline's face and silver tint,
  // and the description sits higher, leaving a row for the cookie button.
  '.hrh-root .hrh-bio,.hrh-root .hrh-count{font-family:var(--hrh-head);font-weight:600;letter-spacing:-0.02em;text-transform:none;background:linear-gradient(180deg,#f6f8ff 0%,#aab6d3 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}',
  '.hrh-root[data-liqtext=on] .hrh-bio,.hrh-root[data-liqtext=on] .hrh-count{background:none;-webkit-text-fill-color:transparent;color:transparent}',
  '.hrh-bio{display:none}.hrh-bio[data-open=true]{display:block}',
  '.hrh-bio-toggle{position:absolute;left:100%;top:50%;margin:-20px 0 0 2px;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;background:none;border:0;cursor:pointer;font:inherit;font-size:15px;font-weight:600;line-height:1;color:inherit;-webkit-text-fill-color:inherit}',
  '.hrh-count .hrh-bio{position:absolute;left:0;top:calc(100% + 12px);margin:0;width:max-content;max-width:min(24em,86vw);white-space:normal}',
  '@media (max-width:767px){.hrh-root .hrh-count{font-size:16px}.hrh-btn{font-family:var(--hrh-head)!important;font-weight:600!important;letter-spacing:-0.01em}}',
  '.hrh-hint{font-size:13px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;line-height:1;white-space:nowrap}',
  '.hrh-count{position:absolute;left:0;top:0;z-index:3;font-size:18px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;line-height:1;white-space:nowrap}',
  '.hrh-grid{position:absolute;inset:0;z-index:5;pointer-events:none}',
  '.hrh-card{position:absolute;left:0;top:0;opacity:0}',
  '.hrh-card-img{position:relative;overflow:hidden;background:#eee}',
  '.hrh-card-img a{pointer-events:auto}',
  '.hrh-card-img img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 0}',
  '.hrh-cap{display:flex;justify-content:space-between;padding-top:10px;font-size:12px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;line-height:1}',
  '@keyframes hrh-rise{from{transform:translateY(60%);filter:blur(12px);opacity:0}60%{opacity:1}to{transform:none;filter:blur(0);opacity:1}}',
  '@keyframes hrh-port{from{clip-path:inset(0 0 100% 0);filter:blur(8px)}to{clip-path:inset(0 0 0 0);filter:blur(0)}}',
  '@keyframes hrh-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
  '@media (max-width:719px){.hrh-links{display:none}}',
  '@media (prefers-reduced-motion:reduce){.hrh-root[data-ready=true] .hrh-ch,.hrh-root[data-ready=true] .hrh-port,.hrh-root[data-ready=true] .hrh-fade{animation:none}}',
].join('\n');

const px = (v: number) => v.toFixed(2) + 'px';

function prefersReduced() {
  return (
    typeof window !== 'undefined' &&
    !!window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export default function HelixRibbonHero({
  height = '100svh',
  screens = 5,
  mobileScreens,
  greeting = "Hey, I'm",
  name = 'Kedhar’',
  portrait = IMG + 'portrait.webp',
  portraitAlt = 'Portrait of Kedhareswer',
  projects = DEFAULT_PROJECTS,
  gallery,
  gridCols = 3,
  mosaic = false,
  tileRatio = 1.5,
  backdrop,
  overlay,
  headlinePulse = false,
  brand = 'Kedhareswer',
  links = DEFAULT_LINKS,
  cta = { label: 'Book a call', href: 'mailto:kedhareswer.12110626@gmail.com' },
  count = '( 12 projects )',
  bio = 'Kedhareswer is a designer and front-end developer making interfaces, identities and motion for Client 1, Client 2 and Client 3.',
  scrollHint = 'Scroll down',
  bioToggleLabel = 'Show description',
  background = '#f2140c',
  foreground = '#f7f3ee',
  autoPlay = false,
  fontHref = FONT_HREF,
  headlineFont = "Anton, Impact, 'Arial Narrow', sans-serif",
  headlineWeight = 400,
  headlineTransform = 'uppercase',
  headlineTracking = '-0.005em',
  headlineGlass = false,
  stickyTop = '0px',
  showNav = true,
  actions,
  className,
}: HelixRibbonHeroProps) {
  const rootRef = React.useRef(null as HTMLElement | null);
  const stageRef = React.useRef(null as HTMLDivElement | null);
  const viewRef = React.useRef(null as HTMLDivElement | null);
  const groupRef = React.useRef(null as HTMLDivElement | null);
  const screwRef = React.useRef(null as HTMLDivElement | null);
  const l1Ref = React.useRef(null as HTMLDivElement | null);
  const l2Ref = React.useRef(null as HTMLDivElement | null);
  const portRef = React.useRef(null as HTMLDivElement | null);
  const countRef = React.useRef(null as HTMLDivElement | null);
  const footRef = React.useRef(null as HTMLDivElement | null);
  // On phones the description is folded behind an arrow.
  const [bioOpen, setBioOpen] = React.useState(false);
  const relayoutRef = React.useRef(null as (() => void) | null);
  const gridRef = React.useRef(null as HTMLDivElement | null);
  const bgRef = React.useRef(null as HTMLDivElement | null);
  const overlayRef = React.useRef(null as HTMLDivElement | null);
  const liqRef = React.useRef(null as HTMLCanvasElement | null);
  // The ribbon's lower end leaves the screen last, while the grid lands, so
  // the grid's six sit at its upper end and are gone before their tiles arrive.
  const ribbon = projects.slice().reverse();
  const tiles = gallery ?? projects.slice(0, 6);
  const [ready, setReady] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);

  // Lay out once the faces are in (or after 2.5 s without them), so the
  // headline is measured once and its intro plays once.
  React.useEffect(() => {
    setReduced(prefersReduced());
    let live = true;
    const go = () => live && setReady(true);
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    const t = window.setTimeout(go, 2500);
    if (fonts) {
      Promise.all([
        fonts.load(
          headlineWeight +
            ' 100px ' +
            resolveFont(rootRef.current, headlineFont),
        ),
        fonts.load('600 16px ' + resolveFont(rootRef.current, headlineFont)),
      ])
        .catch(() => undefined)
        .then(go);
    } else go();
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [headlineFont, headlineWeight]);

  React.useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const view = viewRef.current;
    const group = groupRef.current;
    const screw = screwRef.current;
    const l1 = l1Ref.current;
    const l2 = l2Ref.current;
    const port = portRef.current;
    const countEl = countRef.current;
    const foot = footRef.current;
    const grid = gridRef.current;
    if (
      !ready ||
      !root ||
      !stage ||
      !view ||
      !group ||
      !screw ||
      !l1 ||
      !l2 ||
      !port ||
      !countEl ||
      !foot ||
      !grid
    )
      return;
    const slices = Array.from(screw.children) as HTMLDivElement[];
    const cards = Array.from(grid.children) as HTMLDivElement[];
    const n = ribbon.length;
    const S = HELIX.slices;
    const liq: LiquidHeadline | null =
      headlineGlass && liqRef.current
        ? createLiquidHeadline(liqRef.current)
        : null;
    if (liq) root.setAttribute('data-liquid', 'on');
    let liqWordLine: number[] = [0, 1];
    let liqHead: LiquidLine[] = [];
    let liqT0 = 0;

    // ---- layout, redone on resize and when the fonts land ----
    const L = {
      W: 0,
      H: 0,
      mobile: false,
      R: 0,
      cw: 0,
      ch: 0,
      pitch: 0,
      dTheta: 0,
      persp: 0,
      zHead: 0,
      l1x: 0,
      l2x: 0,
      cols: 3,
      slot: [] as { x: number; y: number }[],
      tw: 0,
      th: 0,
      gridH: 0,
      top: 0,
      g: 0,
    };
    const layout = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      if (!W || !H) return;
      L.W = W;
      L.H = H;
      const mobile = W < 720;
      L.mobile = mobile;
      const g = parseFloat(getComputedStyle(foot).paddingLeft) || 24;
      L.g = g;

      // helix
      const U = Math.max(Math.min(W, H * 1.6), H * 0.62);
      // The ring's radius is cw * perTurn / 2π. On a phone the cards get
      // narrower and more of them make a turn, so the radius stays put while
      // each face covers a smaller arc and bends less.
      const perTurn = mobile ? MOBILE_PER_TURN : HELIX.perTurn;
      L.cw = U * 0.5 * (HELIX.perTurn / perTurn);
      L.ch = L.cw / 1.5;
      L.dTheta = (Math.PI * 2) / perTurn;
      L.R = L.cw / L.dTheta;
      L.pitch = L.ch * HELIX.pitch;
      L.persp = U * 1.05;
      view.style.perspective = px(L.persp);
      const sw = 2 * L.R * Math.sin(L.dTheta / S / 2);
      const dy = (L.pitch * (L.dTheta / S)) / (Math.PI * 2);
      const skew = (Math.atan2(dy, sw) * 180) / Math.PI;
      // two faces per slice, both readable: the back one is turned round and
      // shows the mirror segment, so the ribbon never shows reversed text
      for (let k = 0; k < slices.length; k++) {
        const back = k % 2;
        const i = Math.floor(k / (2 * S));
        const j = Math.floor(k / 2) % S;
        const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S);
        const y = -(L.pitch * a) / (Math.PI * 2);
        const el = slices[k];
        // 1px of overlap each side hides the anti-aliasing hairline at every seam
        el.style.width = px(sw + 2);
        el.style.height = px(L.ch);
        el.style.backgroundSize = px(sw * S) + ' ' + px(L.ch);
        el.style.backgroundPosition =
          px(1 - (back ? S - 1 - j : j) * sw) + ' 0px';
        el.style.transform =
          'rotateY(' +
          ((a * 180) / Math.PI).toFixed(3) +
          'deg) translate3d(' +
          px(-sw / 2 - 1) +
          ',' +
          px(y - L.ch / 2 + dy / 2) +
          ',' +
          px(L.R) +
          ') skewY(' +
          (-skew).toFixed(3) +
          'deg)' +
          (back ? ' translateX(' + px(sw + 2) + ') rotateY(180deg)' : '');
      }

      // headline: measured at 100px, then fitted. It sits a little behind the
      // ribbon's front so the near cards pass in front of it; its layout is
      // enlarged by exactly what the perspective takes away, so it renders 1:1.
      L.zHead = -L.R * 0.45;
      const s = L.persp / (L.persp - L.zHead);
      l1.style.fontSize = '100px';
      l2.style.fontSize = '100px';
      const w1 = l1.offsetWidth;
      const w2 = l2.offsetWidth;
      // Anton's cap height and its baseline in a line-height: 1 box, as
      // fractions of the font size (measured from rendered ink).
      let cap = 0.86;
      let base = 0.925;
      try {
        const cx = document.createElement('canvas').getContext('2d');
        if (cx) {
          cx.font =
            headlineWeight + ' 100px ' + resolveFont(root, headlineFont);
          const m = cx.measureText('H');
          const fa = m.fontBoundingBoxAscent;
          const fd = m.fontBoundingBoxDescent;
          if (m.actualBoundingBoxAscent > 0 && fa > 0) {
            cap = m.actualBoundingBoxAscent / 100;
            base = ((100 - (fa + fd)) / 2 + fa) / 100;
          }
        }
      } catch {
        // keep the defaults
      }
      const lead1 = l1.querySelector('[data-lead]') as HTMLElement | null;
      // On phones the second line is not indented, so the longer line can use
      // the whole width and the headline comes out larger.
      const o2 = mobile ? 0 : lead1 ? lead1.offsetWidth / 100 : 0.5;
      const pw = 0;
      const gap = 0;
      const lg = cap * 0.24;
      const bw = Math.max(w1 / 100 + gap + pw, o2 + w2 / 100);
      const bh = cap * 2 + lg;
      const f = Math.min(
        ((mobile ? 0.96 : 0.98) * W) / bw,
        ((mobile ? 0.4 : 0.8) * H) / bh,
      );
      const capH = cap * f;
      const left = -(bw * f) / 2 + (mobile ? 0 : W * 0.015);
      const topY = H * (mobile ? -0.05 : -0.015) - (bh * f) / 2;
      const place = (el: HTMLElement, x: number, capTop: number) => {
        el.style.fontSize = px(f / s);
        el.dataset.x = String(x / s);
        el.dataset.y = String((capTop - base * f + capH) / s);
      };
      place(l1, left, topY);
      place(l2, left + o2 * f, topY + capH + lg * f);
      L.l1x = left;
      L.l2x = left + o2 * f;
      if (liq) {
        const em = parseFloat(headlineTracking);
        const spacing = headlineTracking.trim().endsWith('em')
          ? em * f
          : em || 0;
        const font =
          headlineWeight + ' ' + f + 'px ' + resolveFont(root, headlineFont);
        const mk = (
          chars: string[],
          x: number,
          wUnits: number,
          capTopY: number,
        ) => ({
          chars,
          font,
          size: f,
          spacing,
          spaceW: 0.12 * f,
          x: W / 2 + x,
          y: H / 2 + (capTopY - base * f + capH),
          width: wUnits * f + 20,
          baseline: base * f,
        });
        // one quad per word, so the words can fly in separately
        const mctx = document.createElement('canvas').getContext('2d');
        if (mctx) mctx.font = font;
        const split = (
          chars: string[],
          x: number,
          wUnits: number,
          capTopY: number,
          lineIdx: number,
        ) => {
          const whole = mk(chars, x, wUnits, capTopY);
          const words: { chars: string[]; x: number; w: number }[] = [];
          let cx = 0;
          let cur: string[] = [];
          let cx0 = 0;
          const flush = () => {
            if (cur.length)
              words.push({ chars: cur, x: cx0, w: cx - cx0 - spacing });
            cur = [];
          };
          for (const c of chars) {
            if (c === ' ') {
              flush();
              cx += 0.12 * f + spacing;
              cx0 = cx;
              continue;
            }
            if (!cur.length) cx0 = cx;
            cur.push(c);
            cx += (mctx ? mctx.measureText(c).width : f * 0.6) + spacing;
          }
          flush();
          return words.map(w => ({
            ...whole,
            chars: w.chars,
            x: whole.x + w.x,
            width: w.w + 20,
            lineIdx,
          }));
        };
        const words = [
          ...split(
            Array.from(firstWord + ' ' + restWords.trimStart()),
            left,
            w1 / 100,
            topY,
            0,
          ),
          ...split(
            Array.from(name),
            left + o2 * f,
            w2 / 100,
            topY + capH + lg * f,
            1,
          ),
        ];
        liqHead = words;
      }
      port.style.display = 'none';
      port.style.width = px((pw * f) / s);
      port.style.height = px(capH / s);
      port.dataset.x = String((left + (w1 / 100 + gap) * f) / s);
      port.dataset.y = String(topY / s);
      // the count sits on the second line's baseline, left of it (under it on phones)
      const ch = (countEl.firstElementChild as HTMLElement).offsetHeight;
      const baseline2 = topY + capH * 2 + lg * f;
      if (mobile) {
        countEl.style.left = px(W / 2 + left);
        countEl.style.top = px(H / 2 + baseline2 + 84);
      } else {
        countEl.style.left = px(W / 2 + left);
        countEl.style.top = px(H / 2 + baseline2 - ch + 80);
      }

      // grid
      const cols = mosaic ? 3 : mobile ? 2 : gridCols;
      const gx = mosaic ? 0 : mobile ? 12 : Math.round(g * 0.9);
      const gy = mosaic ? 0 : mobile ? 22 : Math.round(g * 1.2);
      const navEl = stage.querySelector('.hrh-nav') as HTMLElement | null;
      const navH = navEl ? navEl.offsetHeight : 0;
      L.cols = cols;
      L.top = navH + (mobile ? 12 : g * 0.6);
      L.tw = (W - 2 * g - (cols - 1) * gx) / cols;
      L.th = L.tw / (mobile ? 1.25 : tileRatio);
      let ox = g;
      if (mosaic) {
        // one seamless photo, centred, fitted to what is left of the screen
        L.tw = Math.floor(((W - 2 * g) * (mobile ? 1 : 0.9)) / cols);
        const room = H - L.top - g;
        L.th = Math.floor(Math.min(room / 2, mobile ? L.tw * 1.5 : room));
        ox = Math.round((W - L.tw * cols) / 2);
      }
      const capRow = mosaic ? 0 : 22;
      const shown = tiles.filter(t => mobile || !t.mobileOnly).length;
      const rows = Math.ceil(shown / cols);
      L.gridH = rows * (L.th + capRow) + (rows - 1) * gy;
      L.slot = tiles.map((_, i) => ({
        x: ox + (i % cols) * (L.tw + gx),
        y: Math.floor(i / cols) * (L.th + capRow + gy),
      }));
      cards.forEach((c, ci) => {
        c.style.display = mobile || !tiles[ci]?.mobileOnly ? '' : 'none';
        const img = c.firstElementChild as HTMLElement;
        img.style.width = px(L.tw);
        img.style.height = px(L.th);
        c.style.width = px(L.tw);
      });
      const capRowH = mosaic ? 0 : 22;
      const tail = Math.max(0, H - L.top - (L.gridH - capRowH) - 40);
      root.style.marginBottom = px(-tail);
      if (liq) {
        const small = measureSmallWords();
        const all = [...liqHead, ...small];
        liqWordLine = all.map(w => w.lineIdx ?? 0);
        liq.setLines(all, W, H);
        root.setAttribute('data-liqtext', small.length ? 'on' : 'off');
      }
      draw(true);
    };

    // The kicker and the description are drawn by the glass too, word by word,
    // where the browser has laid them out; the DOM text stays for readers and
    // as a fallback, and turns transparent while the glass shows it.
    const measureSmallWords = (): LiquidLine[] => {
      const out: LiquidLine[] = [];
      const sr = stage.getBoundingClientRect();
      const ox = sr.left + stage.clientLeft;
      const oy = sr.top + stage.clientTop;
      const countText = countEl.firstElementChild as HTMLElement | null;
      const bioEl = countEl.querySelector('.hrh-bio') as HTMLElement | null;
      const toggleEl = countEl.querySelector(
        '.hrh-bio-toggle',
      ) as HTMLElement | null;
      const parts: [HTMLElement | null, number][] = [
        [countText, 2],
        [toggleEl, 2],
        [bioEl, 3],
      ];
      // measure without the scroll transforms and fade animations
      const held = [countEl, countText, foot, bioEl, toggleEl].map(el => {
        if (!el) return null;
        const keep = [el.style.transform, el.style.animation];
        el.style.transform = 'none';
        el.style.animation = 'none';
        return keep;
      });
      const mctx = document.createElement('canvas').getContext('2d');
      for (const [el, kind] of parts) {
        if (!el) continue;
        const cs = getComputedStyle(el);
        const size = parseFloat(cs.fontSize);
        const spacing = parseFloat(cs.letterSpacing) || 0;
        const font =
          cs.fontWeight + ' ' + size + 'px ' + resolveFont(root, headlineFont);
        let ascent = size * 0.95;
        if (mctx) {
          mctx.font = font;
          const m = mctx.measureText('H');
          if (m.fontBoundingBoxAscent > 0) ascent = m.fontBoundingBoxAscent;
        }
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent ?? '';
          for (const m of text.matchAll(/\S+/g)) {
            const at = m.index ?? 0;
            range.setStart(node, at);
            range.setEnd(node, at + m[0].length);
            const rect = range.getClientRects()[0];
            if (!rect || rect.width < 1) continue;
            out.push({
              chars: Array.from(m[0]),
              font,
              size,
              spacing,
              spaceW: 0,
              x: rect.left - ox,
              y: rect.top - oy,
              width: rect.width,
              baseline: ascent,
              lineIdx: kind,
              radius: Math.max(1.3, size * 0.07),
              lift: 0.6,
            });
          }
        }
      }
      [countEl, countText, foot, bioEl, toggleEl].forEach((el, i) => {
        const keep = held[i];
        if (!el || !keep) return;
        el.style.transform = keep[0];
        el.style.animation = keep[1];
      });
      return out;
    };

    // ---- per frame ----
    let cur = 0;
    let goal = 0;
    const shade = new Float32Array(slices.length).fill(-1);
    // words fly in from alternating sides and settle
    const introOffset = (wi: number) => {
      if (reduced) return 0;
      if (!liqT0) liqT0 = performance.now() + 250;
      const t = (performance.now() - liqT0 - wi * 140) / 1250;
      if (t >= 1) return 0;
      const k = 1 - Math.pow(1 - Math.max(0, t), 4);
      return (wi % 2 === 0 ? -1 : 1) * (1 - k) * L.W * 0.75;
    };
    const draw = (force?: boolean) => {
      const p = cur;
      const { W, H } = L;
      if (!W) return;
      const calm = reduced;

      // headline + chrome
      const hd = headline(p);
      const out = calm ? 1 - seg(p, PHASE.calmOut[0], PHASE.calmOut[1]) : 1;
      const shift = W * 0.95;
      const z = L.zHead;
      const s = L.persp / (L.persp - z);
      const setHead = (el: HTMLElement, dx: number) => {
        const x = Number(el.dataset.x) + dx / s;
        const y = Number(el.dataset.y);
        el.style.transform =
          'translate3d(' + px(x) + ',' + px(y) + ',' + px(z) + ')';
        el.style.opacity = calm ? String(out) : hd.gone ? '0' : '1';
      };
      setHead(l1, calm ? 0 : hd.l1 * shift);
      setHead(port, calm ? 0 : hd.l1 * shift);
      setHead(l2, calm ? 0 : hd.l2 * shift);
      const bioT = calm ? 1 - out : seg(p, PHASE.bio[0], PHASE.bio[1]);
      foot.style.opacity = String(1 - bioT);
      foot.style.transform = 'translateY(' + px(bioT * 40) + ')';
      const cT = calm ? 1 - out : seg(p, PHASE.split[0], PHASE.split[0] + 0.08);
      countEl.style.opacity = String(1 - cT);
      countEl.style.transform = 'translateX(' + px(-cT * 30) + ')';

      // helix
      const hx = helix(p);
      if (calm || hx.t <= 0 || hx.t >= 1) {
        group.style.visibility = 'hidden';
      } else {
        group.style.visibility = 'visible';
        const span = (L.pitch * ((n - 1) * L.dTheta)) / (Math.PI * 2);
        const reach = H / 2 + span / 2 + L.ch * 1.6;
        const rise = reach - hx.rise * 2 * reach;
        const phi = hx.spin;
        const screwY = -(L.pitch * phi) / (Math.PI * 2);
        const centre = -(span / 2) + screwY;
        group.style.transform =
          'translate3d(' +
          px(W * 0.145) +
          ',' +
          px(rise - centre) +
          ',' +
          px(-L.R) +
          ') rotateZ(' +
          HELIX.tiltZ +
          'deg) rotateX(' +
          HELIX.tiltX +
          'deg)';
        screw.style.transform =
          'rotateY(' +
          ((phi * 180) / Math.PI).toFixed(3) +
          'deg) translateY(' +
          px(screwY) +
          ')';
        for (let k = 0; k < slices.length; k++) {
          const i = Math.floor(k / (2 * S));
          const j = Math.floor(k / 2) % S;
          const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S) + phi;
          const c = k % 2 ? -Math.cos(a) : Math.cos(a);
          if (c < -0.05) continue;
          const b = 0.66 + 0.34 * Math.max(0, c);
          if (force || Math.abs(b - shade[k]) > 0.015) {
            shade[k] = b;
            slices[k].style.filter = 'brightness(' + b.toFixed(3) + ')';
          }
        }
      }

      const bgOp = calm ? 1 - seg(p, 0.1, 0.4) : 1 - seg(hx.t, 0, 0.35);
      if (bgRef.current) bgRef.current.style.opacity = String(bgOp);
      if (overlayRef.current) overlayRef.current.style.opacity = String(bgOp);
      if (liq) {
        const dx = liqWordLine.map((li, wi) => {
          if (li === 2) return calm ? 0 : -cT * 30;
          if (li === 3) return 0;
          const base = calm ? 0 : (li === 0 ? hd.l1 : hd.l2) * shift;
          return base + introOffset(wi);
        });
        // the headline words breathe one after another, left to right: they hold
        // for a long time, go out quickly and come back quickly, so while the
        // first words are already returning the last ones are still on screen
        const pulseOf = (rank: number) => {
          if (!headlinePulse || calm || !liqT0) return 1;
          const tt = (performance.now() - liqT0 - 4500 - rank * 380) / 9000;
          if (tt < 0) return 1;
          const u = tt - Math.floor(tt);
          const sm = (x: number) => x * x * (3 - 2 * x);
          const env =
            u < 0.78
              ? 1
              : u < 0.86
                ? 1 - sm((u - 0.78) / 0.08)
                : u < 0.93
                  ? 0
                  : sm((u - 0.93) / 0.07);
          const e = 0.03 + 0.97 * env;
          return 1 - (1 - e) * (1 - clamp01(p / 0.06));
        };
        let headRank = 0;
        const pulses = liqWordLine.map(li =>
          li === 0 || li === 1 ? pulseOf(headRank++) : 1,
        );
        // the small texts fade in like the DOM ones (0.7 s after 0.3 s)
        const fadeIn = calm
          ? 1
          : clamp01((performance.now() - liqT0 - 300) / 700);
        liq.render({
          dx,
          dy: liqWordLine.map(li => (li === 3 ? bioT * 40 : 0)),
          a: liqWordLine.map((li, wi) =>
            li === 2
              ? fadeIn * (1 - cT)
              : li === 3
                ? fadeIn * (1 - bioT)
                : pulses[wi],
          ),
          alpha: calm ? out : hd.gone ? 0 : 1,
          bgOpacity: bgOp,
          bg: stage.querySelector('.dr-main') as HTMLCanvasElement | null,
        });
      }

      // grid
      const scrollY = gridScroll(p);
      const avail = H - L.top - L.g;
      const landY = H * 0.4;
      const endY = L.gridH <= avail ? L.top : H - L.g - L.gridH;
      const baseY = landY + (endY - landY) * scrollY;
      for (let i = 0; i < cards.length; i++) {
        const el = cards[i];
        const slot = L.slot[i];
        const t = calm
          ? seg(p, PHASE.calmIn[0], PHASE.calmIn[1])
          : gridCard(p, i);
        if (t <= 0) {
          el.style.opacity = '0';
          continue;
        }
        const img = el.firstElementChild as HTMLElement;
        const cap = el.lastElementChild as HTMLElement;
        if (calm) {
          el.style.opacity = String(t);
          el.style.transform =
            'translate(' + px(slot.x) + ',' + px(baseY + slot.y) + ')';
          img.style.width = px(L.tw);
          img.style.height = px(L.th);
          cap.style.opacity = '1';
          continue;
        }
        // from the top edge, where the ribbon left, larger and tipped back
        const k = 1 - t;
        const grow = 1 + 0.4 * k;
        const w = L.tw * grow;
        const h = L.th * grow;
        // each card arrives from its own side, so none crosses a landed one:
        // the first row from the left, the top and the right, later rows from below
        const row = Math.floor(i / L.cols);
        const col = i % L.cols;
        // mosaic: tiles land scattered and tilted, then merge into one photo
        const u = mosaic ? 1 - seg(p, 0.6, 0.86) : 0;
        const jit = MOSAIC_JIT[i % MOSAIC_JIT.length];
        const spreadX = u
          ? ((col - (L.cols - 1) / 2) * 0.22 + jit[0] * 0.1) * L.tw * u
          : 0;
        const spreadY = u ? ((row - 0.5) * 0.3 + jit[1] * 0.1) * L.th * u : 0;
        const sx = slot.x - (w - L.tw) / 2 + spreadX;
        const sy = baseY + slot.y + spreadY;
        let fromX = sx;
        let fromY = sy;
        if (row > 0) fromY = H + h * 0.1;
        else if (col === 0) fromX = -w * 1.05;
        else if (col === L.cols - 1) fromX = W + w * 0.05;
        else fromY = -h * 1.05;
        const x = sx + (fromX - sx) * k;
        const y = sy + (fromY - sy) * k;
        img.style.width = px(w);
        img.style.height = px(h);
        el.style.width = px(w);
        el.style.opacity = String(Math.min(1, t * 3));
        img.style.filter = k > 0.01 ? 'blur(' + (k * 7).toFixed(2) + 'px)' : '';
        el.style.transform =
          'translate(' +
          px(x) +
          ',' +
          px(y) +
          ') rotate(' +
          (u ? jit[2] * u : 0).toFixed(2) +
          'deg) perspective(' +
          px(L.persp) +
          ') rotateX(' +
          (k * 16).toFixed(2) +
          'deg)';
        cap.style.opacity = String(seg(t, 0.8, 1));
      }
    };

    // ---- scroll, autoplay, loop ----
    const target = () => {
      const r = root.getBoundingClientRect();
      const run = r.height - stage.offsetHeight;
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const raw = run > 0 ? clamp01(-(r.top - top) / run) : 0;
      if (!L.mobile || !mobileScreens || mobileScreens >= screens) return raw;
      // Shorter run on phones: up to the helix's end one scrolled pixel is
      // still one old pixel (same pace), the tail is squeezed into what is left.
      const ratio = mobileScreens / screens;
      const end = PHASE.helix[1];
      if (ratio <= end) return raw;
      const knee = end / ratio;
      return raw <= knee
        ? raw * ratio
        : end + ((raw - knee) * (1 - end)) / (1 - knee);
    };
    // autoplay only from the top of the scene, and never under reduced motion
    let auto = autoPlay && !reduced && target() < 0.002;
    let autoT0 = -1;
    const INTRO = 1400;
    const stop = () => {
      if (!auto) return;
      auto = false;
      goal = target();
    };
    let raf = 0;
    let last = performance.now();
    const start = last;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (auto) {
        if (now - start > INTRO) {
          if (autoT0 < 0) autoT0 = now;
          goal = autoProgress(now - autoT0);
        } else goal = 0;
      } else goal = target();
      if (reduced) cur = goal;
      else {
        const k = 1 - Math.exp(-dt / (auto ? 40 : 110));
        cur += (goal - cur) * k;
        if (Math.abs(goal - cur) < 0.00005) cur = goal;
      }
      draw();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    // the loop sleeps while the scene is off screen
    let visible = true;
    const io = new IntersectionObserver(es => {
      visible = es[es.length - 1].isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(root);
    const onUser = () => stop();
    const onScroll = () => {
      if (auto && Math.abs(target() - 0) > 0.002) stop();
    };
    window.addEventListener('wheel', onUser, { passive: true });
    window.addEventListener('touchstart', onUser, { passive: true });
    window.addEventListener('keydown', onUser);
    window.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(() => layout());
    ro.observe(stage);
    relayoutRef.current = layout;
    layout();
    cur = auto ? 0 : target();
    draw(true);
    root.setAttribute('data-ready', 'true');
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('wheel', onUser);
      window.removeEventListener('touchstart', onUser);
      window.removeEventListener('keydown', onUser);
      window.removeEventListener('scroll', onScroll);
      relayoutRef.current = null;
      liq?.destroy();
      root.removeAttribute('data-liquid');
    };
  }, [
    ready,
    reduced,
    mosaic,
    autoPlay,
    greeting,
    name,
    ribbon.length,
    tiles.length,
    headlineFont,
    headlineWeight,
  ]);

  // Folding or unfolding the description changes what the glass has to draw.
  React.useEffect(() => {
    const id = requestAnimationFrame(() => relayoutRef.current?.());
    return () => cancelAnimationFrame(id);
  }, [bioOpen]);

  const letters = (text: string, delay0: number) =>
    Array.from(text).map((c, i) => (
      <span
        key={i}
        className="hrh-ch"
        style={{ animationDelay: delay0 + i * 0.045 + 's' }}
      >
        {c === ' ' ? (
          <span style={{ display: 'inline-block', width: '0.12em' }} />
        ) : (
          c
        )}
      </span>
    ));
  const firstWord = greeting.split(' ')[0];
  const restWords = greeting.slice(firstWord.length);

  return (
    <section
      ref={rootRef}
      className={
        'hrh-root' +
        (headlineGlass ? ' hrh-glass' : '') +
        (className ? ' ' + className : '')
      }
      style={{
        ['--hrh-hd' as string]:
          'calc(' + height + ' * ' + (screens + 1) + ' + ' + stickyTop + ')',
        ['--hrh-hm' as string]:
          'calc(' +
          height +
          ' * ' +
          ((mobileScreens ?? screens) + 1) +
          ' + ' +
          stickyTop +
          ')',
        marginTop: 'calc(-1 * ' + stickyTop + ')',
        ['--hrh-bg' as string]: background,
        ['--hrh-fg' as string]: foreground,
        ['--hrh-head' as string]: headlineFont,
        ['--hrh-hw' as string]: String(headlineWeight),
        ['--hrh-tt' as string]: headlineTransform,
        ['--hrh-ls' as string]: headlineTracking,
        ['--hrh-top' as string]: stickyTop,
      }}
      aria-label={greeting + ' ' + name}
    >
      {fontHref && <link rel="stylesheet" href={fontHref} />}
      {/* Raw text: React would escape ">" in selectors, and a <style> never
          decodes entities, so server and client text would differ. */}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {headlineGlass && (
        <svg
          width="0"
          height="0"
          style={{ position: 'absolute' }}
          aria-hidden="true"
          focusable="false"
        >
          <filter
            id="hrh-liquid"
            x="-5%"
            y="-15%"
            width="110%"
            height="130%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="b" />
            <feSpecularLighting
              in="b"
              surfaceScale="7"
              specularConstant="0.95"
              specularExponent="30"
              lightingColor="#ffffff"
              result="s1"
            >
              <feDistantLight azimuth="225" elevation="38" />
            </feSpecularLighting>
            <feComposite in="s1" in2="SourceAlpha" operator="in" result="h1" />
            <feSpecularLighting
              in="b"
              surfaceScale="7"
              specularConstant="0.7"
              specularExponent="26"
              lightingColor="#8fb4ff"
              result="s2"
            >
              <feDistantLight azimuth="45" elevation="30" />
            </feSpecularLighting>
            <feComposite in="s2" in2="SourceAlpha" operator="in" result="h2" />
            <feMorphology
              in="SourceAlpha"
              operator="erode"
              radius="1.5"
              result="er"
            />
            <feComposite
              in="SourceAlpha"
              in2="er"
              operator="out"
              result="ring"
            />
            <feFlood floodColor="#cfdcff" floodOpacity="0.28" />
            <feComposite in2="ring" operator="in" result="rim" />
            <feFlood floodColor="#d7e3ff" floodOpacity="0.015" />
            <feComposite in2="SourceAlpha" operator="in" result="body" />
            <feMerge>
              <feMergeNode in="body" />
              <feMergeNode in="rim" />
              <feMergeNode in="h2" />
              <feMergeNode in="h1" />
            </feMerge>
          </filter>
        </svg>
      )}
      <div
        ref={stageRef}
        className="hrh-stage"
        style={{
          height,
          width: '100%',
          boxSizing: 'content-box',
          borderTop: stickyTop + ' solid transparent',
        }}
      >
        {backdrop && (
          <div ref={bgRef} className="hrh-bg" aria-hidden="true">
            {backdrop}
          </div>
        )}
        {headlineGlass && (
          <canvas ref={liqRef} className="hrh-liq" aria-hidden="true" />
        )}
        {/* The real heading: one plain-text H1 with the complete headline
            ("greeting name"), so search engines and screen readers get
            "Websites, die überzeugen." The animated per-letter lines below are
            decorative (aria-hidden) and would otherwise split the headline
            into "Websites,die" inside the H1 and "überzeugen." outside of it. */}
        <h1 className="sr-only">{greeting + ' ' + name}</h1>
        {overlay && (
          <div ref={overlayRef} className="hrh-overlay" aria-hidden="true">
            {overlay}
          </div>
        )}
        <div ref={viewRef} className="hrh-view">
          <div className="hrh-scene">
            <div
              ref={l1Ref}
              className="hrh-line"
              style={{ margin: 0 }}
              aria-hidden="true"
            >
              <span data-lead="" style={{ display: 'inline-block' }}>
                {letters(firstWord + ' ', 0.08)}
              </span>
              {letters(
                restWords.trimStart(),
                0.08 + (firstWord.length + 1) * 0.045,
              )}
            </div>
            <div ref={portRef} className="hrh-port">
              <img
                src={portrait}
                alt={portraitAlt}
                width={480}
                height={600}
                style={{ maxWidth: 'none' }}
                draggable={false}
              />
            </div>
            <div ref={l2Ref} className="hrh-line" aria-hidden="true">
              {letters(name, 0.3)}
            </div>
            <div
              ref={groupRef}
              className="hrh-group"
              aria-hidden="true"
              style={{ visibility: 'hidden' }}
            >
              <div ref={screwRef} className="hrh-screw">
                {ribbon.flatMap((pr, i) =>
                  Array.from({ length: HELIX.slices * 2 }, (_, j) => (
                    <div
                      key={i + '-' + j}
                      className="hrh-slice"
                      style={{
                        backgroundImage: 'url(' + JSON.stringify(pr.src) + ')',
                      }}
                    />
                  )),
                )}
              </div>
            </div>
          </div>
        </div>

        <div ref={countRef} className="hrh-count">
          <span className="hrh-fade" style={{ display: 'block' }}>
            {count}
          </span>
          <button
            type="button"
            className="hrh-bio-toggle"
            aria-expanded={bioOpen}
            aria-controls="hrh-bio"
            aria-label={bioToggleLabel}
            onClick={() => setBioOpen(open => !open)}
          >
            {bioOpen ? '∧' : '∨'}
          </button>
          <p id="hrh-bio" className="hrh-bio hrh-fade" data-open={bioOpen}>
            {bio}
          </p>
        </div>

        <div ref={gridRef} className="hrh-grid">
          {tiles.map((pr, i) => (
            <div key={i} className="hrh-card">
              <div className="hrh-card-img">
                {pr.node ? (
                  pr.node
                ) : (
                  <img
                    src={pr.src}
                    alt={pr.title}
                    width={720}
                    height={480}
                    style={{ maxWidth: 'none' }}
                    loading="lazy"
                    draggable={false}
                  />
                )}
              </div>
              <div
                className="hrh-cap"
                style={{ opacity: 0, display: gallery ? 'none' : undefined }}
              >
                <span>{pr.title}</span>
                <span>
                  {i + 1}/{tiles.length}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div ref={footRef} className="hrh-foot">
          {actions ? (
            <div
              className="hrh-fade"
              style={{
                position: 'relative',
                zIndex: 7,
                marginRight: 'clamp(70px,10vw,170px)',
              }}
            >
              {actions}
            </div>
          ) : (
            <span className="hrh-hint hrh-fade">{scrollHint}</span>
          )}
        </div>

        {showNav && (
          <nav className="hrh-nav hrh-fade" aria-label="Main">
            <a href="#">{brand}</a>
            <div className="hrh-links">
              {links.map((l, i) => (
                <React.Fragment key={l.label}>
                  {i > 0 && <span aria-hidden="true">/</span>}
                  <a href={l.href}>{l.label}</a>
                </React.Fragment>
              ))}
            </div>
            <a href={cta.href}>{cta.label}</a>
          </nav>
        )}
      </div>
    </section>
  );
}
