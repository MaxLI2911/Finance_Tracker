import { useState, useEffect } from "react";
import { getTransactions } from "./api";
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
      getTransactions(token).then(setTransactions);
    }
  }, [token, refreshKey]);

  const handleTransactionAdded = () => {
    setRefreshKey(prev => prev + 1);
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

  const handleDeleteTransaction = async (id) => {
    try {
      await deleteTransaction(token, id);
      setRefreshKey(prev => prev + 1); // Перезагружаем список через useEffect
    } catch (err) {
      alert("Failed to delete: " + err.message);
    }
  };

  <Transactions transactions={transactions} onDelete={handleDeleteTransaction} />

  return (
      <div className="p-8 font-sans max-w-3xl mx-auto bg-gray-50 min-h-screen">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Finance Tracker</h1>

        {!token ? (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <Register />
              <hr className="my-6" />
              <Login onLogin={handleLogin} />
            </div>
        ) : (
            <>
              <div className="flex justify-between items-center mb-6">
                <Analytics transactions={transactions} />
                <button
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition shadow-sm h-fit"
                    onClick={handleLogout}
                >
                  Logout
                </button>
              </div>

              <AddTransaction token={token} onTransactionAdded={handleTransactionAdded} />

              <Transactions transactions={transactions} />
            </>
        )}
      </div>
  );
}
