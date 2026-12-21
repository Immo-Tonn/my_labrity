'use client';

import { useEffect } from 'react';

// import DataRain from '@/components/ui/DataRain'; // mouse-following particles, replaced by FluidType
import FluidType from '@/components/ui/fluid-type';
import HorizonBackdrop from '@/components/ui/horizon-backdrop';
import HelixRibbonHero from '@/components/ui/HelixRibbonHero/HelixRibbonHero';
import { LocalizedLink } from '@/components/ui/LocalizedLink';
import { useLanguage } from '@/utils/LanguageContext';

type HeroData = {
  kicker: string;
  titleFirst: string;
  description: string;
  primaryButton: string;
  secondaryButton: string;
};

type Project = { title: string; image: string };

// Label of the arrow that unfolds the description on phones.
const BIO_TOGGLE_LABEL: Record<string, string> = {
  de: 'Beschreibung anzeigen',
  en: 'Show description',
  ru: 'Показать описание',
  ua: 'Показати опис',
};

// Closing mosaic: six photos that scatter, then merge into one picture.
const GALLERY = [1, 2, 3, 4, 5, 6].map(n => ({
  src: `/images/home/mosaic/mosaic-${n}.webp`,
  title: '',
}));

// Pre-cropped 3:2 versions of all project screenshots.
const helixSrc = (image: string) =>
  `/images/home/helix/${image.split('/').pop() ?? ''}`;

export default function HomeHelixHero({
  hero,
  projects,
  scrollLabel,
}: {
  hero: HeroData;
  projects: Project[];
  scrollLabel: string;
}) {
  const { lang } = useLanguage();
  // The ribbon paints its project shots as CSS backgrounds, which the browser
  // only fetches and decodes once they scroll into view. Warm them up now.
  const warmKey = [
    ...projects.map(project => helixSrc(project.image)),
    ...GALLERY.map(tile => tile.src),
  ].join('|');

  useEffect(() => {
    const images = warmKey.split('|').map(src => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      return img;
    });
    images.forEach(img => img.decode?.().catch(() => undefined));
  }, [warmKey]);

  const words = hero.titleFirst.trim().split(/\s+/);
  const name = words.pop() ?? '';
  const greeting = words.join(' ');

  return (
    <HelixRibbonHero
      height="calc(100svh - 77px)"
      stickyTop="77px"
      screens={4}
      mobileScreens={3.7}
      greeting={greeting}
      name={name}
      gallery={GALLERY}
      overlay={
        // The cursor lights up the glass headline itself (same words, size
        // and place as the liquid-glass text, also while it slides apart).
        <FluidType
          lines={[greeting, name]}
          anchorTo=".hrh-line"
          letterWave
          globalPointer
          heading={false}
          autoSweep={false}
          brush={170}
          spill={0.9}
          spillColor={1}
          tint={0.004}
          outline="rgba(255,255,255,0.4)"
        />
      }
      backdrop={<HorizonBackdrop />}
      /* Old backdrop (mouse-following particles), kept for rollback:
      backdrop={
        <div
          style={{
            position: 'absolute',
            inset: 0,
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0, #000 90px)',
            maskImage: 'linear-gradient(to bottom, transparent 0, #000 90px)',
          }}
        >
          <DataRain
            fullscreen={false}
            count={1000}
            palette={{ calm: '#8E99B0', mid: '#6F8DE0', hot: '#C9D6F5' }}
          />
        </div>
      }
      */
      gridCols={3}
      mosaic
      tileRatio={0.8}
      portrait="/images/home/hero-tablet.jpg"
      portraitAlt=""
      projects={projects.map(project => ({
        src: helixSrc(project.image),
        title: project.title,
      }))}
      count={`( ${hero.kicker} )`}
      bio={hero.description}
      scrollHint={scrollLabel}
      bioToggleLabel={BIO_TOGGLE_LABEL[lang] ?? BIO_TOGGLE_LABEL.en}
      background="#000000"
      foreground="#F7F7F5"
      fontHref={null}
      headlineFont="var(--font-intertight)"
      headlineWeight={700}
      headlineGlass
      headlineHidden
      headlineTransform="none"
      headlineTracking="-0.04em"
      showNav={false}
      actions={
        <div className="flex flex-wrap justify-end gap-3">
          <GlassLink href="/contact" strong>
            {hero.primaryButton}
          </GlassLink>
          <GlassLink href="/portfolio">{hero.secondaryButton}</GlassLink>
          <GlassFilter />
        </div>
      }
    />
  );
}

const GLASS_RING =
  'shadow-[0_0_8px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.08),inset_3px_3px_0.5px_-3.5px_rgba(255,255,255,0.09),inset_-3px_-3px_0.5px_-3.5px_rgba(255,255,255,0.85),inset_1px_1px_1px_-0.5px_rgba(255,255,255,0.6),inset_-1px_-1px_1px_-0.5px_rgba(255,255,255,0.6),inset_0_0_6px_6px_rgba(255,255,255,0.12),inset_0_0_2px_2px_rgba(255,255,255,0.06),0_0_12px_rgba(0,0,0,0.15)]';

/** Liquid-glass button: refracts whatever is behind it (the DataRain canvas). */
function GlassLink({
  href,
  strong,
  children,
}: {
  href: string;
  strong?: boolean;
  children: React.ReactNode;
}) {
  return (
    <LocalizedLink
      href={href}
      className="hrh-btn group relative inline-flex min-h-[48px] items-center justify-center rounded-none px-7 font-montserrat text-[13px] font-medium text-[#F7F7F5] transition-transform duration-300 hover:scale-105 active:scale-[0.97]"
    >
      <span
        aria-hidden
        className={`absolute inset-0 z-0 rounded-none transition-all ${GLASS_RING} ${strong ? 'bg-white/10' : ''}`}
      />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 overflow-hidden rounded-none backdrop-blur-[6px]"
        style={{ backdropFilter: 'url("#hero-container-glass") blur(2px)' }}
      />
      <span className="relative z-10">{children}</span>
    </LocalizedLink>
  );
}

function GlassFilter() {
  return (
    <svg className="hidden" aria-hidden>
      <defs>
        <filter
          id="hero-container-glass"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.05 0.05"
            numOctaves="1"
            seed="1"
            result="turbulence"
          />
          <feGaussianBlur
            in="turbulence"
            stdDeviation="2"
            result="blurredNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="blurredNoise"
            scale="70"
            xChannelSelector="R"
            yChannelSelector="B"
            result="displaced"
          />
          <feGaussianBlur in="displaced" stdDeviation="4" result="finalBlur" />
          <feComposite in="finalBlur" in2="finalBlur" operator="over" />
        </filter>
      </defs>
    </svg>
  );
}
