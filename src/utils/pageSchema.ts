import { buildBreadcrumbSchema } from '@/utils/breadcrumbSchema';
import { SITE_URL } from '@/utils/siteUrl';
import { withLocale, type Language } from '@/utils/localizedPath';

// Page-type structured data (schema.org). It only describes what is visible on
// the page: no ratings, reviews, prices or invented facts.

type PageType = 'AboutPage' | 'ContactPage' | 'CollectionPage';

export function buildWebPageSchema({
  type,
  path,
  lang,
  name,
  description,
  mainEntity,
}: {
  type: PageType;
  path: string;
  lang: Language;
  name: string;
  description: string;
  mainEntity?: Record<string, unknown>;
}) {
  const url = `${SITE_URL}${withLocale(path, lang)}`;

  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: lang === 'ua' ? 'uk' : lang,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
    ...(mainEntity ? { mainEntity } : {}),
  };
}

export function buildItemList(
  items: { name: string; url: string }[],
): Record<string, unknown> {
  return {
    '@type': 'ItemList',
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

const HOME_LABEL: Record<Language, string> = {
  de: 'Startseite',
  en: 'Home',
  ru: 'Главная',
  ua: 'Головна',
};

const TOP_LEVEL_NAME: Record<
  'portfolio' | 'prices' | 'contact' | 'ueber-uns' | 'blog',
  Record<Language, string>
> = {
  portfolio: {
    de: 'Portfolio',
    en: 'Portfolio',
    ru: 'Портфолио',
    ua: 'Портфоліо',
  },
  prices: { de: 'Preise', en: 'Prices', ru: 'Цены', ua: 'Ціни' },
  contact: { de: 'Kontakt', en: 'Contact', ru: 'Контакты', ua: 'Контакти' },
  'ueber-uns': { de: 'Über uns', en: 'About us', ru: 'О нас', ua: 'Про нас' },
  blog: { de: 'Blog', en: 'Blog', ru: 'Блог', ua: 'Блог' },
};

/** Breadcrumb trail "Home > page" for top-level pages. */
export function buildTopLevelBreadcrumb(
  page: keyof typeof TOP_LEVEL_NAME,
  lang: Language,
) {
  return buildBreadcrumbSchema([
    { name: HOME_LABEL[lang], url: withLocale('/', lang) },
    { name: TOP_LEVEL_NAME[page][lang], url: withLocale(`/${page}`, lang) },
  ]);
}
