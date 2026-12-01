const apiUrl = "/api";

async function request(path, method = "GET", body) {
  const options = { method: method, headers: {} };

  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;

  try {
    response = await fetch(apiUrl + path, options);
  } catch (error) {
    throw new Error("Сервер недоступен. Проверьте подключение.");
  }

  let data;

  try {
    data = await response.json();
  } catch (error) {
    throw new Error("Ошибка сервера");
  }

  if (!response.ok) {
    throw new Error(data.error || "Ошибка сервера");
  }

  return data;
}

export function getCategories() {
  return request("/categories");
}

export function createCategory(category) {
  return request("/categories", "POST", category);
}

export function getTransactions(filters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(function ([key, value]) {
    if (value) {
      params.set(key, value);
    }
  });

  const query = params.toString();
  return request("/transactions" + (query ? "?" + query : ""));
}

export function createTransaction(transaction) {
  return request("/transactions", "POST", transaction);
}

export function updateTransaction(id, transaction) {
  return request("/transactions/" + id, "PUT", transaction);
}

export function deleteTransaction(id) {
  return request("/transactions/" + id, "DELETE");
}
