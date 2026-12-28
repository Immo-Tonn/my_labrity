import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getData } from '@/utils/getData';
import { buildHreflangAlternates } from '@/utils/hreflangAlternates';
import { buildOpenGraph } from '@/utils/openGraph';
import { buildTwitter } from '@/utils/twitter';
import { isLanguage, withLocale, type Language } from '@/utils/localizedPath';
import {
  buildItemList,
  buildTopLevelBreadcrumb,
  buildWebPageSchema,
} from '@/utils/pageSchema';
import PortfolioPageClient, { type PortfolioData } from './PortfolioPageClient';

const PATH = '/portfolio';

const META: Record<Language, { title: string; description: string }> = {
  de: {
    title: 'Portfolio – Referenzprojekte | Labrity',
    description:
      'Ausgewählte Projekte, die zeigen, wie wir Ästhetik, Strategie und Performance zu einer digitalen Präsenz auf Premium-Niveau verbinden.',
  },
  en: {
    title: 'Portfolio – Reference Projects | Labrity',
    description:
      'Selected projects showing how we combine aesthetics, strategy and performance into a premium digital presence.',
  },
  ru: {
    title: 'Портфолио – Примеры работ | Labrity',
    description:
      'Избранные проекты, которые показывают, как мы соединяем эстетику, стратегию и эффективность в сильное цифровое присутствие premium-уровня.',
  },
  ua: {
    title: 'Портфоліо – Приклади робіт | Labrity',
    description:
      'Обрані проєкти, що показують, як ми поєднуємо естетику, стратегію та ефективність у premium цифрову присутність.',
  },
};

type PageParams = { lang: string };

export async function generateMetadata(props: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const params = await props.params;
  if (!isLanguage(params.lang)) notFound();

  const { title, description } = META[params.lang];
  const canonical = withLocale(PATH, params.lang);

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: buildHreflangAlternates(PATH),
    },
    openGraph: await buildOpenGraph(params.lang, canonical, title, description),
    twitter: await buildTwitter(params.lang, title, description),
  };
}

export default async function PortfolioPage(props: {
  params: Promise<PageParams>;
}) {
  const params = await props.params;
  if (!isLanguage(params.lang)) notFound();

  const home = await getData('home', params.lang);
  const webApps = await getData('web-apps', params.lang);
  const initialData: PortfolioData = home.portfolio;
  const { title, description } = META[params.lang];

  // CollectionPage with the list of projects shown on the page.
  const schema = buildWebPageSchema({
    type: 'CollectionPage',
    path: PATH,
    lang: params.lang,
    name: title.replace(/ \| Labrity$/, ''),
    description,
    mainEntity: buildItemList(
      (home.portfolio.items as { title: string; href: string }[]).map(item => ({
        name: item.title,
        url: item.href,
      })),
    ),
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildTopLevelBreadcrumb('portfolio', params.lang),
          ),
        }}
      />
      <PortfolioPageClient
        initialData={initialData}
        video={{
          pauseLabel: webApps.visual.pauseLabel,
          playLabel: webApps.visual.playLabel,
        }}
      />
    </>
  );
}
