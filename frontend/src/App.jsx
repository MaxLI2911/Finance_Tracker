import { useState, useEffect } from "react";
import { getTransactions, deleteTransaction } from "./api";
import Login from "./components/Login";
import Register from "./components/Register";
import Transactions from "./components/Transactions";
import AddTransaction from "./components/AddTransaction";
import Analytics from "./components/Analytics";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [transactions, setTransactions] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (token) {
      getTransactions(token)
          .then(setTransactions)
          .catch(err => console.error("Load error:", err));
    }
  }, [token, refreshKey]);

  const handleTransactionAdded = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleDeleteTransaction = async (id) => {
    try {
      await deleteTransaction(token, id);
      setRefreshKey(prev => prev + 1); // Обновляем список после удаления
    } catch (err) {
      alert("Failed to delete: " + err.message);
    }
  };

  const handleLogin = (jwt) => {
    setToken(jwt);
    localStorage.setItem("token", jwt);
  };

  const handleLogout = () => {
    setToken(null);
    setTransactions([]);
    localStorage.removeItem("token");
  };

  return (
      <div className="p-8 font-sans max-w-4xl mx-auto bg-gray-50 min-h-screen">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Finance Tracker</h1>
          {token && (
              <button
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition shadow-sm"
                  onClick={handleLogout}
              >
                Logout
              </button>
          )}
        </div>

        {!token ? (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <Register />
              <hr className="my-6" />
              <Login onLogin={handleLogin} />
            </div>
        ) : (
            <>
              <Analytics transactions={transactions} />

              <AddTransaction token={token} onTransactionAdded={handleTransactionAdded} />

              <Transactions
                  transactions={transactions}
                  onDelete={handleDeleteTransaction}
              />
            </>
        )}
      </div>
  );
}
