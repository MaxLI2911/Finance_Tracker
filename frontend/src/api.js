const API_BASE = "http://localhost:8080";

const handleResponse = async (res) => {
  if (!res.ok) {
    // Пытаемся получить сообщение об ошибке от сервера
    const errorData = await res.json().catch(() => ({}));
    const message = errorData.message || `Error ${res.status}: ${res.statusText}`;
    throw new Error(message);
  }
  return res.json();
};

export const register = async (username, password) => {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return handleResponse(res);
};

export const login = async (username, password) => {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return handleResponse(res);
};

export const getTransactions = async (token) => {
  const res = await fetch(`${API_BASE}/api/transactions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
};

export const createTransaction = async (token, transaction) => {
  const res = await fetch(`${API_BASE}/api/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify(transaction),
  });
  return handleResponse(res);
};

export const deleteTransaction = async (token, id) => {
  const res = await fetch(`${API_BASE}/api/transactions/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `Error ${res.status}`);
  }
};