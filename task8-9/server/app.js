const path = require("path");
const express = require("express");
const cors = require("cors");
const categories = require("./routes/categories");
const transactions = require("./routes/transactions");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/categories", categories);
app.use("/transactions", transactions);
app.use("/api/categories", categories);
app.use("/api/transactions", transactions);
app.use(express.static(path.join(__dirname, "../client")));
app.use("/task7", express.static(path.join(__dirname, "../../task7")));

app.use(function (error, req, res, next) {
  res.status(400).json({ error: "Некорректный запрос" });
});

module.exports = app;
