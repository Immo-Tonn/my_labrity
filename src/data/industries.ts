import type { Language } from '@/utils/localizedPath';

export type IndustryConfig = {
  path: string;
  dataFile: string;
  image: { src: string; width: number; height: number };
  // Host of the live concept site and the language versions it really has.
  // Visitors in a language the concept lacks get the German version.
  demoHost?: string;
  demoLangs?: ReadonlyArray<'de' | 'en' | 'ru' | 'uk'>;
  // Alternatively a fixed address without language versions (real site or a
  // demo that has no /de, /en ... paths).
  demoBase?: string;
  // Pages with several concept projects: one entry per item of
  // `example.facts`, in the same order. Same language versions as demoLangs.
  showcase?: ReadonlyArray<{
    name: string;
    image: string;
    demoHost?: string;
    demoHash?: string;
    // Fixed address of a published site, used instead of demoHost.
    demoBase?: string;
  }>;
};

// Niche landing pages for industries. Each page targets "website for <industry>
// in Münster" intent and points at one concept project from the portfolio.
export const INDUSTRIES = {
  arztpraxis: {
    path: '/website-fuer-arztpraxis',
    dataFile: 'industry-arztpraxis',
    image: {
      src: '/images/projects/hausarztpraxis-weber.webp',
      width: 1600,
      height: 887,
    },
    demoHost: 'hausarzt-concept',
    demoLangs: ['de', 'en', 'uk'],
  },
  'beauty-studio': {
    path: '/website-fuer-beauty-studio',
    dataFile: 'industry-beauty-studio',
    image: {
      src: '/images/projects/lash-studio-demo.webp',
      width: 1600,
      height: 888,
    },
    demoHost: 'beauty-studio-demo-nine',
    demoLangs: ['de', 'en', 'uk'],
  },
  pizzeria: {
    path: '/website-fuer-pizzeria',
    dataFile: 'industry-pizzeria',
    image: {
      src: '/images/projects/pizza-doner.webp',
      width: 1600,
      height: 874,
    },
    demoHost: 'pizza-doner-lieferservice',
    demoLangs: ['de', 'en', 'uk'],
  },
  billardclub: {
    path: '/website-fuer-billardclub',
    dataFile: 'industry-billardclub',
    image: {
      src: '/images/projects/billyard.webp',
      width: 1600,
      height: 966,
    },
    demoHost: 'billyard-nu',
    demoLangs: ['de', 'en', 'ru'],
  },
  apartments: {
    path: '/website-fuer-apartments',
    dataFile: 'industry-apartments',
    image: {
      src: '/images/projects/apartament-demo.webp',
      width: 1600,
      height: 1045,
    },
    demoHost: 'apartament-demo',
    demoLangs: ['de', 'en', 'ru'],
  },
  autowerkstatt: {
    path: '/website-fuer-autowerkstatt',
    dataFile: 'industry-autowerkstatt',
    image: {
      src: '/images/projects/kfz-werkstatt.webp',
      width: 1600,
      height: 974,
    },
    demoHost: 'sto-werkstatt-demo',
    demoLangs: ['de', 'en', 'ru', 'uk'],
  },
  handwerker: {
    path: '/website-fuer-handwerker',
    dataFile: 'industry-handwerker',
    image: {
      src: '/images/projects/renovierung-entruempelung.webp',
      width: 1600,
      height: 960,
    },
    demoHost: 'remont-rot',
    demoLangs: ['de', 'en', 'ru'],
  },
  malerbetrieb: {
    path: '/website-fuer-malerbetrieb',
    dataFile: 'industry-malerbetrieb',
    image: {
      src: '/images/projects/maler-boden.webp',
      width: 1600,
      height: 960,
    },
    demoHost: 'remont-blau-demo',
    demoLangs: ['de', 'en', 'ru'],
  },
  immobilienmakler: {
    path: '/website-fuer-immobilienmakler',
    dataFile: 'industry-immobilienmakler',
    image: {
      src: '/images/projects/immo-tonn-hero.webp',
      width: 2200,
      height: 1077,
    },
    demoBase: 'https://immo-tonn.com',
    demoLangs: ['de', 'en', 'ru'],
    showcase: [
      {
        name: 'ERKER',
        image: '/images/projects/erker.webp',
        demoHost: 'immobilien-demo-rouge',
      },
      {
        name: 'ERKER',
        image: '/images/projects/erker-rechner.webp',
        demoHost: 'immobilien-demo-rouge',
        demoHash: '#rechner',
      },
      {
        name: 'Immo Tonn',
        image: '/images/projects/immo-tonn-hero.webp',
        demoBase: 'https://immo-tonn.com',
      },
    ],
  },
  unternehmensberater: {
    path: '/website-fuer-unternehmensberater',
    dataFile: 'industry-unternehmensberater',
    image: {
      src: '/images/projects/premium-consulting.webp',
      width: 1600,
      height: 888,
    },
    demoHost: 'premium-consulting-template',
    demoLangs: ['de', 'en', 'ru', 'uk'],
  },
  fahrzeugaufbereitung: {
    path: '/website-fuer-fahrzeugaufbereitung',
    dataFile: 'industry-fahrzeugaufbereitung',
    image: {
      src: '/images/projects/auto-detailing.webp',
      width: 1600,
      height: 895,
    },
    demoBase: 'https://auto-detailing-demo-psi.vercel.app',
  },
  parfuemmarken: {
    path: '/website-fuer-parfuemmarken',
    dataFile: 'industry-parfuemmarken',
    image: { src: '/images/projects/nebule.webp', width: 1600, height: 900 },
    demoBase: 'https://nebule-vert.vercel.app',
  },
  solarteure: {
    path: '/website-fuer-solarteure',
    dataFile: 'industry-solarteure',
    image: { src: '/images/projects/sone.webp', width: 1600, height: 1000 },
    demoHost: 'sone-lemon',
    demoLangs: ['de', 'en', 'ru'],
  },
  klimaanlagenbauer: {
    path: '/website-fuer-klimaanlagenbauer',
    dataFile: 'industry-klimaanlagenbauer',
    image: { src: '/images/projects/frostwerk.webp', width: 1600, height: 900 },
    demoHost: 'clima-pi-ten',
    demoLangs: ['de', 'en', 'ru'],
  },
  pflegedienste: {
    path: '/website-fuer-pflegedienste',
    dataFile: 'industry-pflegedienste',
    image: { src: '/images/projects/handwarm.webp', width: 1600, height: 900 },
    demoHost: 'handwarm',
    demoLangs: ['de', 'en', 'ru'],
  },
  tattoostudios: {
    path: '/website-fuer-tattoostudios',
    dataFile: 'industry-tattoostudios',
    image: { src: '/images/projects/form-ink.webp', width: 1600, height: 900 },
    demoHost: 'form-ink',
    demoLangs: ['de', 'en', 'ru'],
    showcase: [
      {
        name: 'FORM INK',
        image: '/images/projects/form-ink.webp',
        demoHost: 'form-ink',
      },
      {
        name: 'MASSE',
        image: '/images/projects/masse.webp',
        demoHost: 'masse-film',
      },
      {
        name: 'BLEIBT',
        image: '/images/projects/bleibt.webp',
        demoHost: 'bleibt-magazin',
      },
    ],
  },
} as const satisfies Record<string, IndustryConfig>;

export type IndustrySlug = keyof typeof INDUSTRIES;

const DEMO_LANG: Record<Language, 'de' | 'en' | 'ru' | 'uk'> = {
  de: 'de',
  en: 'en',
  ru: 'ru',
  ua: 'uk',
};

function demoPath(config: IndustryConfig, lang: Language) {
  const want = DEMO_LANG[lang];
  return (config.demoLangs ?? []).includes(want) ? want : 'de';
}

export function industryDemoUrl(slug: IndustrySlug, lang: Language) {
  const config: IndustryConfig = INDUSTRIES[slug];
  if (config.demoBase) return config.demoBase;

  return `https://${config.demoHost}.vercel.app/${demoPath(config, lang)}`;
}

export function industryShowcase(slug: IndustrySlug, lang: Language) {
  const config: IndustryConfig = INDUSTRIES[slug];
  return config.showcase?.map(
    ({ name, image, demoHost, demoHash, demoBase }) => ({
      name,
      image,
      href:
        demoBase ??
        `https://${demoHost}.vercel.app/${demoPath(config, lang)}${demoHash ?? ''}`,
    }),
  );
}
