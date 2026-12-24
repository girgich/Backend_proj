-- Этап 2. Запрос JOIN: игра и её жанр.
SELECT g.title, gen.name AS genre, g.hours_played
FROM games g
INNER JOIN genres gen ON g.genre_id = gen.id
INNER JOIN users u ON g.user_id = u.id
WHERE u.email = 'demo@example.com'
ORDER BY g.id;

-- Фактический результат выполнения (PostgreSQL 17.12):
-- title | genre | hours_played
-- The Witcher 3 | RPG | 40
-- Stardew Valley | RPG | 25
-- Civilization VI | Стратегия | 30
