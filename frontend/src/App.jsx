import { useState, useEffect, useMemo } from "react";
import { getTransactions, deleteTransaction, setLogoutCallback, updateTransaction, getTags, categorizeAllTransactions, deleteAllTransactions, deleteAllTags } from "./api";
import Login from "./components/Login";
import Register from "./components/Register";
import Transactions from "./components/Transactions";
import AddTransaction from "./components/AddTransaction";
import Analytics from "./components/Analytics";
import TagFilter from "./components/TagFilter";
import Navbar from "./components/Navbar";
import ImportTransactions from "./components/ImportTransactions";
import Charts from "./components/Charts"
import Taxes from "./components/Taxes";
import EditTransactionModal from "./components/EditTransaction";
import TagManagerModal from "./components/TagManager";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [transactions, setTransactions] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const [availableTags, setAvailableTags] = useState([]);
  const [tagsRefreshKey, setTagsRefreshKey] = useState(0);

  const [view, setView] = useState("dashboard");
  //filter by tag
  const [selectedTags, setSelectedTags] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [amountRange, setAmountRange] = useState({ min: "", max: "" });
  const [typeFilter, setTypeFilter] = useState("ALL");

  const [showImport, setShowImport] = useState(false);

  const [editingTransaction, setEditingTransaction] = useState(null);

  const [isTagManagerOpen, setIsTagManagerOpen] = useState(false);

  const [isAutoTagging, setIsAutoTagging] = useState(false);

  useEffect(() => {
    if (token) {
      getTransactions(token)
          .then(setTransactions)
          .catch(err => console.error("Load error:", err));
    }
  }, [token, refreshKey]);

  useEffect(() => {
    if (token) {
      getTags(token)
          .then(data => {
            setAvailableTags(data);
          })
          .catch(err => console.error("Load tags error:", err));
    }
  }, [token, tagsRefreshKey]);

  const uniqueTags = useMemo(() => {
    return availableTags.map(t => t.name);
  }, [availableTags]);

  const toggleTag = (tag) => {
    setSelectedTags(prev =>
        prev.includes(tag)
            ? prev.filter(t => t !== tag)
            : [...prev, tag]
    );
  };

  const handleTypeToggle = (type) => {
    if (typeFilter === type) {
        setTypeFilter("ALL");
    } else {
        setTypeFilter(type);
    }
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (selectedTags.length > 0 && !selectedTags.includes(t.tagName)) {
        return false;
      }

      if (searchTerm) {
        const desc = t.description || "";
        if (!desc.toLowerCase().includes(searchTerm.toLowerCase())) {
          return false;
        }
      }

      if (dateRange.from || dateRange.to) {
        const tDate = new Date(t.date).getTime();
        if (isNaN(tDate)) return true;

        if (dateRange.from && tDate < new Date(dateRange.from).getTime()) return false;

        if (dateRange.to) {
          const toDate = new Date(dateRange.to);
          toDate.setHours(23, 59, 59, 999);
          if (tDate > toDate.getTime()) return false;
        }
      }

      if (amountRange.min !== "" || amountRange.max !== "") {
        const amount = parseFloat(t.amount);
        if (isNaN(amount)) return true;

        if (amountRange.min !== "" && amount < parseFloat(amountRange.min)) return false;
        if (amountRange.max !== "" && amount > parseFloat(amountRange.max)) return false;
      }

      if (typeFilter === "INCOME" && !t.isIncome) return false;
      if (typeFilter === "EXPENSE" && t.isIncome) return false;

      return true;
    });
  }, [transactions, selectedTags, searchTerm, dateRange, amountRange, typeFilter]);
  //end of filter by tag

  const recentTransactions = useMemo(() => {
    return transactions.slice(0, 5);
  }, [transactions]);

  const handleTransactionAdded = () => {
    setRefreshKey(prev => prev + 1);
    setTagsRefreshKey(prev => prev + 1);
  };

  const handleTagsUpdated = () => {
    setTagsRefreshKey(prev => prev + 1);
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

  const handleUpdateTransaction = async (updatedData) => {
    try {
      await updateTransaction(token, updatedData);
      setEditingTransaction(null);
      setRefreshKey(prev => prev + 1);
      setTagsRefreshKey(prev => prev + 1);
    } catch (err) {
      alert("Failed to update: " + err.message);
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

  const clearAllFilters = () => {
    setSelectedTags([]);
    setSearchTerm("");
    setDateRange({ from: "", to: "" });
    setAmountRange({ min: "", max: "" });
    setTypeFilter("ALL");
  };

  const handleAutoCategorize = async () => {
    if (!window.confirm("Automatically categorize all uncategorized transactions?")) {
      return;
    }

    try {
      setIsAutoTagging(true);
      await categorizeAllTransactions(token);
      setRefreshKey(prev => prev + 1);
      setTagsRefreshKey(prev => prev + 1);
    } catch (err) {
      alert("Auto-categorization failed: " + err.message);
    } finally {
      setIsAutoTagging(false);
    }
  };

  const handleDeleteAllTransactions = async () => {
    if (!window.confirm("Are you sure you want to delete all your transactions?")) {
      return;
    }

    try {
      await deleteAllTransactions(token);
      setRefreshKey(prev => prev + 1);
      setTagsRefreshKey(prev => prev + 1);
    } catch (err) {
      alert("Deleting all transactions failed: " + err.message);
    }
  }

  const handleDeleteAllTags = async () => {
    if (!window.confirm("Are you sure you want to delete all your tags?")) {
      return;
    }

    try {
      await deleteAllTags(token);
      setRefreshKey(prev => prev + 1);
      setTagsRefreshKey(prev => prev + 1);
    } catch (err) {
      alert("Deleting all tags failed: " + err.message);
    }
  }

  useEffect(() => {
    setLogoutCallback(handleLogout);
  }, []);

  return (
      <div className="min-h-screen bg-gray-50 font-sans">
        <Navbar token={token} onLogout={handleLogout} currentView={view} setView={setView} />

        <EditTransactionModal
            isOpen={!!editingTransaction}
            transaction={editingTransaction}
            onClose={() => setEditingTransaction(null)}
            onSave={handleUpdateTransaction}
            availableTags={uniqueTags}
        />

        <TagManagerModal
            isOpen={isTagManagerOpen}
            onClose={() => setIsTagManagerOpen(false)}
            tags={availableTags}
            token={token}
            onTagsUpdated={handleTagsUpdated}
        />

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
                      <div className="flex justify-end gap-2 mb-2">
                        <button
                            onClick={() => setIsTagManagerOpen(true)}
                            className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full hover:bg-blue-100 transition flex items-center gap-1 border border-blue-100"
                        >
                            <span>⚙️</span> Manage Tags
                        </button>

                        <button
                            onClick={() => handleDeleteAllTags()}
                            className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full hover:bg-blue-100 transition flex items-center gap-1 border border-blue-100"
                        >
                            Delete All Tags
                        </button>
                      </div>
                      <AddTransaction token={token} onTransactionAdded={handleTransactionAdded} availableTags={uniqueTags}/>
                      <div className="flex justify-center mb-4 -mt-2">
                        <button
                            onClick={() => setShowImport(!showImport)}
                            className="text-sm text-blue-600 hover:text-blue-800 font-medium hover:underline transition"
                        >
                            {showImport ? "Hide Import Options" : "Or import from CSV file..."}
                        </button>
                      </div>

                      {showImport && (
                        <div className="animate-fade-in-down">
                            <ImportTransactions
                                token={token}
                                onImportSuccess={() => {
                                    handleTransactionAdded();
                                }}
                            />
                         </div>
                      )}

                      <div className="flex justify-between items-center mb-1">
                        <h2 className="text-xl font-semibold text-gray-700">Recent Transactions</h2>
                        <button
                            onClick={() => setView("history")}
                            className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1"
                        >
                          Transaction History →
                        </button>
                      </div>

                      <Transactions
                          transactions={recentTransactions}
                          onDelete={handleDeleteTransaction}
                          onEdit={(t) => setEditingTransaction(t)}
                      />
                    </>
                )}

                {/*second screen*/}
                {view === "history" && (
                    <>
                      <div className="mb-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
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

                        <div className="flex items-center gap-3">
                          <button
                            onClick={handleAutoCategorize}
                            disabled={isAutoTagging}
                            className={`text-sm font-medium px-3 py-2 rounded-lg border transition flex items-center gap-2
                              ${isAutoTagging
                                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                                : "bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100"
                              }`}
                          >
                            🤖 {isAutoTagging ? "Categorizing…" : "Auto-categorize"}
                          </button>

                          <button
                            onClick={handleDeleteAllTransactions}
                            disabled={isAutoTagging}
                            className="text-sm font-medium px-3 py-2 rounded-lg border transition flex items-center gap-2 bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100"
                          >
                            Delete All Transactions
                          </button>

                          <button
                              onClick={clearAllFilters}
                              className="text-sm text-red-500 hover:text-red-700 underline"
                          >
                              Clear Filters
                          </button>
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Search Description</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Shopping..."
                                        className="w-full border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Type</label>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleTypeToggle("EXPENSE")}
                                            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium border transition-all ${
                                                typeFilter === "EXPENSE"
                                                    ? "bg-red-500 text-white border-red-500 shadow-md ring-2 ring-red-200"
                                                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                                            }`}
                                        >
                                            Expenses
                                        </button>
                                        <button
                                            onClick={() => handleTypeToggle("INCOME")}
                                            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium border transition-all ${
                                                typeFilter === "INCOME"
                                                    ? "bg-green-500 text-white border-green-500 shadow-md ring-2 ring-green-200"
                                                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                                            }`}
                                        >
                                            Incomes
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Tags</label>
                                <div className="max-h-28 overflow-y-auto border border-gray-200 rounded p-2 bg-gray-50">
                                    <TagFilter
                                        tags={uniqueTags}
                                        selectedTags={selectedTags}
                                        onToggleTag={toggleTag}
                                        onClear={() => setSelectedTags([])}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Date From</label>
                                    <input
                                        type="date"
                                        className="w-full border rounded px-2 py-1 text-sm"
                                        value={dateRange.from}
                                        onChange={(e) => setDateRange({...dateRange, from: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Date To</label>
                                    <input
                                        type="date"
                                        className="w-full border rounded px-2 py-1 text-sm"
                                        value={dateRange.to}
                                        onChange={(e) => setDateRange({...dateRange, to: e.target.value})}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Min Amount</label>
                                    <input
                                        type="number"
                                        placeholder="Min"
                                        className="w-full border rounded px-2 py-1 text-sm"
                                        value={amountRange.min}
                                        onChange={(e) => setAmountRange({...amountRange, min: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Max Amount</label>
                                    <input
                                        type="number"
                                        placeholder="Max"
                                        className="w-full border rounded px-2 py-1 text-sm"
                                        value={amountRange.max}
                                        onChange={(e) => setAmountRange({...amountRange, max: e.target.value})}
                                    />
                                </div>
                            </div>
                        </div>
                      </div>

                      <Transactions
                          transactions={filteredTransactions}
                          onDelete={handleDeleteTransaction}
                          onEdit={(t) => setEditingTransaction(t)}
                      />

                      {filteredTransactions.length === 0 && (
                          <div className="text-center py-10 text-gray-500">
                              No transactions match your filters.
                          </div>
                      )}
                    </>
                )}
                {/*third screen*/}
                {view === "charts" && (
                  <>
                    <Charts token={token} />
                  </>
                )}
                {view === "taxes" && (
                    <Taxes
                        transactions={transactions}
                        token={token}
                        onTransactionAdded={handleTransactionAdded}
                    />
                )}
              </>
          )}
        </div>
      </div>
  );
}