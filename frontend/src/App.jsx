import { useState, useEffect, useMemo } from "react";
import { getTransactions, deleteTransaction } from "./api";
import Login from "./components/Login";
import Register from "./components/Register";
import Transactions from "./components/Transactions";
import AddTransaction from "./components/AddTransaction";
import Analytics from "./components/Analytics";
import TagFilter from "./components/TagFilter";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [transactions, setTransactions] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  //filter by tag
  const [selectedTags, setSelectedTags] = useState([]);

  useEffect(() => {
    if (token) {
      getTransactions(token)
          .then(setTransactions)
          .catch(err => console.error("Load error:", err));
    }
  }, [token, refreshKey]);

  const uniqueTags = useMemo(() => {
    const tags = transactions.map(t => t.tagName).filter(Boolean);
    return [...new Set(tags)];
  }, [transactions]);

  const toggleTag = (tag) => {
    setSelectedTags(prev =>
        prev.includes(tag)
            ? prev.filter(t => t !== tag)
            : [...prev, tag]
    );
  };

  const filteredTransactions = useMemo(() => {
    if (selectedTags.length === 0) return transactions;
    return transactions.filter(t => selectedTags.includes(t.tagName));
  }, [transactions, selectedTags]);
  //end of filter by tag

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
              <Analytics transactions={filteredTransactions} />

              <AddTransaction token={token} onTransactionAdded={handleTransactionAdded} />

              <TagFilter
                  tags={uniqueTags}
                  selectedTags={selectedTags}
                  onToggleTag={toggleTag}
                  onClear={() => setSelectedTags([])}
              />

              <Transactions
                  transactions={filteredTransactions}
                  onDelete={handleDeleteTransaction}
              />
            </>
        )}
      </div>
  );
}
