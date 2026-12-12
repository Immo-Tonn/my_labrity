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
