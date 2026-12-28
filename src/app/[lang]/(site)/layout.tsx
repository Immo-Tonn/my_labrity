import { LanguageProvider } from '@/utils/LanguageContext';
import './globals.css';
import type { Metadata } from 'next';
import Script from 'next/script';
import { notFound } from 'next/navigation';
import { Inter_Tight, Montserrat, Tenor_Sans } from 'next/font/google';

import { ActivityTracker } from '@/components/common/ActivityTracker/ActivityTracker';
import CookieConsent from '@/components/common/CookieConsent';
// import SiteBackground from '@/components/common/SiteBackground';
import NavProgress from '@/components/common/NavProgress';
import SwissMotion from '@/components/common/SwissMotion';
import QuizProvider from '@/components/quiz/QuizProvider';
import { classnames } from '@/utils/classnames';
import { Footer } from '@/layout/Footer';
import { Header } from '@/layout/Header';
import FakeAiChat from '@/components/common/FakeAiChat';
import LiveActivity from '@/components/common/LiveActivity';
import { SITE_URL } from '@/utils/siteUrl';
import { getData } from '@/utils/getData';
import { buildOpenGraph } from '@/utils/openGraph';
import {
  HREFLANG_CODES,
  isLanguage,
  LOCALES,
  withLocale,
  type Language,
} from '@/utils/localizedPath';

const montserrat = Montserrat({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '600'],
  display: 'swap',
  variable: '--font-montserrat',
});

const interTight = Inter_Tight({
  subsets: ['cyrillic', 'latin'],
  weight: ['600', '700'],
  display: 'swap',
  variable: '--font-intertight',
});

const tenor = Tenor_Sans({
  subsets: ['cyrillic', 'latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-tenor',
});

// Organization + WebSite, linked via stable @id so they read as one graph.
// FAQPage schema deliberately lives on /prices (the only page with a real,
// visible FAQ block) instead of here, so it always matches what's on screen —
// see prices/page.tsx.
function buildStructuredData(lang: Language, description: string) {
  const organizationId = `${SITE_URL}/#organization`;
  const websiteId = `${SITE_URL}/#website`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'ProfessionalService'],
        '@id': organizationId,
        name: 'Labrity',
        url: SITE_URL,
        // Taken from the owner's own Google Business Profile (same data as
        // there, so name/address/phone stay consistent across the web).
        telephone: '+49 174 3454419',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Sessendrupweg 54',
          postalCode: '48161',
          addressLocality: 'Münster',
          addressCountry: 'DE',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 52.0008871,
          longitude: 7.5519881,
        },
        hasMap:
          'https://www.google.com/maps/place/Labrity/@52.0008871,7.5519881,17z',
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '09:00',
            closes: '18:00',
          },
        ],
        logo: `${SITE_URL}/images/logo-white.svg`,
        description,
        areaServed: {
          '@type': 'Country',
          name: 'Germany',
        },
        // Only reliably-verified official profiles — LinkedIn isn't listed
        // here because no official Labrity LinkedIn profile is confirmed yet.
        sameAs: [
          'https://www.instagram.com/labrity_it/',
          'https://www.facebook.com/share/1Wo19A6T3M/',
        ],
        knowsAbout: [
          'Webdesign',
          'Next.js',
          'SEO',
          'Landingpages',
          'Business Websites',
          'React Development',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: 'Labrity',
        url: SITE_URL,
        inLanguage: HREFLANG_CODES[lang],
        publisher: { '@id': organizationId },
      },
    ],
  };
}

export async function generateStaticParams() {
  return LOCALES.map(lang => ({ lang }));
}

type LayoutParams = { lang: string };

export async function generateMetadata(props: {
  params: Promise<LayoutParams>;
}): Promise<Metadata> {
  const params = await props.params;
  if (!isLanguage(params.lang)) notFound();

  const meta = await getData('meta', params.lang);
  const { title, description, keywords, manifest, openGraph, icons } = meta;
  const canonical = withLocale('/', params.lang);

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords,
    icons,
    manifest,
    openGraph: await buildOpenGraph(
      params.lang,
      canonical,
      openGraph.title,
      openGraph.description,
    ),
    twitter: {
      card: 'summary_large_image',
      title: openGraph.title,
      description: openGraph.description,
      images: openGraph.images.map((img: { url: string }) => img.url),
    },
  };
}

export default async function RootLayout(
  props: Readonly<{
    children: React.ReactNode;
    params: Promise<LayoutParams>;
  }>,
) {
  const { children } = props;
  const params = await props.params;

  if (!isLanguage(params.lang)) notFound();

  const lang: Language = params.lang;
  const meta = await getData('meta', lang);
  const structuredData = buildStructuredData(lang, meta.description);

  // Navigation + footer copy are loaded on the server so the first HTML
  // response already contains <nav>, the page links and <footer>.
  const [navLinks, common, webApps, serviceLinks] = await Promise.all([
    getData('header', lang),
    getData('common', lang),
    getData('web-apps', lang),
    getData('service-links', lang),
  ]);

  // Every service / industry page plus "About us", linked from the footer of
  // every page (internal linking).
  const footerServiceLinks = [
    ...serviceLinks.items.map((item: { title: string; href: string }) => ({
      label: item.title,
      href: item.href,
    })),
    { label: common.layout.footer.about, href: '/ueber-uns' },
  ];

  return (
    <html lang={HREFLANG_CODES[lang]} className="!scroll-smooth">
      <body
        className={classnames(
          montserrat.variable,
          tenor.variable,
          interTight.variable,
          'flex min-h-screen flex-col overflow-x-hidden bg-mainBcg',
        )}
      >
        {/* Consent Mode v2 defaults: everything denied before any Google tag
            exists. gtag.js itself is only loaded after analytics consent
            (see CookieConsent), so nothing is sent to Google before that. */}
        <Script id="consent-default" strategy="beforeInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});`}
        </Script>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />

        <LanguageProvider lang={lang}>
          {/* Site background video is temporarily off. To bring it back,
              uncomment the line below (the footer toggle appears with it). */}
          {/* <SiteBackground /> */}

          <QuizProvider>
            <a href="#main-content" className="skip-link">
              {common.skipLink}
            </a>

            <Header
              navLinks={navLinks}
              socials={common.socials}
              burgerLabel={common.layout['aria-label'].burger}
              closeLabel={common.layout['aria-label'].btnClose}
            />

            <div id="main-content" tabIndex={-1} className="flex-grow">
              {children}
            </div>

            <Footer
              serviceLinks={footerServiceLinks}
              serviceLinksLabel={serviceLinks.title}
              toTopLabel={common.footerLabelToTop}
              webLabel={common.layout.footer.web}
              policyLabel={common.footerLabelPolicy}
              impressumLabel={common.footerLabelImpressum}
              cookiesLabel={common.footerLabelCookies}
              bgPauseLabel={webApps.visual.pauseLabel}
              bgPlayLabel={webApps.visual.playLabel}
            />

            <LiveActivity />

            <FakeAiChat />
          </QuizProvider>

          <CookieConsent />
          <ActivityTracker />

          <SwissMotion />
          <NavProgress />

          {/* Framer-motion blocks start at opacity 0 in the server HTML. */}
          <noscript>
            <style>{`main [style*=opacity\\:0]{opacity:1!important;transform:none!important}`}</style>
          </noscript>
        </LanguageProvider>
      </body>
    </html>
  );
}
