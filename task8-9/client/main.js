import * as api from "./api.js";
import { showMessage, renderCategories, renderTransactions } from "./ui.js";

const transactionForm = document.getElementById("transaction-form");
const categoryForm = document.getElementById("category-form");
const filterForm = document.getElementById("filter-form");
const fields = {
  amount: document.getElementById("amount"),
  category_id: document.getElementById("category"),
  date: document.getElementById("date"),
  comment: document.getElementById("comment")
};
const filterFields = {
  category_id: document.getElementById("filter-category"),
  type: document.getElementById("filter-type"),
  from: document.getElementById("filter-from"),
  to: document.getElementById("filter-to")
};

let categories = [];
let transactions = [];
let editingId = null;
let filters = {};

function saveSettings() {
  localStorage.setItem("zen-settings", JSON.stringify({ filters: filters, dark: document.body.classList.contains("dark") }));
}

function loadSettings() {
  try {
    const settings = JSON.parse(localStorage.getItem("zen-settings")) || {};
    filters = settings.filters || {};
    document.body.classList.toggle("dark", Boolean(settings.dark));
    Object.keys(filterFields).forEach(function (key) {
      filterFields[key].value = filters[key] || "";
    });
  } catch (error) {
    filters = {};
  }
}

function draw() {
  renderTransactions(transactions, startEdit, removeTransaction);
}

async function loadCategories() {
  categories = await api.getCategories();
  renderCategories(categories);
}

async function loadTransactions() {
  transactions = await api.getTransactions(filters);
  draw();
}

function resetForm() {
  editingId = null;
  transactionForm.reset();
  fields.date.value = new Date().toISOString().slice(0, 10);
  renderCategories(categories);
  document.getElementById("form-title").textContent = "Новая операция";
  document.getElementById("save-button").textContent = "Добавить";
  document.getElementById("cancel-button").hidden = true;
}

function startEdit(item) {
  editingId = item.id;
  fields.amount.value = item.amount;
  document.getElementById("transaction-type").value = item.type;
  renderCategories(categories);
  fields.category_id.value = item.category_id;
  fields.date.value = item.date;
  fields.comment.value = item.comment;
  document.getElementById("form-title").textContent = "Изменить операцию";
  document.getElementById("save-button").textContent = "Сохранить";
  document.getElementById("cancel-button").hidden = false;
  transactionForm.scrollIntoView();
}

async function removeTransaction(id) {
  if (!confirm("Удалить операцию?")) {
    return;
  }

  try {
    await api.deleteTransaction(id);
    if (editingId === id) {
      resetForm();
    }
    await loadTransactions();
    showMessage("");
  } catch (error) {
    showMessage(error.message);
  }
}

transactionForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const transaction = {
    amount: Number(fields.amount.value),
    category_id: Number(fields.category_id.value),
    date: fields.date.value,
    comment: fields.comment.value.trim()
  };

  if (!(transaction.amount > 0) || !transaction.category_id || !transaction.date) {
    showMessage("Заполните сумму, категорию и дату");
    return;
  }

  try {
    if (editingId === null) {
      await api.createTransaction(transaction);
    } else {
      await api.updateTransaction(editingId, transaction);
    }
    resetForm();
    await loadTransactions();
    showMessage("");
  } catch (error) {
    showMessage(error.message);
  }
});

categoryForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const name = document.getElementById("category-name").value.trim();

  if (!name) {
    showMessage("Укажите название категории");
    return;
  }

  try {
    await api.createCategory({ name: name, type: document.getElementById("category-type").value });
    categoryForm.reset();
    await loadCategories();
    showMessage("");
  } catch (error) {
    showMessage(error.message);
  }
});

filterForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const nextFilters = {};
  Object.keys(filterFields).forEach(function (key) {
    nextFilters[key] = filterFields[key].value;
  });

  if (nextFilters.from && nextFilters.to && nextFilters.from > nextFilters.to) {
    showMessage("Начальная дата не может быть позже конечной");
    return;
  }

  filters = nextFilters;
  saveSettings();

  try {
    await loadTransactions();
    showMessage("");
  } catch (error) {
    showMessage(error.message);
  }
});

document.getElementById("reset-filters").addEventListener("click", function () {
  filterForm.reset();
  filters = {};
  saveSettings();
  showMessage("");
  loadTransactions().catch(function (error) { showMessage(error.message); });
});

document.getElementById("transaction-type").addEventListener("change", function () {
  renderCategories(categories);
});

document.getElementById("cancel-button").addEventListener("click", resetForm);

document.getElementById("theme-button").addEventListener("click", function () {
  document.body.classList.toggle("dark");
  saveSettings();
});

async function init() {
  resetForm();
  document.getElementById("storage-note").hidden = !api.isLocalDemo;

  try {
    await loadCategories();
    loadSettings();
    await loadTransactions();
  } catch (error) {
    showMessage(error.message);
  }
}

init();
