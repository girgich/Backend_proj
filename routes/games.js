const express = require("express");
const pool = require("../db");
const validate = require("../middleware/validate");
const { gameSchema, idSchema, listSchema } = require("../schemas/game");

const router = express.Router();

// Список своих игр с фильтрацией по жанру и пагинацией.
router.get("/", validate(listSchema, "query"), async (req, res, next) => {
    try {
        const { page, limit, genreId } = req.validated.query;
        const offset = (page - 1) * limit;
        const userId = req.user.id;
        const genre = genreId || null;

        const count = await pool.query(
            "SELECT COUNT(*)::int AS total FROM games WHERE user_id = $1 AND ($2::int IS NULL OR genre_id = $2)",
            [userId, genre]
        );
        const total = count.rows[0].total;

        const result = await pool.query(
            "SELECT g.*, gen.name AS genre FROM games g JOIN genres gen ON g.genre_id = gen.id " +
            "WHERE g.user_id = $1 AND ($2::int IS NULL OR g.genre_id = $2) ORDER BY g.id LIMIT $3 OFFSET $4",
            [userId, genre, limit, offset]
        );

        res.json({
            data: result.rows,
            meta: { page, limit, total, pages: Math.ceil(total / limit) }
        });
    } catch (err) {
        next(err);
    }
});

// Получение одной своей игры.
router.get("/:id", validate(idSchema, "params"), async (req, res, next) => {
    try {
        const result = await pool.query(
            "SELECT g.*, gen.name AS genre FROM games g JOIN genres gen ON g.genre_id = gen.id WHERE g.id = $1 AND g.user_id = $2",
            [req.validated.params.id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Игра не найдена" });
        }
        res.json(result.rows[0]);
    } catch (err) {
        next(err);
    }
});

// Создание игры.
router.post("/", validate(gameSchema), async (req, res, next) => {
    try {
        const { title, genreId, releaseYear, hoursPlayed, completed } = req.validated.body;
        const result = await pool.query(
            "INSERT INTO games (user_id, genre_id, title, release_year, hours_played, completed) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
            [req.user.id, genreId, title, releaseYear, hoursPlayed, completed]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        next(err);
    }
});

// Полное изменение игры, принадлежащей текущему пользователю.
router.put("/:id", validate(idSchema, "params"), validate(gameSchema), async (req, res, next) => {
    try {
        const { title, genreId, releaseYear, hoursPlayed, completed } = req.validated.body;
        const result = await pool.query(
            "UPDATE games SET title = $1, genre_id = $2, release_year = $3, hours_played = $4, completed = $5 WHERE id = $6 AND user_id = $7 RETURNING *",
            [title, genreId, releaseYear, hoursPlayed, completed, req.validated.params.id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Игра не найдена" });
        }
        res.json(result.rows[0]);
    } catch (err) {
        next(err);
    }
});

// Удаление только своей игры.
router.delete("/:id", validate(idSchema, "params"), async (req, res, next) => {
    try {
        const result = await pool.query(
            "DELETE FROM games WHERE id = $1 AND user_id = $2 RETURNING id",
            [req.validated.params.id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Игра не найдена" });
        }
        res.status(204).end();
    } catch (err) {
        next(err);
    }
});

module.exports = router;
