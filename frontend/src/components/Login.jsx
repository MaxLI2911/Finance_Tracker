import { useState } from "react";
import { login } from "../api";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await login(username, password);
    if (res.token) {
      onLogin(res.token);
    } else {
      setMessage(JSON.stringify(res));
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Login</h2>
      <form onSubmit={handleSubmit} className="space-y-2">
        <input
          type="text"
          placeholder="Username"
          className="border p-2 rounded w-full"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="border p-2 rounded w-full"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="px-4 py-2 bg-green-500 text-white rounded">
          Login
        </button>
      </form>
      {message && <pre className="mt-2 bg-gray-100 p-2 rounded">{message}</pre>}
    </div>
  );
}
