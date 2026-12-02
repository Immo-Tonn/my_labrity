'use client';

import * as React from 'react';
import {
  createLiquidHeadline,
  type LiquidHeadline,
  type LiquidLine,
} from '@/components/ui/HelixRibbonHero/liquidHeadline';

const MARGIN_Y = 28; // canvas extends above/below the heading for ascenders
const DURATION = 1250;
const STAGGER = 140;

/**
 * Heading rendered as dark liquid-glass letters on a light page. The words stay
 * in the DOM (transparent) for layout, SEO and selection; a WebGL overlay draws
 * them, and each word flies in from alternating sides when it scrolls into view.
 */
export default function LiquidTitle({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const hRef = React.useRef<HTMLHeadingElement>(null);
  const cRef = React.useRef<HTMLCanvasElement>(null);
  const words = React.useMemo(() => text.split(/\s+/).filter(Boolean), [text]);

  React.useEffect(() => {
    const h = hRef.current;
    const canvas = cRef.current;
    if (!h || !canvas) return;
    const liq: LiquidHeadline | null = createLiquidHeadline(canvas, true);
    if (!liq) return;
    h.setAttribute('data-liquid', 'on');

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    let t0 = 0;
    let raf = 0;
    let visible = false;
    let alive = true;
    let count = 0;

    const layout = () => {
      const hr = h.getBoundingClientRect();
      if (!hr.width) return;
      const cs = getComputedStyle(h);
      const size = parseFloat(cs.fontSize);
      const font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
      const ls = parseFloat(cs.letterSpacing) || 0;
      const mctx = document.createElement('canvas').getContext('2d');
      let ascent = size * 0.95;
      if (mctx) {
        mctx.font = font;
        const m = mctx.measureText('H');
        if (m.fontBoundingBoxAscent) ascent = m.fontBoundingBoxAscent;
      }
      const vw = document.documentElement.clientWidth;
      canvas.style.left = -hr.left + 'px';
      canvas.style.top = -MARGIN_Y + 'px';
      canvas.style.width = vw + 'px';
      canvas.style.height = hr.height + MARGIN_Y * 2 + 'px';
      const spans = Array.from(h.querySelectorAll('.lt-w')) as HTMLElement[];
      const lines: LiquidLine[] = spans.map(sp => {
        const r = sp.getBoundingClientRect();
        return {
          chars: Array.from(sp.textContent ?? ''),
          font,
          size,
          spacing: ls,
          spaceW: size * 0.25,
          x: r.left,
          y: r.top - hr.top + MARGIN_Y,
          width: r.width + 8,
          baseline: ascent,
        };
      });
      count = lines.length;
      liq.setLines(lines, vw, hr.height + MARGIN_Y * 2);
      draw();
    };

    const offset = (wi: number, now: number) => {
      if (reduced || !t0) return reduced ? 0 : 1e4;
      const t = (now - t0 - wi * STAGGER) / DURATION;
      if (t >= 1) return 0;
      const k = 1 - Math.pow(1 - Math.max(0, t), 4);
      return (wi % 2 === 0 ? -1 : 1) * (1 - k) * window.innerWidth * 0.85;
    };

    const draw = () => {
      const now = performance.now();
      liq.render({
        dx: Array.from({ length: count }, (_, i) => offset(i, now)),
        alpha: 1,
        bgOpacity: 0,
        bg: null,
      });
      return now;
    };

    const tick = () => {
      raf = 0;
      if (!alive) return;
      const now = draw();
      const done = !t0 ? false : now - t0 > DURATION + STAGGER * count + 50;
      if (visible && !done) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      es => {
        visible = es[es.length - 1].isIntersecting;
        if (visible && !t0) t0 = performance.now() + 100;
        if (visible && !raf) raf = requestAnimationFrame(tick);
      },
      { threshold: 0.35 },
    );
    io.observe(h);
    const ro = new ResizeObserver(() => layout());
    ro.observe(h);
    if (document.fonts?.ready)
      document.fonts.ready.then(() => alive && layout());
    layout();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      liq.destroy();
      h.removeAttribute('data-liquid');
    };
  }, [words]);

  return (
    <h2
      ref={hRef}
      className={`relative ${className}`}
      style={{ position: 'relative' }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html:
            '.lt-w{display:inline}h2[data-liquid=on] .lt-w{color:transparent}.lt-canvas{position:absolute;pointer-events:none;max-width:none}',
        }}
      />
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="lt-w">{w}</span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
      <canvas ref={cRef} className="lt-canvas" aria-hidden="true" />
    </h2>
  );
}
