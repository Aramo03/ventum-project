# Ventum — учебный каркас

Магазин [Ventum](https://www.figma.com/design/0eqS5GfJPjqqiUD2uLVCPK/Untitled?node-id=0-1): вход с выбором магазина, витрина Textile и витрина Baby. Ученики собирают проект в команде. Волна 1 закрыта: модели и админка. Волна 2 закрыта: публичное API, витрины и формы подвала. Волна 5 закрыта: полный кадр. Волна 6 закрыта: оба файла Figma, движение и оболочка. Текущее задание — последняя волна 7, покупка и движение к deploy: [task-wave7.md](task-wave7.md). Волна 3 остаётся контрактом корзины, заказа, Idram и письма.

**RU / EN / HY** — читай гайды на том языке, который удобен. Код и имена API — на английском.

## С чего начать

1. [CONTRIBUTING.md](CONTRIBUTING.md) — git: `main` не трогать, работа в своей ветке, PR только в `dev`. День задания, следующий день — merge
2. [task-wave7.md](task-wave7.md) — текущее задание, Wave 7, последняя: покупка и движение к deploy. Контракт покупки — [task-wave3.md](task-wave3.md), срок до конца января 2027. Номер ученика совпадает с [TASK.md](TASK.md). Файл для агента — в `docs/agents/`
3. [TASK.md](TASK.md) — короткий список зон волны 7. Архив волны 6 — [task-wave6.md](task-wave6.md). Архив волны 5 — [task-wave5.md](task-wave5.md). Архив волны 4 — [task-wave4.md](task-wave4.md). Архив волны 2 — [task-wave2.md](task-wave2.md). Архив волны 1 — [task-advanced.md](task-advanced.md)
4. Макеты: [файл 1](https://www.figma.com/design/0eqS5GfJPjqqiUD2uLVCPK/Untitled?node-id=0-1), [файл 2](https://www.figma.com/design/qHZfcqQumXuEPF8t3y62dF/Untitled?node-id=0-1)

## Стек

| Слой | Технологии |
|------|------------|
| Frontend | React 19, Vite, Tailwind, i18next, react-router-dom, react-hook-form, Redux Toolkit, axios |
| Backend | Django 5, DRF, SimpleJWT, drf-spectacular (Swagger), Unfold, Pillow, **SQLite** (PostgreSQL — в конце проекта) |
| Infra | GitHub Actions (CI на SQLite). Docker + PostgreSQL — см. [docs/postgresql.md](docs/postgresql.md) |

## Быстрый старт

PostgreSQL **не нужен**. База — файл `backend/ventum.sqlite3` (создаётся после `migrate`).

```bash
# backend
cd backend
python -m venv venv
venv\Scripts\activate          # Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env         # опционально; без .env тоже SQLite по умолчанию
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver

# frontend (другое окно)
cd frontend
npm install
npm run dev
```

Swagger: `http://127.0.0.1:8000/api/schema/swagger-ui/`  
Health: `http://127.0.0.1:8000/api/health/`  
Сайт: `http://127.0.0.1:3000/`

Файл `ventum.sqlite3` в git не попадает. В конце проекта переход на PostgreSQL — [docs/postgresql.md](docs/postgresql.md).

## Что уже готово

- Django: админка Unfold, Swagger, `GET /api/health/`, пользователь с логином-email, каталог, заявки, слоты главной, сиды Textile и Baby, публичные списки, JWT, аналитика staff на `/api/admin/analytics/`
- React: `/`, `/textile`, `/baby`, 404, поиск в шапке, формы подвала. Языки интерфейса и товаров — `am` / `en` / `ru`
- Корзина, заказ, Idram и письмо магазину — волна 3. Кнопки Account и Cart в шапке пока выключены. Пакеты `cart` и `orders` пустые
- Макеты магазина: [кадр](https://www.figma.com/design/0eqS5GfJPjqqiUD2uLVCPK/Untitled?node-id=6-12495) и [второй файл](https://www.figma.com/design/qHZfcqQumXuEPF8t3y62dF/Untitled?node-id=0-1)

## Правила

- Маршруты: `/` Gateway, `/textile`, `/baby`
- Три файла на компонент: `Name.jsx`, `name.css`, `name.js`
- PR: своя ветка → `dev`. В `main` не пушить

## English

Ventum shop. **SQLite** by default. Wave 1, Wave 2, Wave 5, and Wave 6 are closed. Current work is the last wave, Wave 7: [task-wave7.md](task-wave7.md), purchase holes and motion ready to deploy. Wave 3 stays the purchase contract: [task-wave3.md](task-wave3.md). Short list: [TASK.md](TASK.md). Agent briefs: `docs/agents/`. Finish the purchase contract by the end of January 2027. PRs into `dev` only. Do not push `main`. Product text languages: `am` / `en` / `ru`.

## Հայերեն

Խանութ՝ **SQLite**-ով։ Wave 1-ը, Wave 2-ը, Wave 5-ը և Wave 6-ը փակ են։ Ընթացիկ աշխատանքը վերջին ալիքն է, Wave 7՝ [task-wave7.md](task-wave7.md), գնման անցքերը և շարժումը՝ deploy-ի համար։ Wave 3-ը մնում է գնման պայմանագիր՝ [task-wave3.md](task-wave3.md)։ Կարճ ցանկը՝ [TASK.md](TASK.md)։ Գործակալի ֆայլերը՝ `docs/agents/`։ Գնման պայմանագիրը ավարտել մինչև 2027-ի հունվարի վերջ։ PR-ը միայն `dev`։ `main` չpush անել։ Ապրանքի լեզուները՝ `am` / `en` / `ru`։
