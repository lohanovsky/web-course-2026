const db = require("./db");

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function categoryError(body) {
  if (typeof body.name !== "string" || !body.name.trim()) {
    return "Укажите название категории";
  }

  if (!["income", "expense"].includes(body.type)) {
    return "Неверный тип категории";
  }

  return "";
}

function transactionError(body) {
  if (typeof body.amount !== "number" || !Number.isFinite(body.amount) || body.amount <= 0) {
    return "Сумма должна быть числом больше нуля";
  }

  if (!Number.isInteger(body.category_id) || !db.prepare("SELECT id FROM categories WHERE id = ?").get(body.category_id)) {
    return "Категория не найдена";
  }

  if (!isDate(body.date)) {
    return "Укажите корректную дату";
  }

  if (body.comment != null && typeof body.comment !== "string") {
    return "Комментарий должен быть строкой";
  }

  return "";
}

module.exports = { isDate, categoryError, transactionError };
