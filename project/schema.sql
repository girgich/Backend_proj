-- Этап 2. Схема базы данных GameLog.
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(10) NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin'))
);

CREATE TABLE IF NOT EXISTS genres (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS games (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT,
    title VARCHAR(200) NOT NULL,
    release_year INTEGER NOT NULL CHECK (release_year BETWEEN 1970 AND 2100),
    hours_played INTEGER NOT NULL DEFAULT 0 CHECK (hours_played >= 0),
    completed BOOLEAN NOT NULL DEFAULT false,
    UNIQUE (user_id, title)
);
