# Мох (Mokh)

**Мох** — это MVP платформы для поиска и бронирования глэмпингов (купола, шатры, домики на природе). Проект включает в себя витрину для гостей, личный кабинет с бронями и полноценную панель владельца для управления объектами, номерами и услугами.

**Mokh** is a full-stack MVP for booking glamping sites. It features a guest storefront, a personal booking dashboard, and an owner panel for managing properties, units, and services.

![Главная страница](https://raw.githubusercontent.com/shameswrld/glamp-mvp/main/1.png)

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

| Панель владельца | Бронирование |
| :---: | :---: |
| ![Панель владельца](https://raw.githubusercontent.com/shameswrld/glamp-mvp/main/2.png) | ![Бронирование](https://raw.githubusercontent.com/shameswrld/glamp-mvp/main/3.png) |

---

## Запуск

Проект требует Node.js и PostgreSQL (проще всего поднять базу через Docker).

### 1. База данных
```bash
docker run --name mokh-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ukrytie -p 5432:5432 -d postgres:16
