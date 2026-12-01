const express = require("express");
const db = require("../db");
const { isDate, transactionError } = require("../validation");

const router = express.Router();

router.get("/", function (req, res) {
  try {
    const { category_id, type, from, to } = req.query;
    const conditions = [];
    const values = [];

    if (category_id !== undefined) {
      if (!/^\d+$/.test(category_id)) {
        return res.status(400).json({ error: "Неверная категория" });
      }
      conditions.push("t.category_id = ?");
      values.push(Number(category_id));
    }

    if (type !== undefined) {
      if (!["income", "expense"].includes(type)) {
        return res.status(400).json({ error: "Неверный тип операции" });
      }
      conditions.push("c.type = ?");
      values.push(type);
    }

    if (from !== undefined) {
      if (!isDate(from)) {
        return res.status(400).json({ error: "Неверная начальная дата" });
      }
      conditions.push("t.date >= ?");
      values.push(from);
    }

    if (to !== undefined) {
      if (!isDate(to)) {
        return res.status(400).json({ error: "Неверная конечная дата" });
      }
      conditions.push("t.date <= ?");
      values.push(to);
    }

    const where = conditions.length ? " WHERE " + conditions.join(" AND ") : "";
    const sql = "SELECT t.*, c.name AS category_name, c.type FROM transactions t JOIN categories c ON c.id = t.category_id" + where + " ORDER BY t.date DESC, t.id DESC";
    res.json(db.prepare(sql).all(...values));
  } catch (error) {
    res.status(500).json({ error: "Не удалось получить операции" });
  }
});

router.post("/", function (req, res) {
  try {
    const body = req.body || {};
    const error = transactionError(body);

    if (error) {
      return res.status(400).json({ error: error });
    }

    const result = db.prepare("INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)").run(body.amount, body.category_id, body.date, body.comment || "");
    res.status(201).json(db.prepare("SELECT * FROM transactions WHERE id = ?").get(result.lastInsertRowid));
  } catch (error) {
    res.status(500).json({ error: "Не удалось создать операцию" });
  }
});

router.put("/:id", function (req, res) {
  try {
    if (!db.prepare("SELECT id FROM transactions WHERE id = ?").get(req.params.id)) {
      return res.status(404).json({ error: "Операция не найдена" });
    }

    const body = req.body || {};
    const error = transactionError(body);

    if (error) {
      return res.status(400).json({ error: error });
    }

    const result = db.prepare("UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?").run(body.amount, body.category_id, body.date, body.comment || "", req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: "Операция не найдена" });
    }

    res.json(db.prepare("SELECT * FROM transactions WHERE id = ?").get(req.params.id));
  } catch (error) {
    res.status(500).json({ error: "Не удалось обновить операцию" });
  }
});

router.delete("/:id", function (req, res) {
  try {
    const result = db.prepare("DELETE FROM transactions WHERE id = ?").run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: "Операция не найдена" });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Не удалось удалить операцию" });
  }
});

module.exports = router;
