import { useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import Transactions from "./components/Transactions";
import AddTransaction from "./components/AddTransaction";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTransactionAdded = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleLogin = (jwt) => {
    setToken(jwt);
    localStorage.setItem("token", jwt);
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem("token");
  };

  return (
      <div className="p-8 font-sans max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Finance Tracker Test</h1>

        {!token ? (
            <>
              <Register />
              <hr className="my-6" />
              <Login onLogin={handleLogin} />
            </>
        ) : (
            <>
              <button
                  className="mb-4 px-4 py-2 bg-red-500 text-white rounded"
                  onClick={handleLogout}
              >
                Logout
              </button>

              <AddTransaction token={token} onTransactionAdded={handleTransactionAdded} />

              <Transactions token={token} key={refreshKey} />
            </>
        )}
      </div>
  );
}
