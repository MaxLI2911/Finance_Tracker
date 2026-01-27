const API_BASE = "http://localhost:8080";

let logoutCallback = null;

export const setLogoutCallback = (callback) => {
  logoutCallback = callback;
};

const handleResponse = async (res) => {
  const contentType = res.headers.get("content-type");
  if (res.status === 401 || res.status === 403) {
    // Token is invalid/expired
    if (logoutCallback) {
      logoutCallback();
    }
    throw new Error("Unauthorized - please log in again");
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `Error ${res.status}`);
  }

  if (res.status === 204 || !contentType || !contentType.includes("application/json")) {
    return {};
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

export const getSpendingsByTag = async (token, year, month, hideUncategorized) => {
  // Build URL with only the parameters that have values
  const params = new URLSearchParams();
  if (year) params.append('year', year);
  if (month) params.append('month', month);
  params.append('hideUncategorized', hideUncategorized);

  const res = await fetch(`${API_BASE}/api/transactions/spendings?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
};

export const getEarningsByTag = async (token, year, month, hideUncategorized) => {
  // Build URL with only the parameters that have values
  const params = new URLSearchParams();
  if (year) params.append('year', year);
  if (month) params.append('month', month);
  params.append('hideUncategorized', hideUncategorized);

  const res = await fetch(`${API_BASE}/api/transactions/earnings?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
};

export const getMonthlySpendings = async (token, year) => {
  const res = await fetch(`${API_BASE}/api/transactions/${year}/spendings`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
};

export const getMonthlyEarnings = async (token, year) => {
  const res = await fetch(`${API_BASE}/api/transactions/${year}/earnings`, {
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

export const updateTransaction = async (token, transaction) => {
  const res = await fetch(`${API_BASE}/api/transactions`, {
    method: "PUT",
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
  return handleResponse(res);
};

export const deleteAllTransactions = async (token) => {
  const res = await fetch(`${API_BASE}/api/transactions`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
};

export const importTransactions = async (token, file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE}/api/transactions/import-csv`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Import failed");
  }

  return response.json();
};

export const categorizeAllTransactions = async (token) => {
  const res = await fetch(`${API_BASE}/api/transactions/categorize-all`, {
    method: "PUT",
    headers: {
      "Authorization": `Bearer ${token}`,
    }
  });

  return handleResponse(res);
}

export const getTags = async (token) => {
  const res = await fetch(`${API_BASE}/api/tags`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
};

export const createTag = async (token, name) => {
  const res = await fetch(`${API_BASE}/api/tags`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });
  return handleResponse(res);
};

export const updateTag = async (token, id, name) => {
  const res = await fetch(`${API_BASE}/api/tags`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ id, name }),
  });
  return handleResponse(res);
};

export const deleteTag = async (token, id) => {
  const res = await fetch(`${API_BASE}/api/tags/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
};

export const deleteAllTags = async (token) => {
  const res = await fetch(`${API_BASE}/api/tags`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
};