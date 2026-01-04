const API_BASE = "http://localhost:8080";

export const register = async (username, password) => {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return res.json();
};

export const login = async (username, password) => {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return res.json(); // should return { token: "..." }
};

export const getTransactions = async (token) => {
  const res = await fetch(`${API_BASE}/api/transactions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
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
  return res.json();
};