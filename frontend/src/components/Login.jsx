import { useState } from "react";
import { login } from "../api";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await login(username, password);
      if (res.token) {
        onLogin(res.token);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
      <div className="bg-white p-4 rounded-lg">
        <h2 className="text-xl font-semibold mb-4">Login</h2>

        {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
              type="text"
              placeholder="Username"
              className="border p-2 rounded-lg w-full focus:ring-2 focus:ring-green-500 outline-none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
          />
          <input
              type="password"
              placeholder="Password"
              className="border p-2 rounded-lg w-full focus:ring-2 focus:ring-green-500 outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
          />
          <button className="w-full py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition">
            Login
          </button>
        </form>
      </div>
  );
}