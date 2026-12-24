# GameLog — итоговый проект по бэкенду

Павленко Егор Сергеевич, БПИ-24-РП-2.

Учебный REST API для личной библиотеки игр. Оно не требует отдельного сайта: все действия выполняются запросами в Postman.

## Этапы проекта

| Этап | Файлы |
|---|---|
| 1. Выбор темы и проектирование | project.md, project_schema_draft.sql, answers.md |
| 2. Схема PostgreSQL | project/schema.sql, project/seed.sql, project/project_queries.sql |
| 3. REST API | app.js, db.js, routes/, middleware/, schemas/, .env, .env.example |
| Проверка | postman/ — коллекция и окружение, test-results.txt — фактические результаты |

В предыдущих практиках использовался первоначальный черновик GameLog из двух таблиц. Здесь схема обновлена по требованиям итогового проекта: добавлена таблица users и привязка игр к владельцу. Для сдачи проектных частей E3 используйте актуальные файлы этого архива.

## 1. Подготовка базы данных

Установите Node.js LTS и PostgreSQL. Если предыдущая учебная практика использует порт 3000, остановите её сервер.

Откройте папку GameLog_Backend в VS Code, затем Terminal → New Terminal. Выполните в PowerShell:

```powershell
npm install
psql -U postgres -d postgres -c "CREATE DATABASE gamelog;"
psql -U postgres -d gamelog -f project/schema.sql
psql -U postgres -d gamelog -f project/seed.sql
```

Вводите пароль пользователя postgres, который задали при установке PostgreSQL. Если база gamelog уже создана, команду CREATE DATABASE повторять не нужно. Если PowerShell не находит psql, можно использовать pgAdmin:

1. Подключиться к серверу PostgreSQL.
2. Создать базу gamelog через Databases → Create → Database.
3. Открыть Query Tool именно для gamelog.
4. Открыть и выполнить project/schema.sql, затем project/seed.sql.
5. Для демонстрации JOIN выполнить project/project_queries.sql.

Черновой project_schema_draft.sql нужен для сдачи этапа 1, но его не надо применять в рабочей базе: итоговая схема уже в project/schema.sql.

В базе находятся три таблицы: users, genres, games. Seed добавляет три жанра, учебные учётные записи и три примера игр. Он не содержит реальных пользователей и паролей; хэши предназначены только для демонстрации.

## 2. Настройка подключения и запуск

В файле .env измените DB_PASSWORD на пароль вашего PostgreSQL (DB_PORT обычно 5432). Если при установке было другое имя пользователя PostgreSQL, исправьте DB_USER. Для JWT_SECRET задайте собственную длинную случайную строку. Её можно получить командой:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Скопируйте результат после JWT_SECRET= в .env. Не публикуйте собственный .env с паролем и секретом. В архиве сохранены только значения-заглушки; файл .env уже включён в .gitignore.

Запустите сервер:

```powershell
npm start
```

Ожидаемое сообщение: GameLog запущен на порту 3000.

## 3. Проверка в Postman

1. Нажмите Import, выберите postman/GameLog.postman_collection.json и postman/GameLog_Local.postman_environment.json.
2. Выберите окружение GameLog Local.
3. Откройте коллекцию GameLog - Final Project. Выполняйте запросы по порядку или нажмите Run collection (запуск коллекции). В запросы уже добавлены проверки статусов и данных.
4. Переменные email, JWT, genreId и gameId сохраняются автоматически с помощью тестов коллекции. Для каждого нового запуска создаётся новый учебный пользователь.

Для ручной проверки сохранения данных выполните запросы 01–15, остановите сервер Ctrl+C, запустите снова npm start (не меняя .env) и выполните 16 — Проверка после изменения. Результат должен сохранить hours_played: 42. Затем выполните остальные запросы.

Учебные аккаунты из seed.sql (только для локальной демонстрации):

| Email | Пароль | Роль |
|---|---|---|
| demo@example.com | demo12345 | user |
| admin@example.com | admin12345 | admin |

Фактические пароли в PostgreSQL не хранятся — только bcrypt-хэши. Не используйте эти демонстрационные учётные записи и пароли в реальном публичном сервисе.

## 4. API

| Метод | URL | Доступ | Успех |
|---|---|---|---|
| POST | /api/auth/register | открытый | 201 |
| POST | /api/auth/login | открытый | 200 |
| GET | /api/genres | открытый | 200 |
| GET | /api/games?page=1&limit=5&genreId=1 | свои игры, JWT | 200 |
| GET | /api/games/:id | своя игра, JWT | 200 |
| POST | /api/games | JWT | 201 |
| PUT | /api/games/:id | своя игра, JWT | 200 |
| DELETE | /api/games/:id | своя игра, JWT | 204 |
| GET | /api/users | JWT, admin | 200 |

Регистрация и вход — JSON:

```json
{
  "email": "new@example.com",
  "password": "test12345"
}
```

Вход возвращает token. После этого запросы к играм требуют заголовок Authorization: Bearer <token>. В коллекции Postman он заполняется автоматически.

Пример тела POST /api/games и PUT /api/games/:id:

```json
{
  "title": "Hades",
  "genreId": 1,
  "releaseYear": 2020,
  "hoursPlayed": 15,
  "completed": false
}
```

В теле запроса названия полей пишутся как genreId, releaseYear, hoursPlayed, а в ответе PostgreSQL возвращает genre_id, release_year, hours_played. Список имеет формат { data, meta }, где meta содержит page, limit, total и pages. При отсутствии жанра в фильтре выводятся все собственные игры.

## 5. Как устроен код

- app.js — создаёт Express-сервер, подключает роутеры и обработчики.
- db.js — создаёт пул подключений PostgreSQL.
- routes/auth.js — регистрация, хэширование пароля, вход и получение JWT.
- routes/games.js — SQL-запросы CRUD, фильтрация и пагинация.
- routes/genres.js и routes/users.js — списки жанров и пользователей.
- middleware/auth.js — проверка токена и роли.
- middleware/validate.js, schemas/ — валидация Zod.
- middleware/errorHandler.js — обработка ошибок JSON, ограничений PostgreSQL и внутренних ошибок.

В SQL-запросах значения передаются через $1, $2 и другие параметры. Для доступа к играм в запросах учитывается user_id текущего пользователя, полученный из проверенного JWT, а не из тела запроса.

## 6. Результат проверки

Проверка проведена на реальном сервере PostgreSQL 17.12 и запущенном приложении Node.js, коллекция Postman выполнена через Newman (CLI). В test-results.txt записаны фактические статусы запросов и результат отдельной проверки после перезапуска. Newman использовался только для проверки — устанавливать его для обычного запуска проекта не нужно.
