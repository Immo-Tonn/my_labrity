'use client';

import { useEffect } from 'react';

import DataRain from '@/components/ui/DataRain';
import HelixRibbonHero from '@/components/ui/HelixRibbonHero/HelixRibbonHero';
import { LocalizedLink } from '@/components/ui/LocalizedLink';

type HeroData = {
  kicker: string;
  titleFirst: string;
  description: string;
  primaryButton: string;
  secondaryButton: string;
};

type Project = { title: string; image: string };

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
      greeting={greeting}
      name={name}
      gallery={GALLERY}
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
      background="#111111"
      foreground="#F7F7F5"
      fontHref={null}
      headlineFont="var(--font-intertight)"
      headlineWeight={700}
      headlineGlass
      headlineTransform="none"
      headlineTracking="-0.04em"
      showNav={false}
      actions={
        <div className="flex flex-wrap justify-end gap-3">
          <LocalizedLink
            href="/contact"
            className="inline-flex min-h-[48px] items-center justify-center border border-[#F7F7F5] bg-[#F7F7F5] px-6 font-montserrat text-[13px] font-medium text-[#111] transition-colors duration-300 hover:border-[#FF3830] hover:bg-[#FF3830] hover:text-[#111]"
          >
            {hero.primaryButton}
          </LocalizedLink>
          <LocalizedLink
            href="/portfolio"
            className="inline-flex min-h-[48px] items-center justify-center border border-[#F7F7F5]/60 px-6 font-montserrat text-[13px] font-medium text-[#F7F7F5] transition-colors duration-300 hover:bg-[#F7F7F5] hover:text-[#111]"
          >
            {hero.secondaryButton}
          </LocalizedLink>
        </div>
      }
    />
  );
}
