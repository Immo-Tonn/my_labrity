# SEO-правки 12.12.2026: H1, title/description, перелинковка, новые страницы

Этот файл описывает **что изменено, почему и где в коде**, чтобы разработчик или
Claude, который подключится к проекту, сразу понял логику и не сломал её. Ветка:
`feat/seo-h1-links-new-pages` → `main`.

## 0. Коротко (для ревьюера)

| Что                                                                | Зачем                                                                            |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Исправлен H1 главной                                               | После редизайна hero H1 читался как «Websites,die» (вторая строка вне H1)        |
| H1 на всех страницах стали поисковыми фразами                      | Раньше на портфолио, процессе, контактах, блоге, «Über uns» были рекламные фразы |
| `title` ≤ 60 знаков, `description` 80–160                          | Длинные заголовки обрезаются в выдаче                                            |
| Ссылки на все страницы услуг и отраслей в подвале каждой страницы  | Отраслевые страницы почти не имели входящих ссылок, `/ueber-uns` вообще ни одной |
| 3 новые отраслевые страницы (Makler, Berater, Detailing)           | Новые поисковые запросы под Münster                                              |
| Разметка `AboutPage`, `ContactPage`, `CollectionPage` + `ItemList` | Страницы получили свой тип разметки                                              |
| Реальные даты изменения в sitemap                                  | Раньше в sitemap не было `lastmod` у страниц                                     |

Что **не** менялось: формы, калькулятор, API (`/api/*`), middleware,
cookie-баннер, трекер визитов, внешний вид главной (кроме текста подписи над
заголовком).

## 1. H1 главной (важно, не откатывать)

**Проблема.** В `HelixRibbonHero` заголовок был собран из отдельных букв: первая
строка («Websites, die») лежала внутри `<h1>`, вторая («überzeugen.») в
отдельном `<div aria-hidden>` вне H1. Для поисковика `textContent` H1 был
«Websites,die» (без пробела, без второй половины). Читалки получали правильный
текст только из `aria-label`.

**Решение** (`src/components/ui/HelixRibbonHero/HelixRibbonHero.tsx`):

- настоящий заголовок: `<h1 className="sr-only">{greeting + ' ' + name}</h1>`
  (текст в точности равен видимому: «Websites, die überzeugen.»);
- анимированные строки из букв стали декоративными `<div aria-hidden="true">`.
  Внешний вид не изменился.

**Правило.** Не возвращать H1 в анимированный блок и не добавлять в скрытый H1
ключевые слова, которых нет на экране (это скрытый текст). Ключевое слово
«Münster» добавлено в **видимую** подпись над заголовком: `hero.kicker` в
`src/data/*/home.json` («Webdesign in Münster & Online-Sichtbarkeit»).

## 2. H1 на остальных страницах

**Принцип.** H1 = поисковая фраза (услуга/тема + город), прежний рекламный
заголовок остаётся **подзаголовком** под H1 (отдельный `<p>`), смысл и дизайн
сохраняются. Для этого в данных появился необязательный ключ `h1`; если его нет,
показывается прежний `title`.

| Страница                           | Ключ данных                                    | Пример (de)                                              |
| ---------------------------------- | ---------------------------------------------- | -------------------------------------------------------- |
| Услуги, сервисные страницы, Preise | `hero.h1`, `service-links.h1` (сделано раньше) | «Webdesign in Münster»                                   |
| Портфолио                          | `home.json` → `portfolio.h1`                   | «Portfolio: Webdesign-Beispiele und Referenzprojekte»    |
| Ablauf                             | `process.json` → `hero.h1`                     | «Ablauf der Website-Erstellung: von der Idee zum Launch» |
| Kontakt                            | `contact.json` → `sidebar.h1`                  | «Kontakt: Website-Anfrage in Münster»                    |
| Blog                               | `blog/index.json` → `hero.h1`                  | «Blog: Ratgeber zu Website, Webdesign und SEO»           |
| Über uns                           | `about.json` → `title` (был «Über Labrity»)    | «Über Labrity: Webstudio in Münster»                     |
| Отраслевые страницы                | `hero.kicker` (используется как H1)            | «Website für Immobilienmakler in Münster»                |

Клиентские компоненты: `PortfolioPageClient.tsx`, `ProcessPageClient.tsx`,
`ContactPageClient.tsx`, `BlogIndexPageClient.tsx` (H1 уменьшен до
`text-[38px] md:text-[64px] xl:text-[84px]`, чтобы длинная фраза помещалась).
Статьи блога уже имели H1 = заголовок статьи, их не трогали.

Результат проверки: на каждой из 160 страниц ровно один H1.

## 3. title и description

- **title ≤ 60 знаков вместе с « | Labrity»** (было 17 страниц длиннее):
  отраслевые страницы (`src/data/*/industry-*.json` → `meta.title`), статьи
  блога (`src/data/*/blog/*.json` → `meta.title`), заголовок русской главной
  (`src/data/ru/meta.json`), индекс блога и контакты (`META` в `page.tsx`).
- **description 80–160 знаков**: сокращены длинные (beauty de/ru/ua, статья про
  Terminbuchung), удлинены слишком короткие (privacy ru/ua).
- Заголовок блога «Blog | Labrity» заменён на «Blog: Ratgeber zu Website,
  Webdesign & SEO | Labrity» (и на других языках); «Kontakt | Labrity» на
  «Kontakt: Website-Anfrage in Münster | Labrity».
- Страница Malerbetrieb: title без бренда («Webdesign Malerbetrieb Münster:
  Website erstellen lassen», 56 знаков). **Правило:** новые страницы: title ≤
  60, description 110–155, город «Münster» в title/H1/description, `description`
  без дублей между страницами.

## 4. Перелинковка

- **Подвал** (`src/layout/Footer/Footer.tsx`, данные в `layout.tsx`): ряд ссылок
  на все страницы из `service-links.json` (услуги + отраслевые) и «Über uns»
  (`common.json` → `layout.footer.about`). Теперь каждая страница сайта
  ссылается на все отраслевые страницы и на `/ueber-uns` (раньше 2–3 входящих
  ссылки, у `/ueber-uns` 0).
- Отраслевые страницы связаны между собой через блок «Sie suchen etwas anderes?»
  (первая ссылка в `disambiguation`): Makler ↔ Berater, Detailing ↔
  Autowerkstatt, Handwerker ↔ Malerbetrieb.
- Карточки портфолио ведут на свои отраслевые страницы (`detailHref`) для Immo
  Tonn, Premium Consulting, FN Detailing. **Правило:** новая страница услуги или
  отрасли добавляется в `service-links.json` (там же появляется ссылка в подвале
  и на `/services`).

## 5. Новые страницы (12 новых URL, 4 языка)

| Адрес                                | H1 (de)                                                 | Проект-пример                                         |
| ------------------------------------ | ------------------------------------------------------- | ----------------------------------------------------- |
| `/website-fuer-immobilienmakler`     | Website für Immobilienmakler in Münster                 | Immo Tonn (проект портфолио, не подписан как концепт) |
| `/website-fuer-unternehmensberater`  | Website für Unternehmensberater in Münster              | Premium Consulting (концепт)                          |
| `/website-fuer-fahrzeugaufbereitung` | Website für Fahrzeugaufbereitung & Detailing in Münster | FN Detailing (концепт)                                |

Формулировки title/H1 основаны на заранее проверенном анализе поисковой выдачи
Google; тексты **написаны специально** для Labrity. Страницы собраны на общем
`IndustryPageClient`; конфиг в `src/data/industries.ts` (добавлена
необязательная опция `demoBase` для демо без языковых путей). Без вымышленных
клиентов, отзывов и гарантий позиций.

**Не созданы намеренно:**

- страница «Webdesign Münster» (запрос уже закрывает `/webdesign`, вторая
  страница создала бы пересечение запросов);
- страницы «Reinigung» и «Abbruch» (клиентские проекты, они не входят в
  портфолио Labrity).

**FN Detailing:** в портфолио Labrity проект теперь помечен как концепт и ведёт
на демо-версию (`auto-detailing-demo-psi.vercel.app`) вместо сайта клиента.
Раньше он вёл на сайт клиента без метки.

**Как добавить ещё одну отраслевую страницу** (по образцу последних):

1. данные `src/data/{de,en,ru,ua}/industry-<slug>.json` (структуру см. любой
   существующий; H1 = `hero.kicker`, подзаголовок = `hero.title`);
2. запись в `src/data/industries.ts` (`path`, `dataFile`, картинка, `demoHost` +
   `demoLangs` или `demoBase`);
3. `src/app/[lang]/(site)/website-fuer-<slug>/page.tsx` (копия соседней);
4. `src/app/sitemap.ts` (запись в `PAGES` и дата в `contentUpdated`);
5. `NavbarLink.tsx` (карта подсветки «Leistungen»), `public/llms.txt`,
   `service-links.json` (4 языка), `detailHref` у карточки проекта в
   `home.json`;
6. прогнать проверки из раздела 8.

## 6. Структурированные данные

Новый помощник `src/utils/pageSchema.ts` (`buildWebPageSchema`,
`buildItemList`):

- `/ueber-uns`: `AboutPage`; `/contact`: `ContactPage`;
- `/portfolio`: `CollectionPage` с `ItemList` проектов. Все ссылаются на
  `#organization` и `#website` из `layout.tsx`. Разметка описывает только то,
  что видно на странице (без оценок, отзывов и цен). FAQ-разметка на страницах
  осталась (Google показывает FAQ-сниппеты не всем сайтам, но разметка помогает
  понимать страницу).

## 7. Sitemap

В `src/app/sitemap.ts` добавлен словарь `contentUpdated` с **реальными датами**
последнего изменения содержимого страницы (из истории git). Статьи блога по-
прежнему берут `updatedDate` из своего JSON. **Правило:** при содержательном
изменении страницы обновлять её дату в `contentUpdated`; не ставить «сегодня» на
каждую сборку (Google перестаёт доверять `lastmod`).

## 8. Проверки (выполнены)

- `tsc --noEmit`, `eslint src`, `npm run build` (168 страниц): без ошибок.
- `npm run seo:smoke`: «All checks passed», 160 URL в sitemap, все 200.
- Аудит всех 160 страниц: по одному H1; `title` ≤ 60; `description` 78–160
  (после правок ≥ 80); дублей title и description нет; canonical на себя.
- Браузер: главная выглядит как раньше, в DOM один H1 «Websites, die
  überzeugen.»; нет горизонтального скролла на 375 px на изменённых страницах.
  Как повторить аудит на боевом сайте:
  `BASE_URL=https://www.labrity.com npm run seo:smoke`.

## 9. Что осталось людям

- **Needs legal review:** страницы `/website-fuer-immobilienmakler`
  (Pflichtangaben и содержимое Exposé, §34c GewO, Energieausweis) и
  `/website-fuer-unternehmensberater` (berufsrechtliche Hinweise).
- Тексты ru и ua носителем; de и en через DeepL.
- После merge и деплоя: отправить sitemap в Search Console (160 адресов) и
  запросить индексацию главной и трёх новых страниц (инструкция:
  `docs/seo/TEAMLEAD-DNS-VERCEL-GSC.md`).
- Ресурса `labrity.com` в Search Console по-прежнему нет в подключённом
  аккаунте, видимость в Google без него не измерить.

## 10. Идеи на потом (не сделаны)

- Статья блога «Website für Handwerker: Kosten und Fehler» (запрос ≈590 в
  месяц).
- Кейсы реальных клиентских проектов с уникальным текстом.
- Измерить скорость главной (PageSpeed API 12.12 отказал по квоте): hero стал
  тяжелее (≈2 МБ, 5 canvas).
- Каталоги и ссылки Münster, Google Business Profile, отзывы.

## 11. GEO / AEO: краткие ответы, хлебные крошки, файлы для ИИ (дополнение)

**Зачем.** Поисковые системы и ИИ-ассистенты (ChatGPT, Perplexity, Gemini,
Google AI Overviews) берут для ответов короткие самодостаточные формулировки.
Теперь у каждой ключевой страницы такой ответ стоит сразу под заголовком.

### Блоки «Kurz gesagt» (40–60 слов)

- Компонент `src/components/common/AnswerBlock/AnswerBlock.tsx` (подпись зависит
  от языка: «Kurz gesagt» / «In short» / «Коротко»; вариант `dark` для тёмного
  hero на Preise).
- Текст лежит в данных страницы, ключ верхнего уровня `answer` в
  `src/data/{de,en,ru,ua}/…json` и выводится после описания в hero. Подключено
  на 20 страницах × 4 языка = 80 блоков: 6 страниц услуг, Web-Apps, Modemarken,
  Preise, Ablauf и 11 отраслевых страниц.
- Тексты фактические: что это такое, для кого делает Labrity, пример проекта;
  без цен, оценок, отзывов и обещаний позиций. Статьи блога уже имели такой блок
  (`keyTakeaway`).
- **Правило для новых страниц:** 40–60 слов, определение первым предложением,
  затем «для кого и где», затем пример проекта (если есть).

### Хлебные крошки (`BreadcrumbList`)

Добавлены на Portfolio, Preise, Kontakt, Über uns и Blog (хелпер
`buildTopLevelBreadcrumb` в `src/utils/pageSchema.ts`, на 4 языках). На
сервисных, отраслевых страницах и в статьях крошки были и раньше. Разметка
JSON-LD без отдельной видимой строки «Главная > страница», чтобы не менять
дизайн.

### llms.txt и llms-full.txt

- `scripts/generate-llms.mjs` (команда `npm run llms:generate`) собирает из
  немецких данных `public/llms.txt` (индекс с одной фразой-описанием на
  страницу, разделы Leistungen, Branchen, Informationen, Blog, Optional) и
  `public/llms-full.txt` (ключевое содержимое всех страниц в Markdown: краткий
  ответ, потребности, блоки, FAQ, статьи).
- **Правило:** после изменения текстов страниц запускать `npm run llms:generate`
  и коммитить оба файла (шапка с контактами в `llms.txt` сохраняется из старого
  файла).

### Проверено

80 из 80 блоков на месте (20 страниц × 4 языка), на 375 px нет горизонтального
скролла, `BreadcrumbList` на всех пяти страницах, `seo:smoke` проходит, оба
файла отдают 200.

### Что сознательно не сделано (нужны данные, которых пока нет)

Расширение `sameAs` (нет других профилей), записи в каталогах, YouTube-контент,
`Review`/`AggregateRating` (нет реальных отзывов), `Person` для авторов блога
(нужны данные автора).
