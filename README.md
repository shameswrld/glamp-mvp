# Мох (Mokh)

**Мох** — это MVP платформы для поиска и бронирования глэмпингов (купола, шатры, домики на природе). Проект включает в себя витрину для гостей, личный кабинет с бронями и полноценную панель владельца для управления объектами, номерами и услугами.

**Mokh** is a full-stack MVP for booking glamping sites. It features a guest storefront, a personal booking dashboard, and an owner panel for managing properties, units, and services.

<p align="center">
  <img src="https://raw.githubusercontent.com/shameswrld/glamp-mvp/main/1.png" width="100%" alt="Главная страница" />
</p>

*На скриншотах демонстрационные данные.*

## Технологии

- **Next.js 14** (App Router, Server Actions)
- **TypeScript** + **Tailwind CSS** (с поддержкой светлой и тёмной тем)
- **PostgreSQL** + **Drizzle ORM**
- **Zod** — валидация данных на клиенте и сервере
- **ЮKassa** — интеграция платежей (в mock-режиме для тестирования)
- **Vitest** — юнит-тесты для бизнес-логики (расчет цен, пересечение дат)

## Ключевые фичи

- **Динамический расчет цены** — учитывает сезоны, выходные дни, скидки за долгое проживание и выбранные доп. услуги.
- **Защита от двойного бронирования** — на уровне базы данных (PostgreSQL `EXCLUDE USING gist`).
- **Управление номерами и услугами** — владелец может добавлять и редактировать юниты (шатры, домики) и услуги (баня, завтрак) прямо из интерфейса.
- **Панель владельца** — просмотр ближайших броней с контактами гостей.
- **Mock-оплата** — при `YOO_KASSA_SHOP_ID=test_shop` бронь сразу подтверждается без реальных списаний.

## Скриншоты

<p align="center">
  <b>Панель владельца</b><br/>
  <img src="https://raw.githubusercontent.com/shameswrld/glamp-mvp/main/2.png" width="100%" alt="Панель владельца" />
</p>

<br/>

<p align="center">
  <b>Бронирование</b><br/>
  <img src="https://raw.githubusercontent.com/shameswrld/glamp-mvp/main/3.png" width="100%" alt="Бронирование" />
</p>

---

## Запуск

Проект требует Node.js и PostgreSQL (проще всего поднять базу через Docker).

### 1. База данных

```bash
docker run --name mokh-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ukrytie -p 5432:5432 -d postgres:16
```

### 2. Установка и настройка 
cp .env.example .env
## Укажите ваш DATABASE_URL в .env
npm install

### 3. Миграции и демо-данные
## Если скрипт миграции не настроен, примените SQL вручную:
## Get-Content -Raw .\drizzle\0000_init.sql | docker exec -i mokh-pg psql -U postgres -d ukrytie
npm run seed

### 4. Запуск
npm run dev

Откройте http://localhost:3000.

### Демо-аккаунты

## Владелец: owner@ukrytie.ru / password123
## Гость: guest@ukrytie.ru / password123

### Структура
app/            страницы и API-маршруты (App Router)
components/     UI: ui/* — примитивы, shared/* — общие, owner/* — кабинет владельца, guest/* — витрина
lib/            логика: db (Drizzle), auth (сессии), shared (расчет цены, валидация)
drizzle/        SQL-миграции
scripts/        скрипты миграции и наполнения БД (seed)
tests/          vitest-тесты (расчет цен, пересечение броней)

### Лицензия
## MIT, см. файл LICENSE.
