# Agent brief — Wave 3 — #4 Hayk

**Волна 7.** Единственный, кто правит `checkout.py`: удалить прибавку 3000 при Ереване. Наличные — `201`, `bill_no`, без `payment_url`, статус `pending`. Карта — `payment_url` и `fields`, статус `pending`. Номер карты в теле игнорировать и не хранить. В корзине удалить форму карты и `DELIVERY_FEE`. Card шлёт `{ language, payment: "card" }` и сабмитит форму Idram. Cash шлёт `{ language, payment: "cash" }` и остаётся на странице с номером счёта, без слова «оплачено». Кнопка выключена при пустой корзине, идущем запросе или снятой галке. Итог равен `cart.total`. После входа `/account` показывает имя, почту, счётчики всех / pending / paid и сумму только оплаченных. История — `GET /api/orders/`. Строка открывает деталь в панели. Пусто, скелет и повтор раздельно. Гостевой вход, регистрация и Google остаются. Опт получает только `.ds-hit`, `.ds-result` и те же поля. Ветка `feat/hayk-gateway`, после Svet. Раздел «4 — Hayk» в [task-wave7.md](../../task-wave7.md). Текст ниже не стирать.

**Wave 7.** The only person who edits `checkout.py`: delete the Yerevan 3000 addition. Cash returns `201` with `bill_no` and no `payment_url`, and stays `pending`. Card returns `payment_url` and `fields`, and stays `pending`. Ignore a card number in the body and do not store it. In the cart, delete the card form and `DELIVERY_FEE`. Card sends `{ language, payment: "card" }` and submits the Idram form. Cash sends `{ language, payment: "cash" }` and stays on the page with the bill number and without the word paid. Disable the button when the cart is empty, the request is running, or terms are unchecked. The visible total equals `cart.total`. After sign-in, `/account` shows name, email, counts for all, pending, and paid, and the sum of paid orders only. History reads `GET /api/orders/`. A row opens the detail in a panel. Empty, skeleton, and retry are separate. Guest login, registration, and Google stay. Wholesale only gains `.ds-hit`, `.ds-result`, and the same padding. Branch `feat/hayk-gateway`, after Svet. Section “4 — Hayk” in [task-wave7.md](../../task-wave7.md). The text below stays.

**Wave 7.** Միակը, ով փոխում է `checkout.py`-ը. ջնջել Երևանի 3000 գումարումը։ Կանխիկը՝ `201`, `bill_no`, առանց `payment_url`, կարգավիճակը `pending`։ Քարտը՝ `payment_url` և `fields`, կարգավիճակը `pending`։ Քարտի համարը անտեսել և չպահել։ Զամբյուղից ջնջել քարտի ձևը և `DELIVERY_FEE`-ն։ Card-ը ուղարկում է `{ language, payment: "card" }` և բացում Idram-ի ձևը։ Cash-ը ուղարկում է `{ language, payment: "cash" }` և մնում է էջում՝ հաշվի համարով, առանց «վճարված» բառի։ Կոճակն անջատված է դատարկ զամբյուղի, գնացող հարցման կամ հանված պայմանների դեպքում։ Երևացող գումարը հավասար է `cart.total`-ին։ Մուտքից հետո `/account`-ը ցույց է տալիս անուն, էլ. փոստ, բոլոր / pending / paid քանակ և միայն վճարվածների գումար։ Պատմությունը՝ `GET /api/orders/`։ Տողը բացում է մանրամասնը վահանակում։ Դատարկը, կմախքը և կրկին փորձելը առանձին են։ Հյուրի մուտքը, գրանցումը և Google-ը մնում են։ Մեծածախը ստանում է միայն `.ds-hit`, `.ds-result` և նույն դաշտերը։ Ճյուղ `feat/hayk-gateway`, Svet-ից հետո։ Բաժինը՝ [task-wave7.md](../../task-wave7.md), «4 — Hayk»։ Ներքևի տեքստը մնում է։

**Волна 6.** Опт и `/cart`, папки `frontend/src/components/Wholesale/` и `frontend/src/pages/Cart/`, ветка `feat/hayk-gateway`, после Daniel. Wholesale `6-12744` / `6-13027` и Checkout content `3-1168`. Без формы кадра, без 3000 в итоге. Раздел «4 — Hayk · опт и `/cart`» в [task-wave6.md](../../task-wave6.md). Текст ниже не стирать.

**Wave 6.** Wholesale and `/cart`, folders `frontend/src/components/Wholesale/` and `frontend/src/pages/Cart/`, branch `feat/hayk-gateway`, after Daniel. Wholesale `6-12744` / `6-13027` and Checkout content `3-1168`. No frame form, no 3000 in the total. Section “4 — Hayk · wholesale and `/cart`” in [task-wave6.md](../../task-wave6.md). The text below stays.

**Wave 6.** Մեծածախ և `/cart`, պանակներ `frontend/src/components/Wholesale/` և `frontend/src/pages/Cart/`, ճյուղ `feat/hayk-gateway`, Daniel-ից հետո։ Wholesale `6-12744` / `6-13027` և Checkout content `3-1168`։ Առանց կադրի ձևի, առանց 3000-ի գումարում։ Բաժինը՝ [task-wave6.md](../../task-wave6.md), «4 — Hayk · опт и `/cart`»։ Ներքևի տեքստը մնում է։

**Волна 5 (закрыта).** Блок опта, папка `frontend/src/components/Wholesale/`, ветка `feat/hayk-gateway`, после Daniel. Слои Supporting offer и Primary action. Вставка только между коллекцией и подвалом в `Textile.jsx` и `Baby.jsx`. Заявка — старый `POST /api/leads/wholesale/`. Checkout, callback и `/account` не переписывать. Раздел «4 — Hayk · опт» в [task-wave5.md](../../task-wave5.md). Текст ниже не стирать.

**Wave 5 (closed).** The wholesale block, folder `frontend/src/components/Wholesale/`, branch `feat/hayk-gateway`, after Daniel. Layers: Supporting offer and Primary action. Insert it only between the collection and the footer in `Textile.jsx` and `Baby.jsx`. The request stays `POST /api/leads/wholesale/`. Do not rewrite checkout, the callback, or `/account`. Section “4 — Hayk · wholesale” in [task-wave5.md](../../task-wave5.md). The text below stays.

**Wave 5 (փակ).** Մեծածախի բլոկ, պանակ `frontend/src/components/Wholesale/`, ճյուղ `feat/hayk-gateway`, Daniel-ից հետո։ Շերտեր՝ Supporting offer և Primary action։ Ներդնել միայն հավաքածուի և ներքևի միջև `Textile.jsx`-ում և `Baby.jsx`-ում։ Հարցումը մնում է `POST /api/leads/wholesale/`։ Checkout-ը, callback-ը և `/account`-ը չվերագրել։ Բաժինը՝ [task-wave5.md](../../task-wave5.md), «4 — Hayk · опт»։ Ներքևի տեքստը մնում է։

**Волна 4.** Текущий PR — только `frontend/src/pages/Account/`, ветка `feat/hayk-gateway`, base `dev`, после Daniel: вход, загрузка, ошибка, сессия. `App.jsx` не править: маршрут `/account` уже есть. Checkout, `idram.py` и главная в этот PR не входят. Шаги оплаты ниже остаются контрактом волны 3. Текст ниже не стирать. Экран — [task-wave4.md](../../task-wave4.md), раздел «4 — Hayk · кабинет».

**Wave 4.** Current pull request: only `frontend/src/pages/Account/`, branch `feat/hayk-gateway`, base `dev`, after Daniel: sign-in, loading, error, session. Do not edit `App.jsx`: the `/account` route is already there. Checkout, `idram.py`, and the home page stay out of this pull request. The payment steps below stay the Wave 3 contract. The text below stays. Screen: [task-wave4.md](../../task-wave4.md), section “4 — Hayk · account”.

**Wave 4.** Ընթացիկ PR-ը միայն `frontend/src/pages/Account/` է, ճյուղը՝ `feat/hayk-gateway`, base `dev`, Daniel-ից հետո՝ մուտք, բեռնում, սխալ, սեսիա։ `App.jsx`-ը չուղղել. `/account` երթուղին արդեն կա։ Checkout-ը, `idram.py`-ը և գլխավոր էջն այս PR-ում չեն մտնում։ Ներքևի վճարման քայլերը մնում են Wave 3-ի պայմանագիր։ Ներքևի տեքստը մնում է։ Էկրանը՝ [task-wave4.md](../../task-wave4.md), «4 — Hayk · հաշիվ»։

Отдай этот файл агенту целиком. Номер ученика — **4**. Он совпадает с [TASK.md](../../TASK.md) и с заголовком «4 — Hayk · payments» в [task-wave3.md](../../task-wave3.md).

Ветка по-прежнему `feat/hayk-gateway`. Текущий экран — только `frontend/src/pages/Account/`. Маршрут `/account` в `App.jsx` уже есть: `App.jsx` не править. Checkout, `idram.py` и главную в этот PR не класть. `HomeBlock` не переписывать. Шаги оплаты ниже — контракт волны 3.

Branch stays `feat/hayk-gateway`. The current screen is only `frontend/src/pages/Account/`. The `/account` route is already in `App.jsx`: do not edit `App.jsx`. Leave checkout, `idram.py`, and the home page out of this pull request. Do not rewrite `HomeBlock`. The payment steps below are the Wave 3 contract.

Ճյուղը մնում է `feat/hayk-gateway`։ Ընթացիկ էկրանը միայն `frontend/src/pages/Account/` է։ `/account` երթուղին արդեն `App.jsx`-ում է. `App.jsx`-ը չուղղել։ Checkout-ը, `idram.py`-ը և գլխավոր էջն այս PR-ում չդնել։ `HomeBlock`-ը չվերաշարադրել։ Ներքևի վճարման քայլերը Wave 3-ի պայմանագիրն են։

## Русский

### Кто ты

Ты делаешь зону ученика 4, Hayk, ветка `feat/hayk-gateway`. Срок — конец января 2027.

Один PR, base = `dev`. В `main` не пушить. Postgres не поднимать. Карту, срок и CVV не принимать.

В очереди ты после Daniel: **Lead → Suro → Artush → Vach → Karen → Svet → Daniel → Hayk → Mariam → Ashot**.

### Карта репозитория

- Спека оплаты: [docs/idram.md](../idram.md).
- Письмо пишет Daniel: `send_order_paid_email(order)` в `apps/orders/mail.py`. Ты её вызываешь и не переписываешь.
- Язык Idram: `idram_language` Artush.
- Токен уже умеет [frontend/src/api/client.js](../../frontend/src/api/client.js): `setAuthToken`. Второй перехватчик не писать.
- Пустой `payment_urls.py` подключает Suro. Ты заполняешь его.

### Зона ответственности

Можно: `apps/orders/checkout.py`, `apps/orders/idram.py`, `payment_urls.py`, `frontend/src/pages/Account/` (`Account.jsx`, `account.css`, `account.js`), одна строка маршрута `/account` в `App.jsx`.

Нельзя: `mail.py`, модели корзины и заказа, страница `/cart`, новый пакет JWT.

### Шаги

1. `POST /api/checkout/` только с JWT. Пустая корзина — **400**. Иначе заказ `pending`, строки скопированы, корзина пустая, `paid` не ставить. `bill_no` = `VNT-` и первичный ключ. Ответ: `bill_no`, `payment_url`, `fields` из контракта. `EDP_LANGUAGE` только из `idram_language`.
2. `POST /api/payments/idram/result/` без JWT, CSRF снят, тело — голое `OK` или не `OK`. Precheck статус не меняет. Верный MD5 ставит `paid`, пишет `EDP_TRANS_ID` и время, один раз зовёт письмо. Повтор не зовёт. Плохой checksum, чужая сумма или чужой счёт оставляют `pending`.
3. `/account`: форма email и пароль на `POST /api/auth/token/`. Успех — `setAuthToken(access)`. Выход — `setAuthToken(null)`. С токеном показать `GET /api/auth/me/`.

### Definition of Done

Пустой checkout — 400. Precheck не ставит `paid`. Верный checksum ставит `paid` и шлёт одно письмо. Повтор письма не шлёт. `/account` берёт токен из уже существующей ручки.

### Нельзя

Считать query `success=1` оплатой. Хранить номер карты.

## English

You are student **4**, Hayk, branch `feat/hayk-gateway`, zone `payments`. Do not rebuild the home page.

`POST /api/checkout/` creates a `pending` order, clears the cart, and returns the Idram fields. An empty cart is 400. It does not set `paid`. `EDP_LANGUAGE` comes from `idram_language`.

`POST /api/payments/idram/result/` is public, CSRF-exempt, and returns plain `OK`. Precheck does not change status. A valid checksum sets `paid`, stores `EDP_TRANS_ID`, and calls `send_order_paid_email` once. A duplicate does not call it again. A bad checksum leaves `pending`.

`/account` uses the existing token endpoint and `setAuthToken`. Do not rewrite `mail.py` or add a second JWT client.

**Done when** empty checkout is 400, precheck is not paid, a good checksum pays once, and the duplicate sends no second email.

## Հայերեն

Դու աշակերտ **4**-ն ես, Hayk, ճյուղը՝ `feat/hayk-gateway`, գոտին՝ `payments`։ Գլխավոր էջը չվերաշարադրել։

`POST /api/checkout/`-ը ստեղծում է `pending` պատվեր, մաքրում է զամբյուղը և վերադարձնում է Idram-ի դաշտերը։ Դատարկ զամբյուղը 400 է։ `paid` չի դրվում։ `EDP_LANGUAGE`-ը գալիս է `idram_language`-ից։

`POST /api/payments/idram/result/`-ը հրապարակային է, առանց CSRF, պատասխանը մերկ `OK`։ Precheck-ը կարգավիճակը չի փոխում։ Ճիշտ checksum-ը դնում է `paid`, պահում է `EDP_TRANS_ID` և մեկ անգամ կանչում է `send_order_paid_email`։ Կրկնօրինակը նորից չի կանչում։ Վատ checksum-ը թողնում է `pending`։

`/account`-ը գործածում է արդեն եղած token endpoint-ը և `setAuthToken`-ը։ `mail.py`-ն չվերաշարադրել և երկրորդ JWT հաճախորդ չավելացնել։

**Ավարտված է, երբ** դատարկ checkout-ը 400 է, precheck-ը `paid` չի դնում, ճիշտ checksum-ը վճարում է մեկ անգամ, և կրկնօրինակը երկրորդ նամակ չի ուղարկում։
