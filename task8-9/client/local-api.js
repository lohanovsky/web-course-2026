const storageKey = "zen-money-pages-v1";
const initialCategories = [
  { id: 1, name: "Еда", type: "expense" },
  { id: 2, name: "Зарплата", type: "income" },
  { id: 3, name: "Транспорт", type: "expense" }
];

function initialState() {
  return {
    categories: initialCategories.map(function (category) { return { ...category }; }),
    transactions: [],
    nextCategoryId: 4,
    nextTransactionId: 1
  };
}

function readState() {
  try {
    const state = JSON.parse(localStorage.getItem(storageKey));
    if (
      state &&
      Array.isArray(state.categories) &&
      Array.isArray(state.transactions) &&
      Number.isInteger(state.nextCategoryId) &&
      Number.isInteger(state.nextTransactionId)
    ) {
      return state;
    }
  } catch (error) {
    return initialState();
  }

  return initialState();
}

function saveState(state) {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateTransaction(state, transaction) {
  if (typeof transaction.amount !== "number" || !Number.isFinite(transaction.amount) || transaction.amount <= 0) {
    throw new Error("Сумма должна быть числом больше нуля");
  }

  if (!Number.isInteger(transaction.category_id) || !state.categories.some(function (category) {
    return category.id === transaction.category_id;
  })) {
    throw new Error("Категория не найдена");
  }

  if (!isDate(transaction.date)) {
    throw new Error("Укажите корректную дату");
  }

  if (transaction.comment != null && typeof transaction.comment !== "string") {
    throw new Error("Комментарий должен быть строкой");
  }
}

function withCategory(state, transaction) {
  const category = state.categories.find(function (item) {
    return item.id === transaction.category_id;
  });

  return { ...transaction, category_name: category.name, type: category.type };
}

export async function getCategories() {
  return readState().categories;
}

export async function createCategory(category) {
  const state = readState();
  const name = typeof category.name === "string" ? category.name.trim() : "";

  if (!name) {
    throw new Error("Укажите название категории");
  }

  if (!["income", "expense"].includes(category.type)) {
    throw new Error("Неверный тип категории");
  }

  const created = { id: state.nextCategoryId, name: name, type: category.type };
  state.nextCategoryId += 1;
  state.categories.push(created);
  saveState(state);
  return created;
}

export async function getTransactions(filters = {}) {
  const state = readState();
  const categoryId = filters.category_id ? Number(filters.category_id) : null;

  return state.transactions
    .filter(function (transaction) {
      const category = state.categories.find(function (item) {
        return item.id === transaction.category_id;
      });

      return (!categoryId || transaction.category_id === categoryId) &&
        (!filters.type || category.type === filters.type) &&
        (!filters.from || transaction.date >= filters.from) &&
        (!filters.to || transaction.date <= filters.to);
    })
    .sort(function (a, b) {
      return b.date.localeCompare(a.date) || b.id - a.id;
    })
    .map(function (transaction) {
      return withCategory(state, transaction);
    });
}

export async function createTransaction(transaction) {
  const state = readState();
  validateTransaction(state, transaction);

  const created = {
    id: state.nextTransactionId,
    amount: transaction.amount,
    category_id: transaction.category_id,
    date: transaction.date,
    comment: transaction.comment || ""
  };
  state.nextTransactionId += 1;
  state.transactions.push(created);
  saveState(state);
  return created;
}

export async function updateTransaction(id, transaction) {
  const state = readState();
  const index = state.transactions.findIndex(function (item) {
    return item.id === Number(id);
  });

  if (index === -1) {
    throw new Error("Операция не найдена");
  }

  validateTransaction(state, transaction);
  const updated = {
    id: Number(id),
    amount: transaction.amount,
    category_id: transaction.category_id,
    date: transaction.date,
    comment: transaction.comment || ""
  };
  state.transactions[index] = updated;
  saveState(state);
  return updated;
}

export async function deleteTransaction(id) {
  const state = readState();
  const index = state.transactions.findIndex(function (item) {
    return item.id === Number(id);
  });

  if (index === -1) {
    throw new Error("Операция не найдена");
  }

  state.transactions.splice(index, 1);
  saveState(state);
  return { success: true };
}
