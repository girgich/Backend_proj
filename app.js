require("dotenv").config();

const express = require("express");
const pool = require("./db");
const { auth, adminOnly } = require("./middleware/auth");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.use(express.json());

// Открытые маршруты.
app.use("/api/auth", require("./routes/auth"));
app.use("/api/genres", require("./routes/genres"));

// Маршруты с авторизацией.
app.use("/api/games", auth, require("./routes/games"));
app.use("/api/users", auth, adminOnly, require("./routes/users"));

app.use((req, res) => res.status(404).json({ error: "Маршрут не найден" }));
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === "replace_with_your_own_long_secret") {
    console.error("Укажите собственный JWT_SECRET в .env");
    process.exit(1);
}

//проверяем соединение с базой.
pool.query("SELECT 1")
    .then(() => app.listen(PORT, () => {
        console.log("GameLog запущен на порту " + PORT);
    }))
    .catch(err => {
        console.error("Ошибка подключения к PostgreSQL:", err.message);
        process.exit(1);
    });
