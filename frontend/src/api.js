const API_BASE = "http://localhost:8080";

let logoutCallback = null;

export const setLogoutCallback = (callback) => {
  logoutCallback = callback;
};

const handleResponse = async (response) => {
  if (response.status === 401 || response.status === 403) {
    // Token is invalid/expired
    if (logoutCallback) {
      logoutCallback();
    }
    throw new Error("Unauthorized - please log in again");
  }

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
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
  return handleResponse(res); // should return { token: "..." }
};

export const getTransactions = async (token) => {
  const res = await fetch(`${API_BASE}/api/transactions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
};

export const getSpendingsByTag = async (token, year, month) => {
  // Build URL with only the parameters that have values
  const params = new URLSearchParams();
  if (year) params.append('year', year);
  if (month) params.append('month', month);

  const res = await fetch(`${API_BASE}/api/transactions/spendings?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(res);
};

export const getEarningsByTag = async (token, year, month) => {
  // Build URL with only the parameters that have values
  const params = new URLSearchParams();
  if (year) params.append('year', year);
  if (month) params.append('month', month);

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

export const importCSV = async (token, file) => {
  const formData = new FormData();
  formData.append('file', file);  // 'file' matches @RequestParam("file") in backend

  const res = await fetch(`${API_BASE}/api/transactions/import-csv`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      // DON'T set Content-Type - browser sets it automatically with boundary
    },
    body: formData,
  });

  return handleResponse(res);
};