-- Черновая схема основной сущности, этап 1.
-- Внешние ключи добавляются на этапе 2 (project/schema.sql).
CREATE TABLE games (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    genre_id INTEGER NOT NULL,
    title VARCHAR(200) NOT NULL,
    release_year INTEGER NOT NULL CHECK (release_year BETWEEN 1970 AND 2100),
    hours_played INTEGER NOT NULL DEFAULT 0 CHECK (hours_played >= 0),
    completed BOOLEAN NOT NULL DEFAULT false,
    UNIQUE (user_id, title)
);
