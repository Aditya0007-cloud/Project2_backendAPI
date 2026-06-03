const VALID_PRIORITIES = new Set(["low", "medium", "high"]);

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isValidDateString(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateTaskInput(input) {
  const errors = [];

  if (!isPlainObject(input)) {
    return {
      valid: false,
      errors: ["Request body must be a JSON object."]
    };
  }

  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const priority = typeof input.priority === "string" ? input.priority.trim().toLowerCase() : "medium";
  const dueDate = typeof input.dueDate === "string" ? input.dueDate.trim() : "";

  if (title.length < 3 || title.length > 80) {
    errors.push("title must be between 3 and 80 characters.");
  }

  if (description.length > 300) {
    errors.push("description must be 300 characters or fewer.");
  }

  if (!VALID_PRIORITIES.has(priority)) {
    errors.push("priority must be one of: low, medium, high.");
  }

  if (dueDate && !isValidDateString(dueDate)) {
    errors.push("dueDate must use YYYY-MM-DD format.");
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      title,
      description,
      priority,
      dueDate: dueDate || null
    }
  };
}

module.exports = {
  validateTaskInput
};
