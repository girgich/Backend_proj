const { z } = require("zod");

const gameSchema = z.object({
    title: z.string("Название должно быть строкой").trim()
        .min(1, "Укажите название").max(200, "Название слишком длинное"),
    genreId: z.number("Жанр должен быть числом").int("Жанр должен быть целым числом")
        .min(1, "Некорректный id жанра").max(2147483647, "Некорректный id жанра"),
    releaseYear: z.number("Год должен быть числом").int("Год должен быть целым числом")
        .min(1970, "Год не раньше 1970").max(2100, "Год не позднее 2100"),
    hoursPlayed: z.number("Часы должны быть числом").int("Часы должны быть целым числом")
        .min(0, "Часы не могут быть отрицательными").max(2147483647, "Слишком большое значение").default(0),
    completed: z.boolean("Признак прохождения должен быть true или false").default(false)
});

const idSchema = z.object({
    id: z.coerce.number("Некорректный id").int("Некорректный id")
        .min(1, "Некорректный id").max(2147483647, "Некорректный id")
});

const listSchema = z.object({
    page: z.coerce.number("Номер страницы должен быть числом").int("Номер страницы должен быть целым")
        .min(1, "Страница не меньше 1").max(1000000, "Страница слишком большая").default(1),
    limit: z.coerce.number("Лимит должен быть числом").int("Лимит должен быть целым")
        .min(1, "Лимит не меньше 1").max(50, "Лимит не больше 50").default(10),
    genreId: z.coerce.number("Некорректный жанр").int("Некорректный жанр")
        .min(1, "Некорректный жанр").max(2147483647, "Некорректный жанр").optional()
});

module.exports = { gameSchema, idSchema, listSchema };
