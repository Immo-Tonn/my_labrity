import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getData } from '@/utils/getData';
import { buildHreflangAlternates } from '@/utils/hreflangAlternates';
import { buildOpenGraph } from '@/utils/openGraph';
import { buildTwitter } from '@/utils/twitter';
import { isLanguage, withLocale, type Language } from '@/utils/localizedPath';
import {
  buildTopLevelBreadcrumb,
  buildWebPageSchema,
} from '@/utils/pageSchema';
import ContactPageClient, { type ContactData } from './ContactPageClient';

const PATH = '/contact';

const META: Record<Language, { title: string; description: string }> = {
  de: {
    title: 'Kontakt: Website-Anfrage in Münster | Labrity',
    description:
      'Labrity aus Münster entwickelt digitale Auftritte für Unternehmen in Nordrhein-Westfalen und deutschlandweit. Erzählen Sie uns von Ihrem Projekt.',
  },
  en: {
    title: 'Contact: Website Enquiry in Münster | Labrity',
    description:
      'Labrity, based in Münster, builds digital presences for businesses across North Rhine-Westphalia and throughout Germany. Tell us about your project.',
  },
  ru: {
    title: 'Контакты: заявка на сайт в Мюнстере | Labrity',
    description:
      'Labrity из Мюнстера создаёт цифровые проекты для компаний в Северном Рейне-Вестфалии и по всей Германии. Расскажите нам о вашем проекте.',
  },
  ua: {
    title: 'Контакти: заявка на сайт у Мюнстері | Labrity',
    description:
      'Labrity з Мюнстера створює цифрові проєкти для компаній у Північному Рейні-Вестфалії та по всій Німеччині. Розкажіть нам про ваш проєкт.',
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

export default async function ContactPage(props: {
  params: Promise<PageParams>;
}) {
  const params = await props.params;
  if (!isLanguage(params.lang)) notFound();

  const initialData: ContactData = await getData('contact', params.lang);

  const { title, description } = META[params.lang];
  const schema = buildWebPageSchema({
    type: 'ContactPage',
    path: PATH,
    lang: params.lang,
    name: title.replace(/ \| Labrity$/, ''),
    description,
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
            buildTopLevelBreadcrumb('contact', params.lang),
          ),
        }}
      />
      <ContactPageClient initialData={initialData} />
    </>
  );
}
