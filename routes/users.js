const express = require("express");
const pool = require("../db");

const router = express.Router();

// Этот маршрут доступен только администратору (см. app.js).
router.get("/", async (req, res, next) => {
    try {
        const result = await pool.query("SELECT id, email, role FROM users ORDER BY id");
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
