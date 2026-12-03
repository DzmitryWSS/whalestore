# Админка и новые разделы (ws-b)

## Деплой
```bash
npm install
npx prisma migrate deploy      # новые таблицы: Lead, Customer, SiteSetting, Promo, … (6 миграций 20261020…)
npm run seed:admin             # настройки сайта и акции из v2/admin.html (идемпотентно, ничего не затирает)
npm run build && npm run start:prod
```
`SEED_DEMO=1 npm run seed:admin` добавит ещё демо-промокод TEST500, примеры Б/У и отзывов — на проде не нужно. Товары не сидируются.

`.env` (необязательное): `TELEGRAM_WEBHOOK_URL=https://<api>/api/lead/tg-webhook`, `TELEGRAM_WEBHOOK_SECRET`, `ADMIN_URL=https://<site>` (кнопка «Открыть в админке»), `CUSTOMER_JWT_SECRET`.
Все существующие админы после миграции — роль OWNER. Вход: `/admin-login`.

## Для сайта (без входа)
| Метод | URL | Что |
|---|---|---|
| GET | `/api/settings/public` (`/public/:key`) | тексты, доставка, бонусы, услуги, FAQ, SEO, документы, ремонт, трейд-ин, наценки (`price`), «под заказ» (`so`) |
| GET | `/api/campaign/active?place=HERO\|PROMO` | идущие акции и плашка главной |
| POST | `/api/promo/check` `{code,sum}` | проверка промокода |
| GET | `/api/certificate/check/:code` | баланс сертификата |
| GET/POST | `/api/review`, `/api/question` | опубликованные / новый отзыв и вопрос (на модерацию) |
| POST | `/api/watch` | «сообщить о поступлении / снижении цены» |
| GET | `/api/used` | Б/У в наличии (без IMEI и закупки) |
| POST | `/api/lead`, `/api/lead/chat` | все формы сайта, чат-консультант |
| * | `/api/customer/*` | личный кабинет (вход по телефону) |
| GET | `/api/exports/avito.xml` | автозагрузка Авито |
| GET | `/api/exports/feed.csv`, `feed.xml`, `feed.yml` | фид товаров для площадок (YML — формат Яндекс Маркета); работает, пока фид включён в админке («Фид товаров»), берёт сохранённые там настройки |

`POST /api/lead` принимает также `promoCode`, `certificateCode`+`certificateAmount`, `pointsUsed`, `address`.

## Для админки (Bearer-токен из `/api/auth/login-admin`)
Заявки/заказы/клиенты/отчёты — `/api/crm/*`; настройки — `GET|PUT /api/settings/:key`; `promo`, `certificate`, `campaign`, `review/admin/all`, `question/admin/all`, `watch`, `used/admin/all`, `staff`, `audit`, `pricing/bulk`, `pricelist/parse|apply|connect`, `notify/test`, `exports/*`, `upload/image`.
Фид товаров (раздел `feed`, только владелец): `GET /api/exports/feed/preview` — счётчики, разделы и первые строки; `GET /api/exports/feed/download/:fmt` (`csv|xml|yml`) — файл. Обе принимают `?categories=1,2&available=1|0&currency=RUR|RUB&delimiter=;|,` (то, что выбрано на странице); настройки хранятся в `GET|PUT /api/settings/productfeed` (`on`, `onlyAvailable`, `categoryIds`, `currency`, `delimiter`). Адрес сайта и API для ссылок и фото задают `FEED_SITE_URL` и `FEED_API_URL` (по умолчанию whalestore.ru и api.whalestore.ru).
Бот прайсов: постоянный ключ вместо токена — `.env` `BOT_API_KEY` (≥24 символов), заголовок `X-Bot-Key: <ключ>`. Работает только в разделе «Прайсы из Telegram» (`pricelist/*`), в журнале пишется как «Бот прайсов». Не задан — отключён.
Роли: OWNER — всё; MANAGER и CONTENT — только свои разделы (см. `src/staff/sections.ts`). Каждое изменение пишется в журнал (`AuditLog`).
