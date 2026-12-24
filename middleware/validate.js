// Проверяет body, query или params по схеме Zod.
function validate(schema, source = "body") {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            return res.status(400).json({
                error: "Ошибка валидации",
                details: result.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            });
        }

        req.validated = req.validated || {};
        req.validated[source] = result.data;
        next();
    };
}

module.exports = validate;
