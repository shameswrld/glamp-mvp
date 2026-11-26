# Укрытие — MVP бронирования глэмпингов

Next.js 14 + TypeScript + Tailwind + PostgreSQL (Drizzle ORM) + ЮKassa (mock-режим).

## Быстрый запуск (Windows)

1. PostgreSQL (проще всего через Docker):

    docker run --name ukrytie-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ukrytie -p 5432:5432 -d postgres:16

2. Установка и запуск:

    npm install
    Copy-Item .env.example .env
    npm run db:migrate
    npm run seed
    npm run dev

3. Откройте http://localhost:3000

## Демо-аккаунты

- Владелец: owner@ukrytie.ru / password123
- Гость: guest@ukrytie.ru / password123

## Тесты

    npm run test

## Ключевые решения

1. Защита от двойного бронирования на уровне БД: EXCLUDE USING gist с daterange(date_from, date_to, '[)').
2. Детерминированный расчёт цены: чистая функция calculateTotalPrice используется и на сервере, и на клиенте, и в тестах.
3. Права проверяются в API через requireAuth(roles), а не в UI.
4. Mock-режим платежей: при YOO_KASSA_SHOP_ID=test_shop оплата эмулируется.
