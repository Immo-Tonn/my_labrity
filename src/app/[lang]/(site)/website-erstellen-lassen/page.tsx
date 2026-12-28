import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getData } from '@/utils/getData';
import { buildHreflangAlternates } from '@/utils/hreflangAlternates';
import { buildOpenGraph } from '@/utils/openGraph';
import { buildTwitter } from '@/utils/twitter';
import { buildBreadcrumbSchema } from '@/utils/breadcrumbSchema';
import { isLanguage, withLocale, type Language } from '@/utils/localizedPath';
import WebsiteErstellenLassenPageClient, {
  type WebsiteErstellenLassenData,
} from './WebsiteErstellenLassenPageClient';

const PATH = '/website-erstellen-lassen';

const META: Record<Language, { title: string; description: string }> = {
  de: {
    title: 'Website erstellen lassen in Münster | Labrity',
    description:
      'Website erstellen lassen in Münster: Konzept, Design und Umsetzung für Selbstständige und kleine Unternehmen – von der ersten Idee bis zum Launch.',
  },
  en: {
    title: 'Website Design & Build in Münster | Labrity',
    description:
      'Have a website built by a studio in Münster: concept, design and build for freelancers and small businesses, from first idea to launch.',
  },
  ru: {
    title: 'Разработка сайта в Мюнстере | Labrity',
    description:
      'Заказать разработку сайта в Мюнстере: концепция, дизайн и реализация для предпринимателей и малого бизнеса — от идеи до запуска.',
  },
  ua: {
    title: 'Розробка сайту в Мюнстері | Labrity',
    description:
      'Замовити розробку сайту в Мюнстері: концепція, дизайн і реалізація для підприємців і малого бізнесу — від ідеї до запуску.',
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

export default async function WebsiteErstellenLassenPage(props: {
  params: Promise<PageParams>;
}) {
  const params = await props.params;
  if (!isLanguage(params.lang)) notFound();

  const initialData: WebsiteErstellenLassenData = await getData(
    'website-erstellen-lassen',
    params.lang,
  );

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
      <WebsiteErstellenLassenPageClient initialData={initialData} />
    </>
  );
}
