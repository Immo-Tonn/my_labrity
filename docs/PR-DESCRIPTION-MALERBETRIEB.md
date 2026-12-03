# PR: проект «Malerarbeiten und Böden» и страница Website für Malerbetrieb (Münster)

Ветка: `feat/malerbetrieb-industry-page` → `main`.

## Коротко: ничего не сломано

PR добавляет один проект и одну отраслевую страницу по уже существующему шаблону
(`IndustryPageClient`, как у Handwerker, Autowerkstatt и других) и убирает
пересечение запросов со страницей Handwerker. Код страниц, формы, калькулятор,
API, middleware, трекер визитов и дизайн главной не менялись.

## Что добавлено

- **Проект «Malerarbeiten und Böden»** из Volodina Web Studio (карточка 24,
  метка «Konzept», 4 языка), картинка для карточки и для кольца проектов в hero
  главной (`images/home/helix/maler-boden.webp`).
- **Страница `/website-fuer-malerbetrieb`** (4 новых URL, sitemap теперь 148
  адресов): H1 «Website für Malerbetrieb & Bodenleger in Münster», title
  «Webdesign für Malerbetriebe Münster: Website erstellen lassen», 10 вопросов
  FAQ с теми же поисковыми формулировками, что на Volodina («Homepage vs
  Website», «Braucht ein Malerbetrieb eine eigene Website?» и др.), FAQ- и
  Service-разметка (`areaServed`: Münster, Germany).
- Подключение: sitemap, блок услуг, подсветка меню, `llms.txt`, конфиг
  `src/data/industries.ts`.

## Разведение запросов (как в Volodina)

Чтобы страницы Handwerker и Malerbetrieb не конкурировали, «Maler» убран из
страницы Handwerker: проект переименован в «Entrümpelung, Renovierung & Umzug»,
изменены подзаголовок, `description` и подписи. Между страницами добавлены
перекрёстные ссылки.

## Проверки

- `tsc`, `eslint` без ошибок, `npm run build` (156 страниц).
- Все **148 URL** из sitemap отдают 200, `npm run seo:smoke`: «All checks
  passed».
- На каждой странице один H1, описание ≤160 знаков, canonical.
- В браузере: страница и кольцо проектов на главной показывают новый проект, 404
  по картинкам нет.

## Не проверено / нужно людям

- Тексты ru и ua носителем (взяты из переводов Volodina), de и en через DeepL.
- Содержимое демо-сайта `remont-blau-demo.vercel.app` не проверялось, только
  языки ссылок.
- Страниц-кейсов (`/portfolio/<проект>`) в Labrity нет ни у одного проекта, как
  и раньше.

## Для тимлида после merge

Отправить sitemap заново (148 адресов) и запросить индексацию
`https://www.labrity.com/website-fuer-malerbetrieb` (инструкция:
`docs/seo/TEAMLEAD-DNS-VERCEL-GSC.md`).
