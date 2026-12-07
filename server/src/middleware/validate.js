// File: server/src/middleware/validate.js
// A reusable gatekeeper: checks req.body against a Zod schema before the controller runs.

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      // 422 = "I understood your request, but the data is not valid"
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }));

      return res.status(422).json({
        success: false,
        message: "Validation failed",
        errors
      });
    }

    // Replace the body with the cleaned data (trimmed, lowercased, extras removed)
    req.body = result.data;
    next();
  };
}