const jwt = require("jsonwebtoken");

// Проверяет токен и сохраняет id и роль пользователя.
function auth(req, res, next) {
    const header = req.headers.authorization || "";

    if (!header.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Требуется токен" });
    }

    try {
        const token = header.slice(7);
        req.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
        next();
    } catch (err) {
        res.status(401).json({ error: "Недействительный или просроченный токен" });
    }
}

// Подключается после auth.
function adminOnly(req, res, next) {
    if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Требуется роль admin" });
    }
    next();
}

module.exports = { auth, adminOnly };
