'use client';

import { useLanguage } from '@/utils/LanguageContext';
import type { Language } from '@/utils/localizedPath';

const LABEL: Record<Language, string> = {
  de: 'Kurz gesagt',
  en: 'In short',
  ru: 'Коротко',
  ua: 'Коротко',
};

/**
 * A short, self-contained answer (about 40-60 words) right under the page
 * headline. It states what the page is about in plain sentences, which is what
 * readers, search engines and AI assistants pick up as the direct answer.
 */
export function AnswerBlock({
  text,
  dark = false,
}: {
  text?: string;
  dark?: boolean;
}) {
  const { lang } = useLanguage();

  if (!text) return null;

  return (
    <div
      className={`mt-8 max-w-[760px] border-l-2 pl-5 md:mt-10 ${
        dark ? 'border-[#F7F7F5]/60' : 'border-black'
      }`}
    >
      <p
        className={`mb-2 font-montserrat text-[11px] font-semibold uppercase tracking-[0.2em] ${
          dark ? 'text-[#F7F7F5]/60' : 'text-black/55'
        }`}
      >
        {LABEL[lang]}
      </p>
      <p
        className={`font-montserrat text-[15px] leading-7 md:text-[16px] md:leading-8 ${
          dark ? 'text-[#F7F7F5]/90' : 'text-neutral-700'
        }`}
      >
        {text}
      </p>
    </div>
  );
}
