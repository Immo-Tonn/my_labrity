# PR: проекты Handwerker и Kfz-Werkstatt и две отраслевые страницы под Münster

Ветка: `feat/werkstatt-maler-industry-pages` → `main`.

## Коротко: ничего не сломано

PR только добавляет контент и две посадочные страницы по уже существующему
шаблону (`IndustryPageClient`, как у Arztpraxis, Pizzeria и других).
Существующий код страниц, форм, калькулятора, API, middleware, `robots.txt` и
дизайн главной не менялись. Правка в общем коде только одна: две строки в карте
подсветки меню (`NavbarLink.tsx`).

## Что добавлено

### Проекты в портфолио и на главную

- **Entrümpelung, Maler & Umzug** и **Kfz-Werkstatt** из портфолио студии
  (карточки 22 и 23), с пометкой «Konzept», на 4 языках.
- Картинки взяты из материалов проектов (79 и 69 КБ), ссылки на демо ведут на те
  языковые версии, которые у демо есть.
- Данные в `home.json` (`portfolio.items`), поэтому проекты видны и на главной,
  и на `/portfolio`.

### Две отраслевые страницы под Münster (8 новых URL)

- `/website-fuer-handwerker`: H1 «Website für Handwerker in Münster» (Maler,
  Renovierung, Entrümpelung, Umzug).
- `/website-fuer-autowerkstatt`: H1 «Website für Autowerkstatt in Münster».
- Для каждой: `title`, `description` (≤160 знаков), canonical, hreflang, FAQ- и
  Service-разметка (`areaServed`: Münster, Germany), хлебные крошки.
- Без вымышленных клиентов, отзывов и гарантий позиций. Проекты подписаны как
  примеры (не клиентские).
- Добавлены в sitemap (144 адреса), блок «Leistungen», меню и `llms.txt`.

## На чём основан выбор запросов

Данные Manifold (Германия, de), подробности в
`docs/seo/KEYWORDS-HANDWERKER-WERKSTATT.md`:

- «Website für Handwerker» около 590 запросов в месяц при KD 12, «Webdesign
  Handwerker» около 480. Поэтому Maler, Entrümpelung и Umzug собраны на одной
  странице Handwerker.
- У узких запросов («Autowerkstatt», «Malerbetrieb») измеримого спроса почти
  нет.
- В выдаче по «Handwerker» доминируют статьи и страницы агентств с ценами.
  Рекомендации (статья про «Kosten und Fehler», Google Business Profile) в
  документе.

## Проверки

- `tsc --noEmit`, `eslint` (без ошибок), `npm run build` (151 страница).
- Все **144 URL** из sitemap отдают 200, `npm run seo:smoke`: «All checks
  passed».
- На каждой странице один H1, непустое описание ≤160 знаков, canonical.

## Не проверено / нужно людям

- Тексты ru и ua носителем; de и en через DeepL.
- Содержимое демо-сайтов на `*.vercel.app` не проверялось, только языки ссылок.
- Graphify не обновлялся.

## Для тимлида после merge

См. `docs/seo/TEAMLEAD-DNS-VERCEL-GSC.md`: отправить sitemap заново (144 адреса)
и запросить индексацию двух новых страниц (список там же).
