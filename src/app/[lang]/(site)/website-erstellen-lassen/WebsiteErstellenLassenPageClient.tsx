'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { ArrowUpRight, HelpCircle } from 'lucide-react';

import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { LocalizedLink } from '@/components/ui/LocalizedLink';
import { AnswerBlock } from '@/components/common/AnswerBlock/AnswerBlock';

type Item = { title: string; description: string };
type FaqItem = { question: string; answer: string };
type DisambiguationItem = { label: string; linkLabel: string; href: string };
type RelatedArticleItem = { label: string; linkLabel: string; href: string };

export type WebsiteErstellenLassenData = {
  answer?: string;
  breadcrumbParentLabel: string;
  hero: { h1?: string; kicker: string; title: string; description: string };
  images: { heroAlt: string };
  forWhom: {
    kicker: string;
    title: string;
    description: string;
    items: Item[];
  };
  offerSection: {
    kicker: string;
    title: string;
    description: string;
    items: Item[];
  };
  approachStatement: { kicker: string; title: string; description: string };
  proofSection: {
    kicker: string;
    title: string;
    description: string;
    projectLabel: string;
    linkLabel: string;
  };
  disambiguation: {
    kicker: string;
    title: string;
    items: DisambiguationItem[];
  };
  faq: { kicker: string; title: string; items: FaqItem[] };
  relatedArticles?: {
    kicker: string;
    title: string;
    items: RelatedArticleItem[];
  };
  cta: {
    kicker: string;
    title: string;
    description: string;
    primaryButton: string;
    secondaryButton: string;
    processLinkLabel: string;
    backToServicesLabel: string;
  };
};

export default function WebsiteErstellenLassenPageClient({
  initialData,
}: {
  initialData: WebsiteErstellenLassenData;
}) {
  const content = initialData;

  const faqStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faq.items.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  return (
    <main className="swiss min-h-screen overflow-hidden bg-[#F7F7F5]/65 text-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
      />

      {/* HERO */}
      <section className="mx-auto max-w-[1700px] px-5 pb-16 pt-[130px] md:px-8 md:pb-24 md:pt-[170px]">
        <Breadcrumbs
          parentLabel={content.breadcrumbParentLabel}
          parentHref="/services"
          currentLabel={content.hero.kicker}
        />

        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[1180px]"
        >
          {/* H1 = the search phrase incl. city; the marketing line is the sub-headline. */}
          <h1 className="font-tenor text-[38px] leading-[1.02] tracking-[-0.04em] text-black md:text-[64px] xl:text-[84px]">
            {content.hero.h1 ?? content.hero.kicker}
          </h1>
          <p className="mt-8 max-w-[960px] font-tenor text-[24px] leading-[1.15] tracking-[-0.02em] text-black/80 md:text-[36px]">
            {content.hero.title}
          </p>
          <p className="mt-6 max-w-[760px] font-montserrat text-[15px] leading-8 text-neutral-500 md:text-[18px]">
            {content.hero.description}
          </p>
          <AnswerBlock text={content.answer} />
        </motion.div>
      </section>

      {/* HERO VISUAL */}
      <section className="px-5 md:px-8">
        <div className="mx-auto max-w-[1700px] overflow-hidden border border-[#111]/[0.12]">
          <Image
            src="/images/services/website-erstellen-lassen-hero.jpg"
            alt={content.images.heroAlt}
            width={1600}
            height={900}
            sizes="(min-width: 1400px) 1600px, 100vw"
            className="h-auto w-full"
          />
        </div>
      </section>

      {/* FOR WHOM */}
      <section className="border-t border-[#111]/[0.12] py-24 md:py-32">
        <div className="mx-auto max-w-[1500px] px-5 md:px-8">
          <div className="mx-auto max-w-[860px] text-center">
            <p className="mb-5 font-montserrat text-xs uppercase tracking-[0.32em] text-neutral-400">
              {content.forWhom.kicker}
            </p>
            <h2 className="font-tenor text-[36px] leading-[1.05] tracking-[-0.03em] text-black md:text-[60px]">
              {content.forWhom.title}
            </h2>
            <p className="mt-7 font-montserrat text-[15px] leading-8 text-neutral-500 md:text-[17px]">
              {content.forWhom.description}
            </p>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {content.forWhom.items.map(item => (
              <div
                key={item.title}
                className="border border-[#111]/[0.12] bg-white/45 p-7 shadow-[0_14px_36px_rgba(0,0,0,0.03)] transition duration-300 hover:-translate-y-[2px] hover:bg-white/70"
              >
                <h3 className="font-tenor text-[26px] leading-[1.05] tracking-[-0.02em] text-black">
                  {item.title}
                </h3>
                <p className="mt-4 font-montserrat text-[14px] leading-7 text-neutral-500">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OFFER */}
      <section className="sw-tint border-t border-[#111]/[0.12] py-24 md:py-32">
        <div className="mx-auto max-w-[1500px] px-5 md:px-8">
          <div className="mx-auto max-w-[860px] text-center">
            <p className="mb-5 font-montserrat text-xs uppercase tracking-[0.32em] text-neutral-400">
              {content.offerSection.kicker}
            </p>
            <h2 className="font-tenor text-[36px] leading-[1.05] tracking-[-0.03em] text-black md:text-[60px]">
              {content.offerSection.title}
            </h2>
            <p className="mt-7 font-montserrat text-[15px] leading-8 text-neutral-500 md:text-[17px]">
              {content.offerSection.description}
            </p>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {content.offerSection.items.map(item => (
              <div
                key={item.title}
                className="min-h-[190px] border border-[#111]/[0.12] bg-white/45 p-7 transition duration-300 hover:-translate-y-[2px] hover:bg-white/75"
              >
                <h3 className="font-tenor text-[26px] leading-[1.05] tracking-[-0.02em] text-black">
                  {item.title}
                </h3>
                <p className="mt-4 font-montserrat text-[14px] leading-7 text-neutral-500">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* APPROACH STATEMENT */}
      <section className="bg-black py-24 text-white md:py-32">
        <div className="mx-auto grid max-w-[1600px] gap-12 px-5 md:px-8 xl:grid-cols-[1fr_0.9fr] xl:gap-20">
          <div>
            <p className="mb-5 font-montserrat text-xs uppercase tracking-[0.32em] text-white/60">
              {content.approachStatement.kicker}
            </p>
            <h2 className="font-tenor text-[44px] leading-[0.95] tracking-[-0.04em] md:text-[84px]">
              {content.approachStatement.title}
            </h2>
          </div>
          <div className="flex items-end">
            <p className="max-w-[620px] font-montserrat text-[16px] leading-9 text-white/70 md:text-[19px]">
              {content.approachStatement.description}
            </p>
          </div>
        </div>
      </section>

      {/* PROOF */}
      <section className="border-t border-[#111]/[0.12] py-24 md:py-32">
        <div className="mx-auto max-w-[1100px] px-5 text-center md:px-8">
          <p className="mb-5 font-montserrat text-xs uppercase tracking-[0.32em] text-neutral-400">
            {content.proofSection.kicker}
          </p>
          <h2 className="font-tenor text-[34px] leading-[1.05] tracking-[-0.02em] text-black md:text-[52px]">
            {content.proofSection.title}
          </h2>
          <p className="mx-auto mt-6 max-w-[640px] font-montserrat text-[15px] leading-8 text-neutral-500 md:text-[17px]">
            {content.proofSection.description}
          </p>
          <p className="mt-4 font-montserrat text-[12px] uppercase tracking-[0.24em] text-black/60">
            {content.proofSection.projectLabel}
          </p>
          <LocalizedLink
            href="/portfolio"
            className="mt-8 inline-flex min-h-[52px] items-center justify-center border border-black px-8 font-montserrat text-[13px] font-semibold uppercase tracking-[0.08em] text-black transition duration-300 hover:bg-black hover:text-white"
          >
            {content.proofSection.linkLabel}
          </LocalizedLink>
        </div>
      </section>

      {/* DISAMBIGUATION */}
      <section className="sw-tint border-t border-[#111]/[0.12] py-16 md:py-20">
        <div className="mx-auto max-w-[1100px] px-5 md:px-8">
          <p className="mb-3 font-montserrat text-xs uppercase tracking-[0.32em] text-neutral-400">
            {content.disambiguation.kicker}
          </p>
          <h2 className="mb-8 font-tenor text-[26px] leading-[1.1] text-black md:text-[34px]">
            {content.disambiguation.title}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {content.disambiguation.items.map(item => (
              <LocalizedLink
                key={item.href}
                href={item.href}
                className="group flex flex-col items-start gap-3 border border-[#111]/[0.12] bg-white/40 px-6 py-5 transition duration-300 hover:bg-white/70 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <span className="font-montserrat text-[14px] leading-6 text-neutral-600">
                  {item.label}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-montserrat text-[13px] font-semibold uppercase tracking-[0.06em] text-black">
                  {item.linkLabel}
                  <ArrowUpRight size={14} strokeWidth={1.8} />
                </span>
              </LocalizedLink>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-[#111]/[0.12] py-24 md:py-32">
        <div className="mx-auto max-w-[1300px] px-5 md:px-8">
          <p className="mb-5 font-montserrat text-xs uppercase tracking-[0.32em] text-neutral-400">
            {content.faq.kicker}
          </p>
          <h2 className="font-tenor text-[36px] leading-[1.05] tracking-[-0.03em] text-black md:text-[54px]">
            {content.faq.title}
          </h2>

          <div className="mt-12 divide-y divide-[#111]/[0.12] border-y border-[#111]/[0.12]">
            {content.faq.items.map(item => (
              <details key={item.question} className="group py-7">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-start justify-between gap-6">
                  <span className="font-tenor text-[22px] leading-[1.1] tracking-[-0.02em] text-black md:text-[30px]">
                    {item.question}
                  </span>
                  <HelpCircle
                    size={24}
                    strokeWidth={1.1}
                    className="mt-1 shrink-0 text-black/40 transition duration-300 group-open:rotate-45"
                  />
                </summary>
                <p className="mt-5 max-w-[820px] font-montserrat text-[14px] leading-8 text-neutral-500 md:text-[16px]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* RELATED ARTICLES */}
      {content.relatedArticles && (
        <section className="sw-tint border-t border-[#111]/[0.12] py-16 md:py-20">
          <div className="mx-auto max-w-[1100px] px-5 md:px-8">
            <p className="mb-3 font-montserrat text-xs uppercase tracking-[0.32em] text-neutral-400">
              {content.relatedArticles.kicker}
            </p>
            <h2 className="mb-8 font-tenor text-[26px] leading-[1.1] text-black md:text-[34px]">
              {content.relatedArticles.title}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {content.relatedArticles.items.map(item => (
                <LocalizedLink
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col items-start gap-3 border border-[#111]/[0.12] bg-white/40 px-6 py-5 transition duration-300 hover:bg-white/70 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <span className="font-montserrat text-[14px] leading-6 text-neutral-600">
                    {item.label}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-montserrat text-[13px] font-semibold uppercase tracking-[0.06em] text-black">
                    {item.linkLabel}
                    <ArrowUpRight size={14} strokeWidth={1.8} />
                  </span>
                </LocalizedLink>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="px-5 py-24 md:px-8 md:py-32">
        <div className="mx-auto max-w-[1500px] bg-[#111111] px-6 py-14 text-center text-white shadow-[0_30px_70px_rgba(0,0,0,0.12)] md:px-10 md:py-20">
          <p className="mb-5 font-montserrat text-xs uppercase tracking-[0.32em] text-white/60">
            {content.cta.kicker}
          </p>
          <h2 className="mx-auto max-w-[900px] font-tenor text-[38px] leading-[1] tracking-[-0.04em] md:text-[68px]">
            {content.cta.title}
          </h2>
          <p className="mx-auto mt-6 max-w-[680px] font-montserrat text-[15px] leading-8 text-white/70 md:text-[18px]">
            {content.cta.description}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <LocalizedLink
              href="/contact"
              className="inline-flex min-h-[56px] items-center justify-center border border-white bg-white px-8 font-montserrat text-[14px] font-semibold uppercase tracking-[0.08em] text-black transition duration-300 hover:-translate-y-[1px]"
            >
              {content.cta.primaryButton}
            </LocalizedLink>
            <LocalizedLink
              href="/prices"
              className="inline-flex min-h-[56px] items-center justify-center border border-white/40 bg-transparent px-8 font-montserrat text-[14px] font-semibold uppercase tracking-[0.08em] text-white transition duration-300 hover:border-white hover:bg-white hover:text-black"
            >
              {content.cta.secondaryButton}
            </LocalizedLink>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <LocalizedLink
              href="/process"
              className="inline-flex min-h-[44px] items-center font-montserrat text-[12px] uppercase tracking-[0.14em] text-white/60 underline-offset-4 transition duration-300 hover:text-white hover:underline"
            >
              {content.cta.processLinkLabel}
            </LocalizedLink>

            <LocalizedLink
              href="/services"
              className="inline-flex min-h-[44px] items-center font-montserrat text-[12px] uppercase tracking-[0.14em] text-white/60 underline-offset-4 transition duration-300 hover:text-white hover:underline"
            >
              {content.cta.backToServicesLabel}
            </LocalizedLink>
          </div>
        </div>
      </section>
    </main>
  );
}
