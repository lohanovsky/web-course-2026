import * as localApi from "./local-api.js";

const apiUrl = "/api";
export const isLocalDemo = location.hostname === "github.io" || location.hostname.endsWith(".github.io");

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
  return isLocalDemo ? localApi.getCategories() : request("/categories");
}

export function createCategory(category) {
  return isLocalDemo ? localApi.createCategory(category) : request("/categories", "POST", category);
}

export function getTransactions(filters) {
  if (isLocalDemo) {
    return localApi.getTransactions(filters);
  }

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
  return isLocalDemo ? localApi.createTransaction(transaction) : request("/transactions", "POST", transaction);
}

export function updateTransaction(id, transaction) {
  return isLocalDemo ? localApi.updateTransaction(id, transaction) : request("/transactions/" + id, "PUT", transaction);
}

export function deleteTransaction(id) {
  return isLocalDemo ? localApi.deleteTransaction(id) : request("/transactions/" + id, "DELETE");
}
