import { useState, useEffect, useMemo } from "react";
import { getTransactions, deleteTransaction } from "./api";
import Login from "./components/Login";
import Register from "./components/Register";
import Transactions from "./components/Transactions";
import AddTransaction from "./components/AddTransaction";
import Analytics from "./components/Analytics";
import TagFilter from "./components/TagFilter";
import Navbar from "./components/Navbar";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [transactions, setTransactions] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const [view, setView] = useState("dashboard");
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

  const recentTransactions = useMemo(() => {
    return transactions.slice(-5);
  }, [transactions]);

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
      setRefreshKey(prev => prev + 1);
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
      <div className="min-h-screen bg-gray-50 font-sans">
        <Navbar token={token} onLogout={handleLogout} />

        <div className="p-4 max-w-4xl mx-auto">
          {!token ? (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 max-w-md mx-auto">
                <Register />
                <hr className="my-6" />
                <Login onLogin={handleLogin} />
              </div>
          ) : (
              <>
                {/*first screen*/}
                {view === "dashboard" && (
                    <>
                      <Analytics transactions={transactions} />
                      <AddTransaction token={token} onTransactionAdded={handleTransactionAdded} />

                      <div className="flex justify-between items-center mb-1">
                        <h2 className="text-xl font-semibold text-gray-700">Recent Operations</h2>
                        <button
                            onClick={() => setView("history")}
                            className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1"
                        >
                          View All Details →
                        </button>
                      </div>

                      <Transactions
                          transactions={recentTransactions}
                          onDelete={handleDeleteTransaction}
                      />
                    </>
                )}

                {/*second screen*/}
                {view === "history" && (
                    <>
                      <div className="mb-6 flex items-center gap-4">
                        <button
                            onClick={() => setView("dashboard")}
                            className="p-2 hover:bg-gray-200 rounded-full transition"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                          </svg>
                        </button>
                        <h2 className="text-2xl font-bold text-gray-800">Transaction History</h2>
                      </div>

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
              </>
          )}
        </div>
      </div>
  );
}
