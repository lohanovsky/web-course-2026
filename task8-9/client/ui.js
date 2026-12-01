export function showMessage(text) {
  document.getElementById("message").textContent = text;
}

export function renderCategories(categories) {
  const type = document.getElementById("transaction-type").value;
  const categorySelect = document.getElementById("category");
  const filterSelect = document.getElementById("filter-category");
  const selected = categorySelect.value;
  const selectedFilter = filterSelect.value;

  categorySelect.innerHTML = "";
  filterSelect.innerHTML = '<option value="">Все</option>';

  categories.forEach(function (category) {
    const option = new Option(category.name, category.id);
    const filterOption = new Option(category.name + " (" + (category.type === "income" ? "доход" : "расход") + ")", category.id);

    if (category.type === type) {
      categorySelect.append(option);
    }

    filterSelect.append(filterOption);
  });

  categorySelect.value = selected;
  filterSelect.value = selectedFilter;
}

export function renderTransactions(transactions, onEdit, onDelete) {
  const list = document.getElementById("transactions");
  let income = 0;
  let expense = 0;

  transactions.forEach(function (item) {
    if (item.type === "income") {
      income += item.amount;
    } else {
      expense += item.amount;
    }
  });
  const format = function (amount) { return amount.toLocaleString("ru-RU") + " ₽"; };

  document.getElementById("income").textContent = format(income);
  document.getElementById("expense").textContent = format(expense);
  document.getElementById("balance").textContent = format(income - expense);
  document.getElementById("empty").hidden = transactions.length > 0;
  list.innerHTML = "";

  transactions.forEach(function (item) {
    const row = document.createElement("tr");
    const values = [item.date, item.category_name, (item.type === "income" ? "+" : "−") + format(item.amount), item.comment];

    values.forEach(function (value, index) {
      const cell = document.createElement("td");
      cell.textContent = value;
      if (index === 2) {
        cell.className = item.type;
      }
      row.append(cell);
    });

    const actions = document.createElement("td");
    const editButton = document.createElement("button");
    const deleteButton = document.createElement("button");
    editButton.textContent = "Изменить";
    deleteButton.textContent = "Удалить";
    editButton.addEventListener("click", function () { onEdit(item); });
    deleteButton.addEventListener("click", function () { onDelete(item.id); });
    actions.append(editButton, deleteButton);
    row.append(actions);
    list.append(row);
  });
}
