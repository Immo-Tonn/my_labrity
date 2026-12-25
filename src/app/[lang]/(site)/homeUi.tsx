import type { ComponentProps, JSX, ReactNode } from 'react';

import { LocalizedLink } from '@/components/ui/LocalizedLink';

/**
 * Shared building blocks of the home page, so every section speaks the same
 * visual language: one label, one H2, three button variants.
 */

/** Section label: "■ 0X — TITLE". Numbers run in a row after the hero. */
export function SectionLabel({
  n,
  children,
  dark = false,
}: {
  n: string;
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <p
      className={`flex items-center gap-3 font-montserrat text-[12px] uppercase tracking-[0.22em] ${
        dark ? 'text-white/75' : 'text-[#111]/75'
      }`}
    >
      <span aria-hidden="true" className="h-[7px] w-[7px] bg-[#FF3830]" />
      <span className={dark ? 'text-white' : 'text-[#111]'}>{n}</span>
      <span aria-hidden="true" className="h-px w-8 bg-current opacity-40" />
      {children}
    </p>
  );
}

/** The one H2 style of the page (Inter Tight stays in the hero only). */
export const h2Cls =
  'font-montserrat font-bold text-[clamp(32px,4vw,56px)] leading-[1.05] tracking-[-0.035em]';

export function SectionTitle({
  children,
  className = '',
  ...rest
}: ComponentProps<'h2'>) {
  return (
    <h2 className={`${h2Cls} ${className}`} {...rest}>
      {children}
    </h2>
  );
}

export type ButtonVariant = 'primary' | 'secondary' | 'link';

const base =
  'group inline-flex items-center gap-3 font-montserrat text-[14px] font-medium transition-colors duration-300';
const box = `${base} min-h-[52px] justify-center border px-7`;

function classes(variant: ButtonVariant, dark: boolean, accent: boolean) {
  if (variant === 'link') {
    return dark
      ? `${base} min-h-[44px] text-white underline decoration-white/40 underline-offset-8 hover:decoration-[#FF3830]`
      : `${base} min-h-[44px] text-[#111] underline decoration-[#111]/40 underline-offset-8 hover:decoration-[#FF3830]`;
  }
  if (variant === 'secondary') {
    return dark
      ? `${box} border-white/50 text-white hover:border-white hover:bg-white hover:text-[#111]`
      : `${box} border-[#111] text-[#111] hover:bg-[#111] hover:text-white`;
  }
  // primary; `accent` (red fill) is reserved for the single main CTA.
  if (accent) {
    return `${box} border-[#FF3830] bg-[#FF3830] text-[#111] ${
      dark
        ? 'hover:border-white hover:bg-white'
        : 'hover:border-[#111] hover:bg-[#111] hover:text-white'
    }`;
  }
  return dark
    ? `${box} border-white bg-white text-[#111] hover:border-[#FF3830] hover:bg-[#FF3830]`
    : `${box} border-[#111] bg-[#111] text-white hover:border-[#FF3830] hover:bg-[#FF3830] hover:text-[#111]`;
}

type CommonProps = {
  variant?: ButtonVariant;
  /** Button sits on a dark (#111) surface. */
  dark?: boolean;
  /** Red fill — once per page, final CTA only. */
  accent?: boolean;
  className?: string;
  ariaExpanded?: boolean;
  children: ReactNode;
};

export function HomeButton(
  props: CommonProps & { href: string; onClick?: never },
): JSX.Element;
export function HomeButton(
  props: CommonProps & { href?: never; onClick?: () => void },
): JSX.Element;
export function HomeButton({
  variant = 'primary',
  dark = false,
  accent = false,
  className = '',
  href,
  onClick,
  ariaExpanded,
  children,
}: CommonProps & { href?: string; onClick?: () => void }) {
  const cls = `${classes(variant, dark, accent)} ${className}`.trim();
  if (href) {
    return (
      <LocalizedLink href={href} className={cls}>
        {children}
      </LocalizedLink>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={ariaExpanded}
      className={cls}
    >
      {children}
    </button>
  );
}
