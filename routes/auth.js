const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const validate = require("../middleware/validate");
const credentialsSchema = require("../schemas/auth");

const router = express.Router();

// Регистрация. Роль нового пользователя всегда user.
router.post("/register", validate(credentialsSchema), async (req, res, next) => {
    try {
        const { email, password } = req.validated.body;
        const passwordHash = await bcrypt.hash(password, 10);

        const result = await pool.query(
            "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, role",
            [email, passwordHash]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        next(err);
    }
});

// Вход. Пароль сравнивается с хэшем, после чего выдаётся JWT.
router.post("/login", validate(credentialsSchema), async (req, res, next) => {
    try {
        const { email, password } = req.validated.body;
        const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        const user = result.rows[0];

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ error: "Неверный email или пароль" });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
        res.json({ token });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
