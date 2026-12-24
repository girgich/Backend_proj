-- Только демонстрационные данные для локальной учебной базы.
INSERT INTO genres (name) VALUES ('RPG'), ('Стратегия'), ('Приключения')
ON CONFLICT (name) DO NOTHING;

INSERT INTO users (email, password_hash, role) VALUES
('demo@example.com', '$2b$10$LB9zpdq0JWZAL2Sb/Q2WLO/VK/A6WzmyRS80NggI5X65G4.jrXMW.', 'user'),
('admin@example.com', '$2b$10$fixYdbZuPFWtUQ1AHWXL7ussxHEVgVFtb1PBbzKcduHpFORE8VNC2', 'admin')
ON CONFLICT (email) DO NOTHING;

INSERT INTO games (user_id, genre_id, title, release_year, hours_played, completed) VALUES
((SELECT id FROM users WHERE email = 'demo@example.com'), (SELECT id FROM genres WHERE name = 'RPG'), 'The Witcher 3', 2015, 40, false),
((SELECT id FROM users WHERE email = 'demo@example.com'), (SELECT id FROM genres WHERE name = 'RPG'), 'Stardew Valley', 2016, 25, false),
((SELECT id FROM users WHERE email = 'demo@example.com'), (SELECT id FROM genres WHERE name = 'Стратегия'), 'Civilization VI', 2016, 30, true)
ON CONFLICT (user_id, title) DO NOTHING;
