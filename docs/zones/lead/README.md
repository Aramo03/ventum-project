# 1 — Lead

**Номер ученика:** 1. Тот же номер в [TASK.md](../../../TASK.md) и в разделе «1 — Lead» файла [task-wave3.md](../../../task-wave3.md).  
**Ветка:** `feat/lead`  
**Задание:** волна 7, последняя — [task-wave7.md](../../../task-wave7.md), раздел «1 — Lead». Волна 6 закрыта: [task-wave6.md](../../../task-wave6.md). Волна 5 закрыта: [task-wave5.md](../../../task-wave5.md). Волна 4 закрыта: [task-wave4.md](../../../task-wave4.md). Контракт покупки — [task-wave3.md](../../../task-wave3.md).  
**Агент:** [docs/agents/01-lead.md](../../agents/01-lead.md). Отдай агенту файл целиком.

Wave 1 и Wave 2 закрыты. Чужие фичи волны 3 не писать. PR принимать только по очереди ниже. **Срок волны 3:** до конца января 2027. Postgres не поднимать.

## Доска merge — Wave 7

Волна 7 открыта. Покупка и движение к deploy. Ворота открытия пройдены: волна 6 лежит в `dev`. Волна 6 закрыта и этой таблицей не открывается. Экраны не рисовать. В `main` не пушить. Библиотеку анимации, библиотеку слайдера и номер карты не принимать.

| # | Имя | Ветка | Зона | После кого | PR | Статус |
|---|-----|--------|------|------------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | в ревью |
| 2 | Suro | `feat/suro-api` | gateway | Mariam | — | не начато |
| 3 | Artush | `feat/artush-i18n` | i18n | Hayk | — | не начато |
| 4 | Hayk | `feat/hayk-gateway` | checkout-cart-account | Svet | — | не начато |
| 5 | Mariam | `feat/mariam-header` | header | Vach | — | не начато |
| 6 | Daniel | `feat/daniel-footer` | orders-footer | Ashot | — | не начато |
| 7 | Karen | `feat/karen-textile` | textile | Suro | — | не начато |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | не начато |
| 9 | Vach | `feat/vach-catalog` | product | Daniel | — | не начато |
| 10 | Ashot | `feat/ashot-ui` | slider-tokens | Lead | — | не начато |

Очередь именами: **Lead → Ashot → Daniel → Vach → Mariam → Suro → Karen → Svet → Hayk → Artush**.

Следующий в очереди — Ashot. Строка Lead — `в ревью`, пока этот PR не в `dev`. Остальные девять строк — `не начато`. Волну 7 эта доска не закрывает.

Колонка «Статус» здесь только из трёх значений, одних и тех же на русском, английском и армянском:

- `не начато` — работа этой волны ещё не в ревью
- `в ревью` — доска или PR открыты, ворота ученика не пройдены
- `в dev` — смержено, и имя из «После кого» уже было в `dev`

Номера PR не выдуманы: колонка PR остаётся `—`, пока merge не случился.

Текущие PR волны 7 мержить по этой очереди. Base — `dev`. Ворота — строка «Lead не мержит, пока» в [task-wave7.md](../../../task-wave7.md).

**Не открывать волну 7, пока:** волна 6 лежит в `dev`.

**Не закрывать волну 7, пока:** на `/account` у вошедшего есть сводка и история, Card и Cash кладут товар в корзину, наличный заказ остаётся `pending` без Idram и без слова «оплачено», заказ картой уходит на Idram и остаётся `pending`, сумма без 3000, `/textile` и `/baby` листают hero, категории и ещё один ряд, у каждой кнопки есть hover и active, результат клика тоже двигается, reduced motion убирает сдвиг и масштаб, `python manage.py test` зелёный, три JSON разбираются, в diff нет Postgres, библиотеки анимации, библиотеки слайдера и сохранённого номера карты.

## Доска merge — Wave 6

Волна 6 закрыта. Оба файла Figma, CSS-движение, оболочка с `main` по контенту. Волна 5 закрыта и этой таблицей не открывается. Волна 3 этой таблицей не закрывается. Регистрацию и Google снова не поручать.

| # | Имя | Ветка | Зона | После кого | PR | Статус |
|---|-----|--------|------|------------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | в dev |
| 2 | Suro | `feat/suro-api` | gateway | Mariam | — | в dev |
| 3 | Artush | `feat/artush-i18n` | i18n | Hayk | — | в dev |
| 4 | Hayk | `feat/hayk-gateway` | wholesale-cart | Daniel | — | в dev |
| 5 | Mariam | `feat/mariam-header` | header | Vach | — | в dev |
| 6 | Daniel | `feat/daniel-footer` | footer | Svet | — | в dev |
| 7 | Karen | `feat/karen-textile` | textile | Suro | — | в dev |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | в dev |
| 9 | Vach | `feat/vach-catalog` | product | Ashot | — | в dev |
| 10 | Ashot | `feat/ashot-ui` | design-shell | Lead | — | в dev |

Очередь именами: **Lead → Ashot → Vach → Mariam → Suro → Karen → Svet → Daniel → Hayk → Artush**.

Десять строк в этом дереве. Номера PR не выдуманы: колонка PR остаётся `—`. Три JSON открываются. `/`, `/textile`, `/baby`, `/product/:sku`, `/cart` и `/account` открываются. `main` короткой страницы доходит до низа окна, `main` длинной страницы не обрезан. `python manage.py test` зелёный: 40 тестов. В diff нет Postgres и нового способа оплаты. Волна 3 остаётся открытой.

Текущие PR волны 6 мержить по этой очереди. Base — `dev`. Ворота — строка «Lead не мержит, пока» в [task-wave6.md](../../../task-wave6.md).

**Не открывать волну 6, пока:** PR регистрации и экранов покупки лежит в `dev`.

**Не закрывать волну 6, пока:** девять зон в `dev`, три JSON открываются, `/`, `/textile`, `/baby`, `/product/:sku`, `/cart` и `/account` открываются, `main` короткой страницы доходит до низа окна, `main` длинной страницы не обрезан, `python manage.py test` зелёный, в diff нет Postgres и нового способа оплаты.

## Доска merge — Wave 5

Волна 5 закрыта. Полный кадр: главная, дизайн-система, Textile и Baby, desktop и mobile. Волна 4 закрыта и этой таблицей не открывается. Волна 3 этой таблицей не закрывается.

| # | Имя | Ветка | Зона | После кого | PR | Статус |
|---|-----|--------|------|------------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | #64 | в dev |
| 2 | Suro | `feat/suro-api` | gateway | Mariam | #68 | в dev |
| 3 | Artush | `feat/artush-i18n` | i18n | Hayk | #69, #77 | в dev |
| 4 | Hayk | `feat/hayk-gateway` | wholesale | Daniel | #78 | в dev |
| 5 | Mariam | `feat/mariam-header` | header | Vach | #73 | в dev |
| 6 | Daniel | `feat/daniel-footer` | footer | Svet | #77 | в dev |
| 7 | Karen | `feat/karen-textile` | textile | Suro | #70 | в dev |
| 8 | Svet | `feat/svet-baby` | baby | Karen | #75 | в dev |
| 9 | Vach | `feat/vach-catalog` | product-card | Ashot | #69 | в dev |
| 10 | Ashot | `feat/ashot-ui` | design | Lead | #66 | в dev |

Очередь именами: **Lead → Ashot → Vach → Mariam → Suro → Karen → Svet → Daniel → Hayk → Artush**.

Все десять строк в dev. Три JSON открываются. `/`, `/textile`, `/baby` и `/design` проверены на 1440 и на узкой ширине. В diff волны нет Postgres и правок оплаты. Волна 3 остаётся открытой.

Текущие PR волны 5 мержить по этой очереди. Base — `dev`. Ворота — строка «Lead не мержит, пока» в [task-wave5.md](../../../task-wave5.md).

**Не закрывать волну 5, пока:** девять зон в `dev`, три JSON открываются, `/`, `/textile` и `/baby` показывают свои секции на 1440 и на ширине mobile-кадра, `/design` открывается, в diff нет Postgres и правок оплаты.

## Доска merge — Wave 4

Волна 4 закрыта в этом дереве: десять экранов лежат в `dev`, три JSON открываются, `/checkout/success` без `status=paid` не пишет «оплачено». Эта таблица волну 3 не закрывает.

| # | Имя | Ветка | Зона | После кого | PR | Статус |
|---|-----|--------|------|------------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | закрыта |
| 2 | Suro | `feat/suro-api` | gateway | Lead | — | закрыта |
| 3 | Artush | `feat/artush-i18n` | i18n | Mariam | — | закрыта |
| 4 | Hayk | `feat/hayk-gateway` | account | Daniel | — | закрыта |
| 5 | Mariam | `feat/mariam-header` | header-cart | Hayk | — | закрыта |
| 6 | Daniel | `feat/daniel-footer` | footer | Svet | — | закрыта |
| 7 | Karen | `feat/karen-textile` | textile | Vach | — | закрыта |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | закрыта |
| 9 | Vach | `feat/vach-catalog` | product-card | Suro | — | закрыта |
| 10 | Ashot | `feat/ashot-ui` | checkout-ui | Artush | — | закрыта |

Очередь именами: **Lead → Suro → Vach → Karen → Svet → Daniel → Hayk → Mariam → Artush → Ashot**.

Текущие PR экранов мержить по этой очереди. Base — `dev`.

## Доска merge — Wave 3

Колонка `#` — номер ученика, не шаг очереди. Колонка «После кого» — кто уже должен лежать в `dev`, прежде чем мержить эту строку.

Волна 3 закрыта в этом дереве: корзина, заказ, Idram и одно письмо. Номера PR не выдуманы, колонка PR остаётся `—`. Волна 4 и волна 6 этой таблицей не открываются заново.

| # | Имя | Ветка | Зона | После кого | PR | Статус |
|---|-----|--------|------|------------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | в dev |
| 2 | Suro | `feat/suro-api` | api | Lead | — | в dev |
| 3 | Artush | `feat/artush-i18n` | i18n | Suro | — | в dev |
| 4 | Hayk | `feat/hayk-gateway` | payments | Daniel | — | в dev |
| 5 | Mariam | `feat/mariam-header` | cart-page | Hayk | — | в dev |
| 6 | Daniel | `feat/daniel-footer` | orders | Svet | — | в dev |
| 7 | Karen | `feat/karen-textile` | textile | Vach | — | в dev |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | в dev |
| 9 | Vach | `feat/vach-catalog` | cart | Artush | — | в dev |
| 10 | Ashot | `feat/ashot-ui` | ui | Mariam | — | в dev |

Очередь именами: **Lead → Suro → Artush → Vach → Karen → Svet → Daniel → Hayk → Mariam → Ashot**.

Колонка «Статус»:

- `не начато` — ветка волны 3 ещё не в ревью
- `ждёт PR` — работа есть, открытого PR в `dev` нет
- `в ревью` — PR открыт, ворота ниже не пройдены
- `в dev` — смержено, и имя из «После кого» уже было в `dev`

Контракт покупки мержить по очереди волны 3. Экран волны 4 она не задерживает. Если «После кого» ещё не `в dev`, PR контракта не принимать. Конфликт чинить вместе с владельцем файла. Чужую зону не переписывать. Номер PR не ставить, пока merge не случился.

## Ворота merge

Один PR = одна зона. Base — `dev`. Текст ворот — «Lead не мержит, пока» из раздела ученика в [task-wave3.md](../../../task-wave3.md).

- **Suro.** `cart` и `orders` стоят в `INSTALLED_APPS`. `migrate` на чистом SQLite проходит. В `settings` читаются `IDRAM_REC_ACCOUNT`, `IDRAM_SECRET_KEY`, `IDRAM_PAYMENT_URL`, `IDRAM_LANGUAGE`, `ORDER_NOTIFY_EMAIL`. В diff нет моделей и платёжных вью.
- **Artush.** `idram_language('am'|'en'|'ru')` даёт `AM` / `EN` / `RU`. `de` не становится `EN` молча. Health отвечает `{"status":"ok"}`.
- **Vach.** Без токена `GET /api/cart/` даёт 401. Неизвестный или снятый sku — 404. Повторный POST того же sku увеличивает количество, а не плодит строку. `qty` 0 удаляет строку. Цена — строка с двумя знаками. `models.py` каталога в diff нет.
- **Karen.** На `/textile` кнопка кладёт товар Textile в корзину и не рисует товар Baby.
- **Svet.** На `/baby` кнопка кладёт товар Baby и не меняет страницу Textile.
- **Daniel.** Заказ создаётся со статусом `pending` и уникальным `bill_no`. Чужой пользователь по этому номеру получает 404. `send_order_paid_email` не меняет статус. Пустой `ORDER_NOTIFY_EMAIL` не роняет вызов. В diff нет вью Idram и нет правок Footer.
- **Hayk.** Пустая корзина на `POST /api/checkout/` даёт 400. Непустая создаёт `pending`, очищает корзину и не ставит `paid`. Precheck с верной суммой отвечает `OK` и не меняет статус. Верный checksum ставит `paid` и шлёт одно письмо. Повтор того же POST снова `OK` и без второго письма. Плохой checksum оставляет `pending`. `/account` логинит через уже существующий `POST /api/auth/token/` и `setAuthToken`.
- **Mariam.** Account ведёт на `/account`, Cart — на `/cart`. С токеном в шапке виден `count`. Страница корзины показывает строки. `?success=1` на экране не написано как «оплачено».
- **Ashot.** `/checkout/success` и `/checkout/fail` читают `GET /api/orders/<bill_no>/`. Слово «оплачено» есть только при `status=paid`. `python manage.py test` зелёный целиком. В diff нет полей чужих моделей и нет `index.css`.

## После PR ученика 10 (Ashot)

Этот список не отмечать, пока ученик 10 не в `dev`. Wave 3 этим коммитом не закрывается.

- [x] `/api/health/` отвечает `{"status":"ok"}`
- [x] Swagger показывает корзину, checkout, callback Idram и заказ
- [x] `/`, `/textile` и `/baby` по-прежнему читают API
- [x] `/cart`, `/account` и `/checkout/success` открываются
- [x] повторный callback Idram не шлёт второе письмо
- [x] `python manage.py test` зелёный целиком
- [x] Postgres в diff волны нет

Ученик 10 в `dev`. Список отмечен. `python manage.py test` — 40 тестов, зелёный. Повторный callback не шлёт второе письмо. «Оплачено» только при `status=paid`.

## English

Student **1**, branch `feat/lead`. The `#` column is the student number and matches [TASK.md](../../../TASK.md) and the headings in [task-wave3.md](../../../task-wave3.md). “After” is the person who must already be in `dev`. Current task: [task-wave7.md](../../../task-wave7.md), section “1 — Lead”. Wave 6 is closed: [task-wave6.md](../../../task-wave6.md). Wave 5 is closed: [task-wave5.md](../../../task-wave5.md). Wave 4 is closed: [task-wave4.md](../../../task-wave4.md). Purchase contract: [task-wave3.md](../../../task-wave3.md). Give your agent [01-lead.md](../../agents/01-lead.md) in full.

Wave 1 and Wave 2 are closed. Do not write Wave 3 features yourself. **Finish Wave 3 by the end of January 2027.** Do not start Postgres.

### Wave 7 board

Wave 7 is open. Purchase and motion, ready to deploy. The open gate is passed: Wave 6 is in `dev`. Wave 6 stays closed and is not reopened by this table. Do not draw screens. Do not push `main`. Do not accept an animation library, a slider library, or a stored card number.

| # | Name | Branch | Zone | After | PR | Status |
|---|------|--------|------|-------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | in review |
| 2 | Suro | `feat/suro-api` | gateway | Mariam | — | not started |
| 3 | Artush | `feat/artush-i18n` | i18n | Hayk | — | not started |
| 4 | Hayk | `feat/hayk-gateway` | checkout-cart-account | Svet | — | not started |
| 5 | Mariam | `feat/mariam-header` | header | Vach | — | not started |
| 6 | Daniel | `feat/daniel-footer` | orders-footer | Ashot | — | not started |
| 7 | Karen | `feat/karen-textile` | textile | Suro | — | not started |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | not started |
| 9 | Vach | `feat/vach-catalog` | product | Daniel | — | not started |
| 10 | Ashot | `feat/ashot-ui` | slider-tokens | Lead | — | not started |

Name queue: **Lead → Ashot → Daniel → Vach → Mariam → Suro → Karen → Svet → Hayk → Artush**.

Ashot is next. The Lead row stays `in review` until this pull request is in `dev`. The other nine rows stay `not started`. This board does not close Wave 7.

The status column on this board uses only three values, the same in Russian, English, and Armenian:

- `not started` — this wave’s work is not in review yet
- `in review` — the board or a pull request is open, and that student’s gates are not passed
- `in dev` — it is merged, and the name in “After” was already in `dev`

Merge Wave 7 in this order. Base — `dev`. Gates — the “Lead does not merge until” line in [task-wave7.md](../../../task-wave7.md).

**Do not open Wave 7 until:** Wave 6 is in `dev`.

**Do not close Wave 7 until:** a signed-in `/account` shows the summary and the history, Card and Cash add to the cart, cash stays `pending` without Idram and without the word paid, card leaves for Idram and stays `pending`, the amount has no 3000, `/textile` and `/baby` slide the hero, the categories, and one more row, every button has hover and active, the result of the click also moves, reduced motion removes shift and scale, `python manage.py test` is green, the three JSON files parse, and the diff has no Postgres, no animation library, no slider library, and no stored card number.

### Wave 6 board

Wave 6 is closed. Both Figma files, CSS motion, shell with `main` by content. Wave 5 is closed and is not reopened by this table. Wave 3 is not closed by this table. Do not reassign registration or Google.

| # | Name | Branch | Zone | After | PR | Status |
|---|------|--------|------|-------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | in dev |
| 2 | Suro | `feat/suro-api` | gateway | Mariam | — | in dev |
| 3 | Artush | `feat/artush-i18n` | i18n | Hayk | — | in dev |
| 4 | Hayk | `feat/hayk-gateway` | wholesale-cart | Daniel | — | in dev |
| 5 | Mariam | `feat/mariam-header` | header | Vach | — | in dev |
| 6 | Daniel | `feat/daniel-footer` | footer | Svet | — | in dev |
| 7 | Karen | `feat/karen-textile` | textile | Suro | — | in dev |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | in dev |
| 9 | Vach | `feat/vach-catalog` | product | Ashot | — | in dev |
| 10 | Ashot | `feat/ashot-ui` | design-shell | Lead | — | in dev |

Name queue: **Lead → Ashot → Vach → Mariam → Suro → Karen → Svet → Daniel → Hayk → Artush**.

Ten rows are in this tree. Pull request numbers are not invented: the PR column stays `—`. The three JSON files parse. `/`, `/textile`, `/baby`, `/product/:sku`, `/cart`, and `/account` open. A short page’s `main` reaches the bottom of the window, and a long page’s `main` is not clipped. `python manage.py test` is green: 40 tests. The diff has no Postgres and no new payment method. Wave 3 stays open.

Merge Wave 6 PRs in this order. Base — `dev`. Gates — the “Lead does not merge until” line in [task-wave6.md](../../../task-wave6.md).

**Do not open Wave 6 until:** the registration and purchase-screen pull request is in `dev`.

**Do not close Wave 6 until:** nine zones are in `dev`, three JSON files parse, `/`, `/textile`, `/baby`, `/product/:sku`, `/cart`, and `/account` open, a short page’s `main` reaches the bottom of the window, a long page’s `main` is not clipped, `python manage.py test` is green, and the diff has no Postgres and no new payment method.

### Wave 5 board

Wave 5 is closed. It is the full frame: home, the design system, Textile, and Baby, desktop and mobile. Wave 4 stays closed. This table does not close Wave 3.

| # | Name | Branch | Zone | After | PR | Status |
|---|------|--------|------|-------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | #64 | in dev |
| 2 | Suro | `feat/suro-api` | gateway | Mariam | #68 | in dev |
| 3 | Artush | `feat/artush-i18n` | i18n | Hayk | #69, #77 | in dev |
| 4 | Hayk | `feat/hayk-gateway` | wholesale | Daniel | #78 | in dev |
| 5 | Mariam | `feat/mariam-header` | header | Vach | #73 | in dev |
| 6 | Daniel | `feat/daniel-footer` | footer | Svet | #77 | in dev |
| 7 | Karen | `feat/karen-textile` | textile | Suro | #70 | in dev |
| 8 | Svet | `feat/svet-baby` | baby | Karen | #75 | in dev |
| 9 | Vach | `feat/vach-catalog` | product-card | Ashot | #69 | in dev |
| 10 | Ashot | `feat/ashot-ui` | design | Lead | #66 | in dev |

Queue: **Lead → Ashot → Vach → Mariam → Suro → Karen → Svet → Daniel → Hayk → Artush**.

All ten rows are in dev. The three JSON files parse. `/`, `/textile`, `/baby`, and `/design` were checked at 1440 and at a narrow width. The wave diff has no Postgres and no payment edits. Wave 3 stays open.

Merge Wave 5 pull requests in this order. Base is `dev`. A gate is the “Lead does not merge until” line in [task-wave5.md](../../../task-wave5.md).

**Do not close Wave 5 until:** the nine zones are in `dev`, the three JSON files parse, `/`, `/textile`, and `/baby` show their sections at 1440 and at the mobile frame width, `/design` opens, and the diff has no Postgres and no payment edits.

### Wave 4 board

Wave 4 is closed in this tree: the ten screens are in `dev`, the three JSON files parse, and `/checkout/success` does not say paid without `status=paid`. This table does not close Wave 3.

| # | Name | Branch | Zone | After | PR | Status |
|---|------|--------|------|-------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | closed |
| 2 | Suro | `feat/suro-api` | gateway | Lead | — | closed |
| 3 | Artush | `feat/artush-i18n` | i18n | Mariam | — | closed |
| 4 | Hayk | `feat/hayk-gateway` | account | Daniel | — | closed |
| 5 | Mariam | `feat/mariam-header` | header-cart | Hayk | — | closed |
| 6 | Daniel | `feat/daniel-footer` | footer | Svet | — | closed |
| 7 | Karen | `feat/karen-textile` | textile | Vach | — | closed |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | closed |
| 9 | Vach | `feat/vach-catalog` | product-card | Suro | — | closed |
| 10 | Ashot | `feat/ashot-ui` | checkout-ui | Artush | — | closed |

Queue: **Lead → Suro → Vach → Karen → Svet → Daniel → Hayk → Mariam → Artush → Ashot**.

Merge current screen pull requests in this order. Base is `dev`.

### Wave 3 board

Wave 3 is closed in this tree: the cart, the order, Idram, and one email. Pull request numbers are not invented, so the PR column stays `—`. This table does not reopen Wave 4 or Wave 6.

| # | Name | Branch | Zone | After | PR | Status |
|---|------|--------|------|-------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | in dev |
| 2 | Suro | `feat/suro-api` | api | Lead | — | in dev |
| 3 | Artush | `feat/artush-i18n` | i18n | Suro | — | in dev |
| 4 | Hayk | `feat/hayk-gateway` | payments | Daniel | — | in dev |
| 5 | Mariam | `feat/mariam-header` | cart-page | Hayk | — | in dev |
| 6 | Daniel | `feat/daniel-footer` | orders | Svet | — | in dev |
| 7 | Karen | `feat/karen-textile` | textile | Vach | — | in dev |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | in dev |
| 9 | Vach | `feat/vach-catalog` | cart | Artush | — | in dev |
| 10 | Ashot | `feat/ashot-ui` | ui | Mariam | — | in dev |

Queue: **Lead → Suro → Artush → Vach → Karen → Svet → Daniel → Hayk → Mariam → Ashot**.

Status column:

- `not started` — the Wave 3 branch is not in review yet
- `waiting for a PR` — the work exists, and there is no open pull request into `dev`
- `in review` — a pull request is open, and the gates below are not passed
- `in dev` — it is merged, and the name in “After” was already in `dev`

Merge the purchase contract in the Wave 3 order. That order does not hold a Wave 4 screen. If “After” is not yet `in dev`, do not merge that contract pull request. Do not write a PR number before the merge.

### Merge gates

One pull request is one zone. Base is `dev`. Each gate is the “Lead does not merge until” line in that student’s section of [task-wave3.md](../../../task-wave3.md).

- **Suro.** `cart` and `orders` are installed. `migrate` passes on a clean SQLite file. Settings read the Idram keys and `ORDER_NOTIFY_EMAIL`. The diff has no models and no payment views.
- **Artush.** `idram_language` maps `am`/`en`/`ru` to `AM`/`EN`/`RU`. `de` does not become `EN`. Health is `{"status":"ok"}`.
- **Vach.** `GET /api/cart/` without a token is 401. An unknown or unpublished sku is 404. A second POST of the same sku increases quantity. `qty` 0 deletes the line. Price is a two-decimal string. Catalog `models.py` is not in the diff.
- **Karen.** `/textile` adds a Textile product and does not show a Baby product.
- **Svet.** `/baby` adds a Baby product and does not change the Textile page.
- **Daniel.** An order starts `pending` with a unique `bill_no`. Another user gets 404 for that number. `send_order_paid_email` does not change status. An empty `ORDER_NOTIFY_EMAIL` does not raise. No Idram view and no Footer edits.
- **Hayk.** An empty cart is 400 on checkout. A filled cart becomes `pending`, the cart is cleared, and the order is not `paid`. A matching precheck is `OK` and does not change status. A valid checksum sets `paid` and sends one email. The same POST again is `OK` with no second email. A bad checksum leaves `pending`. `/account` logs in through the existing token endpoint and `setAuthToken`.
- **Mariam.** Account links to `/account`, Cart links to `/cart`, and the header shows `count` when a token exists. `?success=1` is not rendered as paid.
- **Ashot.** Success and fail pages read the order GET. The paid word appears only when `status` is `paid`. `python manage.py test` is green. No foreign model fields and no `index.css` in the diff.

### After student 10 (Ashot)

Leave every box empty until student 10 is in `dev`. This commit does not close Wave 3.

- [x] `/api/health/` returns `{"status":"ok"}`
- [x] Swagger lists cart, checkout, the Idram callback, and the order
- [x] `/`, `/textile`, and `/baby` still read the API
- [x] `/cart`, `/account`, and `/checkout/success` open
- [x] a duplicate Idram callback does not send a second email
- [x] `python manage.py test` is green end to end
- [x] the wave diff has no Postgres

Student 10 is in `dev`. The list above is checked. `python manage.py test` is 40 tests, green. A repeated callback does not send a second email. “Paid” appears only when `status` is `paid`.

## Հայերեն

Աշակերտ **1**, ճյուղը՝ `feat/lead`։ `#` սյունը աշակերտի համարն է և համընկնում է [TASK.md](../../../TASK.md)-ի ու [task-wave3.md](../../../task-wave3.md)-ի վերնագրերի հետ։ «Ումից հետո» նշանակում է՝ ով արդեն պետք է լինի `dev`-ում։ Ընթացիկ առաջադրանք՝ [task-wave7.md](../../../task-wave7.md), բաժին «1 — Lead»։ Wave 6-ը փակ է՝ [task-wave6.md](../../../task-wave6.md)։ Wave 5-ը փակ է՝ [task-wave5.md](../../../task-wave5.md)։ Wave 4-ը փակ է՝ [task-wave4.md](../../../task-wave4.md)։ Գնման պայմանագիր՝ [task-wave3.md](../../../task-wave3.md)։ Գործակալին տուր ամբողջ [01-lead.md](../../agents/01-lead.md) ֆայլը։

Wave 1-ը և Wave 2-ը փակ են։ Wave 3-ի ֆիչերն ինքդ չգրել։ **Wave 3-ն ավարտել մինչև 2027-ի հունվարի վերջ։** Postgres չբարձրացնել։

### Wave 7-ի տախտակ

Wave 7-ը բաց է. գնում և շարժում՝ deploy-ի համար։ Բացման դուռն անցած է. Wave 6-ը `dev`-ում է։ Wave 6-ը փակ է մնում և այս աղյուսակով չի բացվում։ Էկրաններ չնկարել։ `main` չpush անել։ Անիմացիայի գրադարան, սլայդերի գրադարան և պահված քարտի համար չընդունել։

| # | Անուն | Ճյուղ | Գոտի | Ումից հետո | PR | Կարգավիճակ |
|---|------|--------|------|------------|----|------------|
| 1 | Lead | `feat/lead` | lead | — | — | գրախոսության մեջ |
| 2 | Suro | `feat/suro-api` | gateway | Mariam | — | չսկսված |
| 3 | Artush | `feat/artush-i18n` | i18n | Hayk | — | չսկսված |
| 4 | Hayk | `feat/hayk-gateway` | checkout-cart-account | Svet | — | չսկսված |
| 5 | Mariam | `feat/mariam-header` | header | Vach | — | չսկսված |
| 6 | Daniel | `feat/daniel-footer` | orders-footer | Ashot | — | չսկսված |
| 7 | Karen | `feat/karen-textile` | textile | Suro | — | չսկսված |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | չսկսված |
| 9 | Vach | `feat/vach-catalog` | product | Daniel | — | չսկսված |
| 10 | Ashot | `feat/ashot-ui` | slider-tokens | Lead | — | չսկսված |

Հերթը՝ **Lead → Ashot → Daniel → Vach → Mariam → Suro → Karen → Svet → Hayk → Artush**։

Հաջորդը Ashot-ն է։ Lead-ի տողը `գրախոսության մեջ` է, քանի դեռ այս PR-ը `dev`-ում չէ։ Մյուս ինը տողերը `չսկսված` են։ Այս տախտակը Wave 7-ը չի փակում։

«Կարգավիճակ» սյունն այստեղ միայն երեք արժեք ունի, նույնը ռուսերենում, անգլերենում և հայերենում.

- `չսկսված` — այս ալիքի աշխատանքը դեռ գրախոսության մեջ չէ
- `գրախոսության մեջ` — տախտակը կամ PR-ը բաց է, աշակերտի դռները անցած չեն
- `dev-ում` — միավորված է, և «Ումից հետո» սյան անունն արդեն `dev`-ում էր

Wave 7-ի PR-ները միավորել այս հերթով։ Base-ը `dev` է։ Դուռը [task-wave7.md](../../../task-wave7.md)-ի «Lead-ը չի merge անում, քանի դեռ» տողն է։

**Wave 7-ը մի բացիր, քանի դեռ.** Wave 6-ը `dev`-ում է։

**Wave 7-ը մի փակիր, քանի դեռ.** մուտք գործած `/account`-ը ցույց է տալիս ամփոփում և պատմություն, Card-ը և Cash-ը ապրանք են դնում զամբյուղ, կանխիկը մնում է `pending` առանց Idram-ի և առանց «վճարված» բառի, քարտը գնում է Idram և մնում է `pending`, գումարում 3000 չկա, `/textile`-ը և `/baby`-ն սահեցնում են hero-ն, կատեգորիաները և ևս մի շարք, ամեն կոճակ ունի hover և active, կտտոցի արդյունքը նույնպես շարժվում է, reduced motion-ը հանում է շեղումն ու մասշտաբը, թեստերը կանաչ են, երեք JSON-ը վերլուծվում են, diff-ում չկա Postgres, անիմացիայի գրադարան, սլայդերի գրադարան և պահված քարտի համար։

### Wave 6-ի տախտակ

Wave 6-ը փակ է։ Երկու Figma ֆայլ, CSS շարժում, պատյան՝ `main`-ով ըստ բովանդակության։ Wave 5-ը փակ է և այս աղյուսակով չի բացվում։ Wave 3-ը այս աղյուսակով չի փակվում։ Գրանցումը և Google-ը նորից մի հանձնարարիր։

| # | Անուն | Ճյուղ | Գոտի | Ումից հետո | PR | Կարգավիճակ |
|---|------|--------|------|------------|----|------------|
| 1 | Lead | `feat/lead` | lead | — | — | dev-ում |
| 2 | Suro | `feat/suro-api` | gateway | Mariam | — | dev-ում |
| 3 | Artush | `feat/artush-i18n` | i18n | Hayk | — | dev-ում |
| 4 | Hayk | `feat/hayk-gateway` | wholesale-cart | Daniel | — | dev-ում |
| 5 | Mariam | `feat/mariam-header` | header | Vach | — | dev-ում |
| 6 | Daniel | `feat/daniel-footer` | footer | Svet | — | dev-ում |
| 7 | Karen | `feat/karen-textile` | textile | Suro | — | dev-ում |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | dev-ում |
| 9 | Vach | `feat/vach-catalog` | product | Ashot | — | dev-ում |
| 10 | Ashot | `feat/ashot-ui` | design-shell | Lead | — | dev-ում |

Հերթը՝ **Lead → Ashot → Vach → Mariam → Suro → Karen → Svet → Daniel → Hayk → Artush**։

Տասը տողն այս ծառում է։ PR համարներ չեն հորինվել. PR սյունը մնում է `—`։ Երեք JSON-ը բացվում են։ `/`, `/textile`, `/baby`, `/product/:sku`, `/cart` և `/account` բացվում են։ Կարճ էջի `main`-ը հասնում է պատուհանի ներքևը, երկար էջի `main`-ը չի կտրվում։ `python manage.py test`-ը կանաչ է՝ 40 թեստ։ Diff-ում Postgres և նոր վճարման եղանակ չկա։ Wave 3-ը բաց է մնում։

Wave 6-ի PR-ները միավորել այս հերթով։ Base-ը `dev` է։ Դուռը [task-wave6.md](../../../task-wave6.md)-ի «Lead-ը չի merge անում, քանի դեռ» տողն է։

**Wave 6-ը մի բացիր, քանի դեռ.** գրանցման և գնման էկրանների PR-ը `dev`-ում է։

**Wave 6-ը մի փակիր, քանի դեռ.** ինը գոտիները `dev`-ում են, երեք JSON-ը վավեր են, `/`, `/textile`, `/baby`, `/product/:sku`, `/cart` և `/account` բացվում են, կարճ էջի `main`-ը հասնում է պատուհանի ներքևը, երկար էջի `main`-ը չի կտրվում, `python manage.py test`-ը կանաչ է, diff-ում Postgres և նոր վճարման եղանակ չկա։

### Wave 5-ի տախտակ

Wave 5-ը փակ է։ Դա լրիվ կադրն է՝ գլխավոր, դիզայն-համակարգ, Textile և Baby, desktop և mobile։ Wave 4-ը մնում է փակ։ Այս աղյուսակը Wave 3-ը չի փակում։

| # | Անուն | Ճյուղ | Գոտի | Ումից հետո | PR | Կարգավիճակ |
|---|------|--------|------|------------|----|------------|
| 1 | Lead | `feat/lead` | lead | — | #64 | dev-ում |
| 2 | Suro | `feat/suro-api` | gateway | Mariam | #68 | dev-ում |
| 3 | Artush | `feat/artush-i18n` | i18n | Hayk | #69, #77 | dev-ում |
| 4 | Hayk | `feat/hayk-gateway` | wholesale | Daniel | #78 | dev-ում |
| 5 | Mariam | `feat/mariam-header` | header | Vach | #73 | dev-ում |
| 6 | Daniel | `feat/daniel-footer` | footer | Svet | #77 | dev-ում |
| 7 | Karen | `feat/karen-textile` | textile | Suro | #70 | dev-ում |
| 8 | Svet | `feat/svet-baby` | baby | Karen | #75 | dev-ում |
| 9 | Vach | `feat/vach-catalog` | product-card | Ashot | #69 | dev-ում |
| 10 | Ashot | `feat/ashot-ui` | design | Lead | #66 | dev-ում |

Հերթը՝ **Lead → Ashot → Vach → Mariam → Suro → Karen → Svet → Daniel → Hayk → Artush**։

Բոլոր տասը տողերը dev-ում են։ Երեք JSON-ը բացվում են։ `/`, `/textile`, `/baby` և `/design` ստուգվել են 1440-ում և նեղ լայնքում։ Ալիքի diff-ում Postgres և վճարման փոփոխություն չկա։ Wave 3-ը բաց է մնում։

Wave 5-ի PR-ները միավորել այս հերթով։ Base-ը `dev` է։ Դուռը [task-wave5.md](../../../task-wave5.md)-ի «Lead-ը չի merge անում, քանի դեռ» տողն է։

**Wave 5-ը չփակել, քանի դեռ** ինը գոտին `dev`-ում է, երեք JSON-ը բացվում են, `/`, `/textile` և `/baby` իրենց սեկցիաները ցույց են տալիս 1440-ում և mobile լայնքում, `/design`-ը բացվում է, և diff-ում Postgres ու վճարման փոփոխություն չկա։

### Wave 4-ի տախտակ

Wave 4-ը այս ծառում փակ է. տասը էկրանը `dev`-ում են, երեք JSON-ը բացվում են, և `/checkout/success`-ը առանց `status=paid` «վճարված» չի գրում։ Այս աղյուսակը Wave 3-ը չի փակում։

| # | Անուն | Ճյուղ | Գոտի | Ումից հետո | PR | Կարգավիճակ |
|---|------|--------|------|------------|----|------------|
| 1 | Lead | `feat/lead` | lead | — | — | փակված |
| 2 | Suro | `feat/suro-api` | gateway | Lead | — | փակված |
| 3 | Artush | `feat/artush-i18n` | i18n | Mariam | — | փակված |
| 4 | Hayk | `feat/hayk-gateway` | account | Daniel | — | փակված |
| 5 | Mariam | `feat/mariam-header` | header-cart | Hayk | — | փակված |
| 6 | Daniel | `feat/daniel-footer` | footer | Svet | — | փակված |
| 7 | Karen | `feat/karen-textile` | textile | Vach | — | փակված |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | փակված |
| 9 | Vach | `feat/vach-catalog` | product-card | Suro | — | փակված |
| 10 | Ashot | `feat/ashot-ui` | checkout-ui | Artush | — | փակված |

Հերթը՝ **Lead → Suro → Vach → Karen → Svet → Daniel → Hayk → Mariam → Artush → Ashot**։

Ընթացիկ էկրանների PR-ները միավորել այս հերթով։ Base-ը `dev` է։

### Wave 3-ի տախտակ

Wave 3-ը փակ է այս ծառում՝ զամբյուղ, պատվեր, Idram և մեկ նամակ։ PR համարներ չեն հորինվել, PR սյունը մնում է `—`։ Այս աղյուսակը Wave 4-ը և Wave 6-ը նորից չի բացում։

| # | Անուն | Ճյուղ | Գոտի | Ումից հետո | PR | Կարգավիճակ |
|---|------|--------|------|------------|----|------------|
| 1 | Lead | `feat/lead` | lead | — | — | dev-ում |
| 2 | Suro | `feat/suro-api` | api | Lead | — | dev-ում |
| 3 | Artush | `feat/artush-i18n` | i18n | Suro | — | dev-ում |
| 4 | Hayk | `feat/hayk-gateway` | payments | Daniel | — | dev-ում |
| 5 | Mariam | `feat/mariam-header` | cart-page | Hayk | — | dev-ում |
| 6 | Daniel | `feat/daniel-footer` | orders | Svet | — | dev-ում |
| 7 | Karen | `feat/karen-textile` | textile | Vach | — | dev-ում |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | dev-ում |
| 9 | Vach | `feat/vach-catalog` | cart | Artush | — | dev-ում |
| 10 | Ashot | `feat/ashot-ui` | ui | Mariam | — | dev-ում |

Հերթը՝ **Lead → Suro → Artush → Vach → Karen → Svet → Daniel → Hayk → Mariam → Ashot**։

«Կարգավիճակ» սյունը.

- `չի սկսվել` — Wave 3-ի ճյուղը դեռ գրախոսության մեջ չէ
- `սպասում է PR` — աշխատանքը կա, բաց PR դեպի `dev` չկա
- `գրախոսության մեջ` — PR-ը բաց է, ներքևի դռները անցած չեն
- `dev-ում` — միավորված է, և «Ումից հետո» սյան անունն արդեն `dev`-ում էր

Գնման պայմանագիրը միավորել Wave 3-ի հերթով։ Այդ հերթը Wave 4-ի էկրանը չի պահում։ Եթե «Ումից հետո» դեռ `dev-ում` չէ, պայմանագրի PR-ը չընդունել։ PR-ի համարը մի գրի, քանի դեռ merge չի եղել։

### Merge-ի դռներ

Մեկ PR = մեկ գոտի։ Base-ը `dev` է։ Դռան տեքստը՝ [task-wave3.md](../../../task-wave3.md)-ի այդ աշակերտի «Lead-ը չի merge անում, քանի դեռ» տողը։

- **Suro.** `cart`-ը և `orders`-ը `INSTALLED_APPS`-ում են։ `migrate`-ը մաքուր SQLite-ով անցնում է։ Settings-ը կարդում է Idram-ի բանալիները և `ORDER_NOTIFY_EMAIL`-ը։ Diff-ում չկան մոդելներ և վճարման վյուեր։
- **Artush.** `idram_language`-ը `am`/`en`/`ru`-ն դարձնում է `AM`/`EN`/`RU`։ `de`-ն լուռ `EN` չի դառնում։ Health-ը `{"status":"ok"}` է։
- **Vach.** Առանց թոքենի `GET /api/cart/`-ը 401 է։ Անհայտ կամ չհրապարակված sku-ն 404 է։ Նույն sku-ի երկրորդ POST-ը քանակն է ավելացնում։ `qty` 0-ն ջնջում է տողը։ Գինը երկու նիշով տող է։ Կատալոգի `models.py`-ն diff-ում չկա։
- **Karen.** `/textile`-ը Textile ապրանք է դնում զամբյուղ և Baby չի ցույց տալիս։
- **Svet.** `/baby`-ը Baby ապրանք է դնում և Textile էջը չի փոխում։
- **Daniel.** Պատվերը սկսում է `pending`-ով և եզակի `bill_no`-ով։ Ուրիշ օգտատերը այդ համարով 404 է ստանում։ `send_order_paid_email`-ը կարգավիճակը չի փոխում։ Դատարկ `ORDER_NOTIFY_EMAIL`-ը կանչը չի գցում։ Idram-ի վյու և Footer-ի ուղղում չկա։
- **Hayk.** Դատարկ զամբյուղը checkout-ում 400 է։ Լիքը զամբյուղը դառնում է `pending`, զամբյուղը մաքրվում է, `paid` չի դրվում։ Ճիշտ precheck-ը `OK` է և կարգավիճակը չի փոխում։ Ճիշտ checksum-ը դնում է `paid` և ուղարկում է մեկ նամակ։ Նույն POST-ը կրկին `OK` է՝ առանց երկրորդ նամակի։ Վատ checksum-ը թողնում է `pending`։ `/account`-ը մտնում է արդեն եղած token endpoint-ով և `setAuthToken`-ով։
- **Mariam.** Account-ը տանում է `/account`, Cart-ը՝ `/cart`։ Թոքենով վերնագրում երևում է `count`։ `?success=1`-ը էկրանին «վճարված» չի գրվում։
- **Ashot.** Հաջողության և ձախողման էջերը կարդում են պատվերի GET-ը։ «Վճարված» բառը կա միայն `status=paid` դեպքում։ `python manage.py test`-ը կանաչ է։ Diff-ում չկան ուրիշի մոդելների դաշտեր և `index.css`։

### 10-րդ աշակերտից հետո (Ashot)

Բոլոր վանդակները թող դատարկ, քանի դեռ 10-րդ աշակերտը `dev`-ում չէ։ Այս կոմիտը Wave 3-ը չի փակում։

- [x] `/api/health/`-ը վերադարձնում է `{"status":"ok"}`
- [x] Swagger-ում երևում են զամբյուղը, checkout-ը, Idram callback-ը և պատվերը
- [x] `/`, `/textile` և `/baby` առաջվա պես կարդում են API-ն
- [x] `/cart`, `/account` և `/checkout/success` բացվում են
- [x] Idram-ի կրկնակի callback-ը երկրորդ նամակ չի ուղարկում
- [x] `python manage.py test`-ը ամբողջովին կանաչ է
- [x] ալիքի diff-ում Postgres չկա

10-րդ աշակերտը `dev`-ում է։ Ցանկը նշված է։ `python manage.py test`-ը 40 թեստ է, կանաչ։ Կրկնակի callback-ը երկրորդ նամակ չի ուղարկում։ «Վճարված» կա միայն `status=paid` դեպքում։

---

# Архив — доска Wave 2 (закрыта)

Не выполнять и не мержить заново. Публичное API и витрина уже в этом дереве. Подробности: [task-wave2.md](../../../task-wave2.md).

Номера PR сюда не переносятся: на рабочей доске волны их не было. Выдумывать номер нельзя. Колонка PR остаётся `—`.

| # | Имя | Ветка | Зона | После кого | PR | Статус |
|---|-----|--------|------|------------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | закрыта в этом дереве |
| 2 | Suro | `feat/suro-api` | api | Lead | — | закрыта в этом дереве |
| 3 | Artush | `feat/artush-i18n` | i18n | Suro | — | закрыта в этом дереве |
| 4 | Hayk | `feat/hayk-gateway` | gateway | Vach | — | закрыта в этом дереве |
| 5 | Mariam | `feat/mariam-header` | header | Daniel | — | закрыта в этом дереве |
| 6 | Daniel | `feat/daniel-footer` | footer | Hayk | — | закрыта в этом дереве |
| 7 | Karen | `feat/karen-textile` | textile | Mariam | — | закрыта в этом дереве |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | закрыта в этом дереве |
| 9 | Vach | `feat/vach-catalog` | catalog | Artush | — | закрыта в этом дереве |
| 10 | Ashot | `feat/ashot-ui` | ui | Svet | — | закрыта в этом дереве |

Очередь волны 2: **Lead → Suro → Artush → Vach → Hayk → Daniel → Mariam → Karen → Svet → Ashot**.

Проверки закрытия. Галочка стоит только на том, что проверено в коммите, который закрыл волну. Остальное не отмечено: эти адреса в том коммите в браузере не открывались.

- [ ] `/api/health/` отвечает `{"status":"ok"}`
- [ ] Swagger показывает пути контракта волны 2
- [ ] `/api/admin/analytics/` открывается только staff и показывает живые числа
- [x] `/`, `/textile` и `/baby` читают API
- [ ] несуществующий путь открывается
- [x] повторная подписка не создаёт вторую строку
- [x] `python manage.py test` зелёный целиком
- [x] в diff закрытия нет корзины, заказов и Postgres

## English

Wave 2 board, closed. Do not merge it again. PR numbers stay `—`: the working board never had them, and they are not invented here. Detail: [task-wave2.md](../../../task-wave2.md).

| # | Name | Branch | Zone | After | PR | Status |
|---|------|--------|------|-------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | closed in this tree |
| 2 | Suro | `feat/suro-api` | api | Lead | — | closed in this tree |
| 3 | Artush | `feat/artush-i18n` | i18n | Suro | — | closed in this tree |
| 4 | Hayk | `feat/hayk-gateway` | gateway | Vach | — | closed in this tree |
| 5 | Mariam | `feat/mariam-header` | header | Daniel | — | closed in this tree |
| 6 | Daniel | `feat/daniel-footer` | footer | Hayk | — | closed in this tree |
| 7 | Karen | `feat/karen-textile` | textile | Mariam | — | closed in this tree |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | closed in this tree |
| 9 | Vach | `feat/vach-catalog` | catalog | Artush | — | closed in this tree |
| 10 | Ashot | `feat/ashot-ui` | ui | Svet | — | closed in this tree |

Wave 2 queue: **Lead → Suro → Artush → Vach → Hayk → Daniel → Mariam → Karen → Svet → Ashot**.

A box is checked only when that close commit actually ran the check.

- [ ] `/api/health/` returns `{"status":"ok"}`
- [ ] Swagger lists the Wave 2 contract paths
- [ ] `/api/admin/analytics/` opens for staff only and shows live numbers
- [x] `/`, `/textile`, and `/baby` read the API
- [ ] an unknown path opens
- [x] a duplicate subscription does not insert a second row
- [x] `python manage.py test` is green end to end
- [x] the close diff has no cart, orders, or Postgres

## Հայերեն

Wave 2-ի տախտակ, փակ է։ Նորից չmerge անել։ PR-ի համարները մնում են `—`. աշխատանքային տախտակին չկային և այստեղ չեն հորինվում։ Մանրամասն՝ [task-wave2.md](../../../task-wave2.md)։

| # | Անուն | Ճյուղ | Գոտի | Ումից հետո | PR | Կարգավիճակ |
|---|------|--------|------|------------|----|------------|
| 1 | Lead | `feat/lead` | lead | — | — | փակ է այս ծառում |
| 2 | Suro | `feat/suro-api` | api | Lead | — | փակ է այս ծառում |
| 3 | Artush | `feat/artush-i18n` | i18n | Suro | — | փակ է այս ծառում |
| 4 | Hayk | `feat/hayk-gateway` | gateway | Vach | — | փակ է այս ծառում |
| 5 | Mariam | `feat/mariam-header` | header | Daniel | — | փակ է այս ծառում |
| 6 | Daniel | `feat/daniel-footer` | footer | Hayk | — | փակ է այս ծառում |
| 7 | Karen | `feat/karen-textile` | textile | Mariam | — | փակ է այս ծառում |
| 8 | Svet | `feat/svet-baby` | baby | Karen | — | փակ է այս ծառում |
| 9 | Vach | `feat/vach-catalog` | catalog | Artush | — | փակ է այս ծառում |
| 10 | Ashot | `feat/ashot-ui` | ui | Svet | — | փակ է այս ծառում |

Wave 2-ի հերթը՝ **Lead → Suro → Artush → Vach → Hayk → Daniel → Mariam → Karen → Svet → Ashot**։

Վանդակը նշվում է միայն այն ժամանակ, երբ փակող կոմիտն իրոք ստուգել է այդ կետը։

- [ ] `/api/health/`-ը վերադարձնում է `{"status":"ok"}`
- [ ] Swagger-ում երևում են Wave 2-ի ուղիները
- [ ] `/api/admin/analytics/`-ը բացվում է միայն staff-ի համար
- [x] `/`, `/textile` և `/baby` կարդում են API-ն
- [ ] անհայտ ուղին բացվում է
- [x] կրկնակի բաժանորդագրությունը երկրորդ տող չի ստեղծում
- [x] `python manage.py test`-ը ամբողջովին կանաչ է
- [x] փակող diff-ում չկան զամբյուղ, պատվեր և Postgres

---

# Архив — доска Wave 1 (закрыта)

Все строки этой таблицы уже в `dev`. Заново не мержить и не писать. Подробности: [task-advanced.md](../../../task-advanced.md).

| # | Имя | Ветка | Зона | После кого | PR | Статус |
|---|-----|--------|------|------------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | каркас проверен, вёл очередь |
| 2 | Suro | `feat/suro-api` | api | Lead | #1 | в `dev` |
| 3 | Artush | `feat/artush-i18n` | i18n | Suro | #2 | в `dev` |
| 4 | Hayk | `feat/hayk-gateway` | gateway | Daniel | #3 | в `dev` |
| 5 | Mariam | `feat/mariam-header` | header | Svet | #11 | в `dev` |
| 6 | Daniel | `feat/daniel-footer` | footer | Vach | #4 | в `dev` |
| 7 | Karen | `feat/karen-textile` | textile | Hayk | #10 | в `dev` |
| 8 | Svet | `feat/svet-baby` | baby | Karen | #5, #9 | в `dev` |
| 9 | Vach | `feat/vach-catalog` | catalog | Artush | #7 | в `dev` |
| 10 | Ashot | `feat/ashot-ui` | ui | Mariam | #8 | в `dev` |

Очередь волны 1: **Lead → Suro → Artush → Vach → Daniel → Hayk → Karen → Svet → Mariam → Ashot**.

## English

Wave 1 board, closed. Every row is already in `dev`. Do not merge it again.

| # | Name | Branch | Zone | After | PR | Status |
|---|------|--------|------|-------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | skeleton checked, ran the queue |
| 2 | Suro | `feat/suro-api` | api | Lead | #1 | in `dev` |
| 3 | Artush | `feat/artush-i18n` | i18n | Suro | #2 | in `dev` |
| 4 | Hayk | `feat/hayk-gateway` | gateway | Daniel | #3 | in `dev` |
| 5 | Mariam | `feat/mariam-header` | header | Svet | #11 | in `dev` |
| 6 | Daniel | `feat/daniel-footer` | footer | Vach | #4 | in `dev` |
| 7 | Karen | `feat/karen-textile` | textile | Hayk | #10 | in `dev` |
| 8 | Svet | `feat/svet-baby` | baby | Karen | #5, #9 | in `dev` |
| 9 | Vach | `feat/vach-catalog` | catalog | Artush | #7 | in `dev` |
| 10 | Ashot | `feat/ashot-ui` | ui | Mariam | #8 | in `dev` |

Wave 1 queue: **Lead → Suro → Artush → Vach → Daniel → Hayk → Karen → Svet → Mariam → Ashot**.

## Հայերեն

Wave 1-ի տախտակ, փակ է։ Բոլոր տողերն արդեն `dev`-ում են։ Նորից չmerge անել։

| # | Անուն | Ճյուղ | Գոտի | Ումից հետո | PR | Կարգավիճակ |
|---|------|--------|------|------------|----|------------|
| 1 | Lead | `feat/lead` | lead | — | — | կարկասը ստուգված է, վարել է հերթը |
| 2 | Suro | `feat/suro-api` | api | Lead | #1 | `dev`-ում |
| 3 | Artush | `feat/artush-i18n` | i18n | Suro | #2 | `dev`-ում |
| 4 | Hayk | `feat/hayk-gateway` | gateway | Daniel | #3 | `dev`-ում |
| 5 | Mariam | `feat/mariam-header` | header | Svet | #11 | `dev`-ում |
| 6 | Daniel | `feat/daniel-footer` | footer | Vach | #4 | `dev`-ում |
| 7 | Karen | `feat/karen-textile` | textile | Hayk | #10 | `dev`-ում |
| 8 | Svet | `feat/svet-baby` | baby | Karen | #5, #9 | `dev`-ում |
| 9 | Vach | `feat/vach-catalog` | catalog | Artush | #7 | `dev`-ում |
| 10 | Ashot | `feat/ashot-ui` | ui | Mariam | #8 | `dev`-ում |

Wave 1-ի հերթը՝ **Lead → Suro → Artush → Vach → Daniel → Hayk → Karen → Svet → Mariam → Ashot**։
