import type { MetadataRoute } from 'next';

import { BLOG_SLUGS } from '@/data/blogSlugs';
import { getData } from '@/utils/getData';
import { SITE_URL } from '@/utils/siteUrl';
import {
  DEFAULT_LOCALE,
  HREFLANG_CODES,
  LOCALES,
  withLocale,
  type Language,
} from '@/utils/localizedPath';

const PAGES: {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}[] = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/services', changeFrequency: 'weekly', priority: 0.9 },
  {
    path: '/website-erstellen-lassen',
    changeFrequency: 'weekly',
    priority: 0.9,
  },
  { path: '/webdesign', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/webentwicklung', changeFrequency: 'weekly', priority: 0.9 },
  {
    path: '/web-app-entwickeln-lassen',
    changeFrequency: 'weekly',
    priority: 0.9,
  },
  { path: '/website-relaunch', changeFrequency: 'weekly', priority: 0.9 },
  {
    path: '/website-fuer-modemarken',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-arztpraxis',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-beauty-studio',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-pizzeria',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-billardclub',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-apartments',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-handwerker',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-autowerkstatt',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-malerbetrieb',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-immobilienmakler',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-unternehmensberater',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-fahrzeugaufbereitung',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/landingpage-erstellen-lassen',
    changeFrequency: 'weekly',
    priority: 0.9,
  },
  {
    path: '/website-fuer-parfuemmarken',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-solarteure',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-klimaanlagenbauer',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-pflegedienste',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  {
    path: '/website-fuer-tattoostudios',
    changeFrequency: 'weekly',
    priority: 0.8,
  },
  { path: '/portfolio', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/prices', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/process', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/impressum', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/ueber-uns', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/blog', changeFrequency: 'weekly', priority: 0.7 },
];

// Real last-content-change dates (from the git history of each page's data and
// component files). Update the date here whenever a page's content really
// changes; pages without an entry keep no lastModified rather than a fake one.
// Blog articles use the `updatedDate` of their own JSON instead.
const contentUpdated: Record<string, string> = {
  '/': '2026-12-23',
  '/services': '2026-12-23',
  '/website-erstellen-lassen': '2026-11-22',
  '/webdesign': '2026-12-20',
  '/webentwicklung': '2026-11-22',
  '/web-app-entwickeln-lassen': '2026-11-22',
  '/website-relaunch': '2026-11-22',
  '/website-fuer-modemarken': '2026-11-22',
  '/website-fuer-arztpraxis': '2026-12-23',
  '/website-fuer-beauty-studio': '2026-12-23',
  '/website-fuer-pizzeria': '2026-12-12',
  '/website-fuer-billardclub': '2026-12-12',
  '/website-fuer-apartments': '2026-12-12',
  '/website-fuer-handwerker': '2026-12-20',
  '/website-fuer-autowerkstatt': '2026-12-12',
  '/website-fuer-malerbetrieb': '2026-12-12',
  '/website-fuer-immobilienmakler': '2026-12-12',
  '/website-fuer-unternehmensberater': '2026-12-12',
  '/website-fuer-fahrzeugaufbereitung': '2026-12-12',
  '/landingpage-erstellen-lassen': '2026-11-22',
  '/website-fuer-parfuemmarken': '2026-12-20',
  '/website-fuer-solarteure': '2026-12-20',
  '/website-fuer-klimaanlagenbauer': '2026-12-20',
  '/website-fuer-pflegedienste': '2026-12-23',
  '/website-fuer-tattoostudios': '2026-12-23',
  '/portfolio': '2026-12-23',
  '/prices': '2026-11-22',
  '/process': '2026-12-12',
  '/contact': '2026-12-12',
  '/privacy': '2026-11-04',
  '/impressum': '2026-11-04',
  '/ueber-uns': '2026-12-12',
  '/blog': '2026-12-12',
};

// Absolute URL for a locale-free path. The German homepage is the bare origin
// (no trailing slash), matching the <link rel="canonical"> that Next.js emits.
function absoluteUrl(path: string, lang: Language) {
  return `${SITE_URL}${withLocale(path, lang)}`.replace(/\/$/, '');
}

function buildLanguageAlternates(path: string) {
  const languages: Record<string, string> = {};

  for (const lang of LOCALES) {
    languages[HREFLANG_CODES[lang]] = absoluteUrl(path, lang);
  }

  languages['x-default'] = absoluteUrl(path, DEFAULT_LOCALE);

  return languages;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // `lastModified` comes from `contentUpdated` (real dates, never "now" on
  // every build). Blog articles carry a real `updatedDate` in their own JSON.
  const localizedEntries = PAGES.flatMap(
    ({ path, changeFrequency, priority }) =>
      LOCALES.map((lang: Language) => ({
        url: absoluteUrl(path, lang),
        ...(contentUpdated[path] && { lastModified: contentUpdated[path] }),
        changeFrequency,
        priority,
        alternates: {
          languages: buildLanguageAlternates(path),
        },
      })),
  );

  const blogArticleEntries = await Promise.all(
    BLOG_SLUGS.flatMap(slug =>
      LOCALES.map(async (lang: Language) => {
        const path = `/blog/${slug}`;
        const article = await getData(`blog/${slug}`, lang);
        const updatedDate: unknown = article.updatedDate;
        const lastModified =
          typeof updatedDate === 'string' &&
          !Number.isNaN(Date.parse(updatedDate))
            ? updatedDate
            : undefined;

        return {
          url: absoluteUrl(path, lang),
          ...(lastModified ? { lastModified } : {}),
          changeFrequency: 'monthly' as const,
          priority: 0.6,
          alternates: {
            languages: buildLanguageAlternates(path),
          },
        };
      }),
    ),
  );

  return [...localizedEntries, ...blogArticleEntries];
}
