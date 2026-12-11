# АвтоПрокат

Учебное приложение для работы с автопарком. Пять маршрутов в четырёх разделах: автопарк (`/`), активные аренды (`/rentals`), вход (`/auth/login`), регистрация (`/auth/register`) и ошибка 404.

Структура фронтенда (`Angular/`) и бэкенда (`backend/` на NestJS + `json-server`) организована по примеру `NNTUISTWEB-main`. Подход к формам, модулям и запросам сопоставлен с лабораторными №5, №6, №6_1, №6_2 и №6_3; подробности приведены в [LABS.md](LABS.md).

## Первый запуск

1. Распакуйте проект в рабочую папку, например `C:\kproject\car-rental-crm-2`.
2. В корне должны быть видны `Angular`, `backend` и `package.json`.
3. В терминале из корня проекта выполните команды по очереди:

```powershell
npm install
npm --prefix Angular install
npm --prefix backend install
npm run dev
```

Команда `npm run dev` одновременно запускает три процесса:
- Angular dev-server: [http://localhost:4200/](http://localhost:4200/)
- NestJS API: [http://localhost:3000/](http://localhost:3000/)
- `json-server` (хранилище данных `backend/data/db.json`): [http://localhost:3001/](http://localhost:3001/)

При следующих запусках достаточно `npm run dev`. Для остановки нажмите `Ctrl+C`. Перед запуском убедитесь, что порты `3000`, `3001` и `4200` свободны.

## Тестовые аккаунты и роли

```text
Администратор: admin@example.com / admin123
Менеджер:      manager@example.com / manager123
```

Новые пользователи при регистрации получают роль **клиента** (`client`):
- **Администратор (`admin`)**: добавление, редактирование и удаление автомобилей, оформление и возврат аренды, просмотр всех активных аренд.
- **Менеджер (`manager`)**: добавление и редактирование автомобилей, оформление и возврат аренды, просмотр всех активных аренд.
- **Клиент (`client`)**: выбор свободного автомобиля (марка, модель, госномер) и оформление аренды с указанием водительского удостоверения, стажа вождения, телефона и даты возврата; просмотр только своих аренд без доступа к возврату и управлению автопарком.

Пароли на сервере хранятся в виде `scrypt`-хэшей с солью (`salt:hash`). Сессия поддерживается через JWT в `HttpOnly`-cookie `access_token` (проверяется на сервере через `GET /users/me`); выход очищает cookie через `POST /users/logout`.

## Страницы

| Страница | Адрес |
| --- | --- |
| Автопарк, личный кабинет | `/` |
| Активные аренды | `/rentals` |
| Вход | `/auth/login` |
| Регистрация | `/auth/register` |
| Ошибка 404 | `/404` и любой неизвестный адрес |

На главной странице можно искать и фильтровать автомобили, добавлять, изменять и удалять их, оформлять текущую аренду и отмечать возврат. На странице «Аренды» показаны только выданные автомобили с быстрым возвратом.

## Архитектура

```text
car-rental-crm-2/
├── Angular/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── login/
│   │   │   │   │   ├── register/
│   │   │   │   │   ├── auth.ts / auth.html / auth.module.ts / auth-routing.module.ts
│   │   │   │   ├── dashboard/
│   │   │   │   │   ├── rentals/
│   │   │   │   │   ├── dashboard.ts / dashboard.html
│   │   │   │   │   ├── system.ts / system.html / system.module.ts / system-routing.module.ts
│   │   │   │   └── error/
│   │   │   ├── components/
│   │   │   │   ├── header/
│   │   │   │   ├── fleet-summary/
│   │   │   │   ├── car-list/
│   │   │   │   ├── car-form/
│   │   │   │   └── rental-form/
│   │   │   ├── shared/
│   │   │   │   ├── components/ (button, main-input, select)
│   │   │   │   ├── directives/ (dropdown.directive.ts)
│   │   │   │   ├── guards/ (auth.guard.ts)
│   │   │   │   ├── interceptors/ (auth.interceptor.ts)
│   │   │   │   ├── interfaces/ (car.ts, user.ts)
│   │   │   │   ├── pipes/ (car-status.pipe.ts)
│   │   │   │   ├── services/ (auth.service.ts, cars.service.ts, users.service.ts)
│   │   │   │   ├── constants.ts
│   │   │   │   └── shared.module.ts
│   │   │   ├── app.ts / app.html / app.module.ts / app-routing.module.ts
│   │   └── environments/ (environment.ts, environment.development.ts)
├── backend/
│   ├── data/
│   │   └── db.json
│   └── src/
│       ├── shared/
│       │   ├── auth/ (auth.constants.ts, auth.guard.ts, current-user.decorator.ts, password.util.ts)
│       │   └── database/ (database.module.ts, database.service.ts, models.ts)
│       ├── users/
│       │   ├── dto/ (create-user.dto.ts, login.dto.ts)
│       │   ├── users.controller.ts / users.service.ts / users.module.ts
│       ├── cars/
│       │   ├── dto/ (create-car.dto.ts, update-car.dto.ts)
│       │   ├── cars.controller.ts / cars.service.ts / cars.module.ts
│       ├── app.module.ts
│       └── main.ts
└── package.json
```

`backend` реализован на NestJS 12:
- `DatabaseService` инкапсулирует обращения к `json-server` (`http://localhost:3001`) с проверкой ответов и обработкой недоступности БД (`503`).
- `UsersModule` отвечает за регистрацию, проверку занятости email, вход, выдачу/очистку `HttpOnly` JWT cookie и получение текущего пользователя (`/users/me`).
- `CarsModule` защищён `AuthGuard` и реализует CRUD-операции (`/cars`) с DTO-валидацией (`ValidationPipe` + `class-validator`), проверкой уникальности госномера и запретом удаления арендованного автомобиля.

## Сборка

Из корня проекта:

```powershell
npm run build
```

Для раздельного запуска используйте `npm start`, `npm run json` и `npm run server` в отдельных терминалах из корня проекта.

## Публикация в интернет (Render / Amvera)

Проект подготовлен к публикации в виде единого Docker-контейнера (`Dockerfile`, `start-prod.cjs`, `render.yaml`), где NestJS раздаёт собранный Angular-интерфейс и проксирует данные в локальный `json-server`:

1. Загрузите папку `car-rental-crm-2` в репозиторий на GitHub (без `node_modules` и `dist`).
2. **Render (`render.com`):** создайте `New → Blueprint` (или `Web Service` с типом `Docker`), выберите репозиторий и дождитесь сборки — сайт откроется по адресу `https://...onrender.com`. На бесплатном тарифе Render изменения в `db.json` сбрасываются при перезапуске/засыпании сервиса.
3. **Amvera (`amvera.ru`):** выберите окружение `Docker` и задайте переменные `NODE_ENV=production`, `JWT_SECRET=<случайная-строка>`, `DATA_DIR=/data` (тогда `db.json` сохраняется в постоянном хранилище `/data`).
