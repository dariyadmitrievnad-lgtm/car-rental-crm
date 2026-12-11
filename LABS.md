# Связь проекта с примером архитектуры и лабораторными

Основание для сопоставления: проект преподавателя `NNTUISTWEB-main` и учебно-методическое пособие «WEB технологии», НГТУ, 2019, страницы 31–57. Архитектура бэкенда (`backend/` на NestJS 12 + `json-server`) и структура каталогов фронтенда приведены в соответствие с `NNTUISTWEB-main`, при этом ошибки из примера преподавателя в курсовой проект не переносились.

## Что соответствует примеру `NNTUISTWEB-main`

- Корневое разделение на `Angular/`, `backend/` и единый корневой `package.json` со скриптом `dev` через `concurrently` (порты `4200`, `3000`, `3001`).
- В `Angular/src`: `environments/` (`environment.ts`, `environment.development.ts`), `app/page/` (`auth/login`, `auth/register`, `dashboard`, `error`), `app/components/`, `app/shared/` (`components`, `interfaces`, `services`, `guards`, `interceptors`, `directives`, `pipes`).
- В `backend/`: NestJS 12 + Express + `@nestjs/jwt`, `src/shared/database/` (`DatabaseService` + `models.ts`) как прослойка над `json-server` с базой `backend/data/db.json`, модули по доменам (`users/`, `cars/`) с DTO, `ValidationPipe` и `AuthGuard` поверх JWT в `HttpOnly`-cookie.
- Авторизация на клиенте проверяется через серверный `GET /users/me` и `withCredentials: true` (через `authInterceptor`), без хранения сессии в `localStorage`.

## Осознанные отличия от `NNTUISTWEB-main`

- **NgModules вместо standalone-компонентов:** в курсовом проекте сохранены `AppModule`, `AuthModule`, `SystemModule`, `SharedModule` и `*-routing.module.ts`, так как они требуются по лабораторным работам №6–6_3 из методического пособия.
- **Доменные сущности:** вместо домашней бухгалтерии (расходы/категории внутри `user.data`) реализован автопарк и аренды (`cars` как отдельный REST-ресурс `/cars`).
- **Набор общих UI-компонентов:** используются `button`, `main-input` и `select`; `main-textarea` и `radio-group` не добавлялись, так как для них нет полей в формах проекта.

## Какие запросы можно показать при защите

Во вкладке Network браузера:

| Действие | Метод | Адрес |
| --- | --- | --- |
| Проверить сессию | GET | `/users/me` |
| Войти в аккаунт | POST | `/users/login` |
| Выйти из аккаунта | POST | `/users/logout` |
| Проверить email при регистрации | GET | `/users/check-email?email=...` |
| Создать аккаунт | POST | `/users` |
| Загрузить автопарк | GET | `/cars` |
| Добавить автомобиль (`admin`, `manager`) | POST | `/cars` |
| Изменить автомобиль (`admin`, `manager`) | PUT | `/cars/:id` |
| Оформить аренду (водительские данные) | POST | `/cars/:id/rent` |
| Вернуть автомобиль (`admin`, `manager`) | POST | `/cars/:id/return` |
| Удалить свободный автомобиль (`admin`) | DELETE | `/cars/:id` |
