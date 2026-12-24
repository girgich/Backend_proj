const { z } = require("zod");

const credentialsSchema = z.object({
    email: z.string("Email должен быть строкой").trim().toLowerCase()
        .email("Некорректный email").max(254, "Email слишком длинный"),
    password: z.string("Пароль должен быть строкой")
        .min(8, "Пароль должен содержать минимум 8 символов")
        .refine(password => Buffer.byteLength(password, "utf8") <= 72, "Пароль слишком длинный")
});

module.exports = credentialsSchema;
