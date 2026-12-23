#!/usr/bin/env node
// Generates public/llms.txt (short index with a description per page) and
// public/llms-full.txt (the key content of every page as Markdown) from the
// German content files in src/data/de. Run it after content changes:
//   npm run llms:generate
// The first block of llms.txt (company line and contact) is kept from the
// existing file; everything below it is regenerated.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SITE = 'https://www.labrity.com';
const DATA = path.join(ROOT, 'src/data/de');
const PUBLIC = path.join(ROOT, 'public');

const read = name => JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8'));
const firstSentence = text => {
  const m = String(text).match(/^.*?[.!?](?=\s|$)/);
  return (m ? m[0] : String(text)).trim();
};

// path, data file, label for llms.txt
const SERVICES = [
  ['/website-erstellen-lassen', 'website-erstellen-lassen.json'],
  ['/webdesign', 'webdesign.json'],
  ['/webentwicklung', 'webentwicklung.json'],
  ['/web-app-entwickeln-lassen', 'web-apps.json'],
  ['/website-relaunch', 'website-relaunch.json'],
  ['/landingpage-erstellen-lassen', 'landingpage-erstellen-lassen.json'],
];
const INDUSTRIES = [
  ['/website-fuer-modemarken', 'fashion-brands.json'],
  ...[
    'arztpraxis',
    'beauty-studio',
    'pizzeria',
    'billardclub',
    'apartments',
    'handwerker',
    'autowerkstatt',
    'parfuemmarken',
    'solarteure',
    'klimaanlagenbauer',
    'pflegedienste',
    'tattoostudios',
    'malerbetrieb',
    'immobilienmakler',
    'unternehmensberater',
    'fahrzeugaufbereitung',
  ].map(s => [`/website-fuer-${s}`, `industry-${s}.json`]),
];
const INFO = [
  ['/prices', 'prices.json', 'Preise und Pakete'],
  ['/process', 'process.json', 'Ablauf eines Projekts'],
];

const heading = d =>
  d.hero?.h1 || d.hero?.kicker || d.hero?.title || d.title || '';

// ---------- llms.txt ----------
const existing = fs.readFileSync(path.join(PUBLIC, 'llms.txt'), 'utf8');
const header = existing.split('\n## ')[0].trimEnd();

const link = ([p, file, label]) => {
  const d = read(file);
  const name = label || heading(d);
  const desc = d.answer ? firstSentence(d.answer) : '';
  return `- [${name}](${SITE}${p})${desc ? `: ${desc}` : ''}`;
};

const blogDir = path.join(DATA, 'blog');
const articles = fs
  .readdirSync(blogDir)
  .filter(f => f.endsWith('.json') && f !== 'index.json')
  .map(f => ({
    slug: f.replace('.json', ''),
    ...JSON.parse(fs.readFileSync(path.join(blogDir, f), 'utf8')),
  }))
  .filter(a => a.meta);

const lines = [
  header,
  '',
  '## Leistungen',
  `- [Leistungen im Überblick](${SITE}/services): Websites, Webdesign, Entwicklung, Relaunch`,
  ...SERVICES.map(link),
  '',
  '## Branchen (Websites für ... in Münster)',
  ...INDUSTRIES.map(link),
  '',
  '## Informationen',
  ...INFO.map(link),
  `- [Projekte und Referenzen](${SITE}/portfolio): Beispielprojekte und Konzeptprojekte`,
  `- [Über uns](${SITE}/ueber-uns)`,
  `- [Kontakt](${SITE}/contact)`,
  '',
  '## Blog',
  `- [Blog](${SITE}/blog): Ratgeber zu Website, Webdesign und SEO`,
  ...articles.map(
    a =>
      `- [${a.breadcrumbLabel || a.meta.title}](${SITE}/blog/${a.slug}): ${firstSentence(a.meta.description)}`,
  ),
  '',
  '## Optional',
  `- [Vollständiger Inhalt als Markdown](${SITE}/llms-full.txt)`,
  `- [Sitemap](${SITE}/sitemap.xml)`,
  `- [English version](${SITE}/en)`,
  `- [Русская версия](${SITE}/ru)`,
  `- [Українська версія](${SITE}/ua)`,
  '',
];
fs.writeFileSync(path.join(PUBLIC, 'llms.txt'), lines.join('\n'));

// ---------- llms-full.txt ----------
const out = [
  header.replace(/^# Labrity/, '# Labrity: vollständiger Inhalt (Deutsch)'),
  '',
];

const faq = d =>
  (d.faq?.items || []).flatMap(i => [`**${i.question}**`, i.answer, '']);
const list = (items, key = 'title') =>
  (items || []).map(
    i => `- ${i[key]}${i.description ? `: ${i.description}` : ''}`,
  );

for (const [p, file, label] of [
  ...SERVICES.map(x => [...x, '']),
  ...INDUSTRIES.map(x => [...x, '']),
  ...INFO,
]) {
  const d = read(file);
  out.push(`## ${label || heading(d)}`, `URL: ${SITE}${p}`, '');
  if (d.answer) out.push(d.answer, '');
  if (d.hero?.description) out.push(d.hero.description, '');
  if (d.needs?.items)
    out.push(`### ${d.needs.title}`, ...list(d.needs.items), '');
  if (d.offer?.items)
    out.push(`### ${d.offer.title}`, ...list(d.offer.items), '');
  const q = faq(d);
  if (q.length) out.push('### Häufige Fragen', '', ...q);
}

out.push('## Blog', '');
for (const a of articles) {
  out.push(
    `### ${a.breadcrumbLabel || a.meta.title}`,
    `URL: ${SITE}/blog/${a.slug}`,
    '',
  );
  out.push(a.meta.description, '');
  if (a.keyTakeaway?.text) out.push(`Kurz gesagt: ${a.keyTakeaway.text}`, '');
}
fs.writeFileSync(path.join(PUBLIC, 'llms-full.txt'), out.join('\n'));

console.log(
  `llms.txt: ${lines.length} Zeilen, llms-full.txt: ${Math.round(out.join('\n').length / 1024)} KB`,
);
