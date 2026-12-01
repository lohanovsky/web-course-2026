const express = require("express");
const db = require("../db");
const { categoryError } = require("../validation");

const router = express.Router();

router.get("/", function (req, res) {
  try {
    res.json(db.prepare("SELECT * FROM categories ORDER BY id").all());
  } catch (error) {
    res.status(500).json({ error: "Не удалось получить категории" });
  }
});

router.post("/", function (req, res) {
  try {
    const body = req.body || {};
    const error = categoryError(body);

    if (error) {
      return res.status(400).json({ error: error });
    }

    const result = db.prepare("INSERT INTO categories (name, type) VALUES (?, ?)").run(body.name.trim(), body.type);
    const category = db.prepare("SELECT * FROM categories WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ error: "Не удалось создать категорию" });
  }
});

module.exports = router;
