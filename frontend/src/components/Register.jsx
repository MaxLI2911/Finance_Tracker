import { useState } from "react";
import { register } from "../api";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    try {
      await register(username, password);
      setSuccess(true);
      setUsername("");
      setPassword("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
      <div className="bg-white p-4 rounded-lg">
        <h2 className="text-xl font-semibold mb-4">Register</h2>

        {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {error}
            </div>
        )}

        {success && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 text-blue-600 rounded-lg text-sm">
              Registration successful! You can now login.
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
              type="text"
              placeholder="Username"
              className="border p-2 rounded-lg w-full focus:ring-2 focus:ring-blue-500 outline-none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
          />
          <input
              type="password"
              placeholder="Password"
              className="border p-2 rounded-lg w-full focus:ring-2 focus:ring-blue-500 outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
          />
          <button className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition">
            Register
          </button>
        </form>
      </div>
  );
}