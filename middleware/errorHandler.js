function errorHandler(err, req, res, next) {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Некорректный JSON" });
    }
    // Нарушение UNIQUE в PostgreSQL.
    if (err.code === "23505") {
        return res.status(409).json({ error: "Такая запись уже существует" });
    }
    // Нарушение FOREIGN KEY в PostgreSQL.
    if (err.code === "23503") {
        return res.status(400).json({ error: "Связанная запись не найдена" });
    }
    console.error(err);
    res.status(500).json({ error: "Внутренняя ошибка сервера" });
}

module.exports = errorHandler;
