import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getData } from '@/utils/getData';
import { buildHreflangAlternates } from '@/utils/hreflangAlternates';
import { buildOpenGraph } from '@/utils/openGraph';
import { buildTwitter } from '@/utils/twitter';
import { buildBreadcrumbSchema } from '@/utils/breadcrumbSchema';
import { isLanguage, withLocale, type Language } from '@/utils/localizedPath';
import WebdesignPageClient, { type WebdesignData } from './WebdesignPageClient';

const PATH = '/webdesign';

const META: Record<Language, { title: string; description: string }> = {
  de: {
    title: 'Webdesign in Münster für Selbstständige & Firmen | Labrity',
    description:
      'Webdesign aus Münster: klare Struktur und hochwertige Optik, die Vertrauen schafft – für Selbstständige und kleine Unternehmen in Deutschland.',
  },
  en: {
    title: 'Web Design in Münster for Small Businesses | Labrity',
    description:
      'Web design from Münster with a clear structure and a premium look that builds trust – for freelancers and small businesses across Germany.',
  },
  ru: {
    title: 'Веб-дизайн в Мюнстере для малого бизнеса | Labrity',
    description:
      'Веб-дизайн из Мюнстера: чёткая структура и качественная эстетика, которые вызывают доверие, — для предпринимателей и малого бизнеса в Германии.',
  },
  ua: {
    title: 'Веб-дизайн у Мюнстері для малого бізнесу | Labrity',
    description:
      'Веб-дизайн із Мюнстера: чітка структура та якісна естетика, що викликають довіру, — для підприємців і малого бізнесу в Німеччині.',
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

export default async function WebdesignPage(props: {
  params: Promise<PageParams>;
}) {
  const params = await props.params;
  if (!isLanguage(params.lang)) notFound();

  const initialData: WebdesignData = await getData('webdesign', params.lang);

  const breadcrumbSchema = buildBreadcrumbSchema([
    {
      name: initialData.breadcrumbParentLabel,
      url: withLocale('/services', params.lang),
    },
    { name: initialData.hero.kicker, url: withLocale(PATH, params.lang) },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <WebdesignPageClient initialData={initialData} />
    </>
  );
}
