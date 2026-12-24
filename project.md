# GameLog

**Автор:** Павленко Егор Сергеевич, БПИ-24-РП-2.

**Описание.** REST API для ведения личной библиотеки видеоигр. Пользователь добавляет игры, записывает количество проведённых в них часов, отмечает прохождение и фильтрует коллекцию по жанрам.

**Роли.** user — управление своей библиотекой; admin — те же возможности и просмотр списка пользователей.

**Сущности**

| Сущность | Поля и типы |
|---|---|
| users | id integer, email varchar(254), password_hash varchar(100), role varchar(10) |
| genres | id integer, name varchar(100) |
| games | id integer, user_id integer, genre_id integer, title varchar(200), release_year integer, hours_played integer, completed boolean |

**Связи.** users 1:N games — один пользователь имеет много игр; genres 1:N games — одному жанру соответствует много игр.

**Действия.** Регистрация, вход, просмотр жанров, просмотр своих игр с фильтрацией и пагинацией, получение одной игры, добавление, изменение, удаление игры; просмотр пользователей администратором.

**Адреса API**

| Метод | Адрес | Действие |
|---|---|---|
| POST | /api/auth/register | Регистрация |
| POST | /api/auth/login | Получение JWT |
| GET | /api/genres | Список жанров |
| GET | /api/games?page=1&limit=5&genreId=1 | Список своих игр |
| GET | /api/games/:id | Одна игра |
| POST | /api/games | Добавление |
| PUT | /api/games/:id | Изменение |
| DELETE | /api/games/:id | Удаление |
| GET | /api/users | Список пользователей (admin) |
