import React, { useState } from "react";

// Default-exported React component containing two forms:
// - CreateUserForm: creates a user via POST /api/users
// - CreatePaymentForm: creates a payment via POST /api/payments (auto-creates tags)
// Tailwind utility classes are used for quick styling. Adjust BASE_URL if your backend runs on another origin.

const BASE_URL = import.meta.env.REACT_APP_API_BASE || "http://localhost:8080/api";

function flashMessage(setter, msg, kind = "success", ms = 4000) {
  setter({ text: msg, kind });
  setTimeout(() => setter(null), ms);
}

function CreateUserForm({ onCreated }) {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!username.trim()) return flashMessage(setMessage, "Enter a username", "error");
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim() }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }
      const data = await res.json();
      flashMessage(setMessage, `User created (id ${data.id})`);
      setUsername("");
      if (onCreated) onCreated(data);
    } catch (err) {
      flashMessage(setMessage, `Error: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white rounded-lg shadow-md">
      <h2 className="text-lg font-semibold mb-3">Create User</h2>

      <label className="block text-sm font-medium">Username</label>
      <input
        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="e.g. bob"
      />

      <div className="mt-3 flex items-center gap-2">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Creating..." : "Create User"}
        </button>
      </div>

      {message && (
        <div
          className={`mt-3 p-2 rounded ${message.kind === "error" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}
        >
          {message.text}
        </div>
      )}
    </form>
  );
}

function TagInput({ tags, setTags }) {
  const [text, setText] = useState("");

  function addTagFromText() {
    const raw = text.split(",").map((s) => s.trim()).filter(Boolean);
    if (raw.length === 0) return;
    // merge unique
    const newTags = Array.from(new Set([...tags, ...raw]));
    setTags(newTags);
    setText("");
  }

  function removeTag(t) {
    setTags(tags.filter((x) => x !== t));
  }

  return (
    <div>
      <label className="block text-sm font-medium">Tags</label>
      <div className="mt-1 flex gap-2 flex-wrap">
        {tags.map((t) => (
          <span key={t} className="inline-flex items-center gap-2 px-2 py-1 rounded bg-gray-100 text-sm">
            <span>{t}</span>
            <button type="button" onClick={() => removeTag(t)} className="text-xs text-red-500">✕</button>
          </span>
        ))}
      </div>

      <div className="flex gap-2 mt-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTagFromText();
            }
            if (e.key === ",") {
              // allow comma to split
              e.preventDefault();
              addTagFromText();
            }
          }}
          placeholder="Add tag and press Enter or comma (e.g. food)"
          className="flex-1 rounded-md border p-2"
        />
        <button type="button" onClick={addTagFromText} className="px-3 py-1 bg-gray-200 rounded">Add</button>
      </div>

      <p className="text-xs text-gray-500 mt-1">New tags will be auto-created when creating the payment.</p>
    </div>
  );
}

function CreatePaymentForm({ onCreated }) {
  const [userId, setUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!userId) return flashMessage(setMessage, "Enter userId", "error");
    if (!amount || Number(amount) < 0) return flashMessage(setMessage, "Enter a non-negative amount", "error");

    const payload = {
      userId: Number(userId),
      amount: Number(amount),
      tagNames: tags,
    };

    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }
      const data = await res.json();
      flashMessage(setMessage, `Payment created (id ${data.id})`);
      setUserId("");
      setAmount("");
      setTags([]);
      if (onCreated) onCreated(data);
    } catch (err) {
      flashMessage(setMessage, `Error: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white rounded-lg shadow-md">
      <h2 className="text-lg font-semibold mb-3">Create Payment</h2>

      <label className="block text-sm font-medium">User ID</label>
      <input
        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        placeholder="Numeric user id (e.g. 16)"
      />

      <label className="block text-sm font-medium mt-3">Amount</label>
      <input
        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="e.g. 50.00"
        type="number"
        min="0"
        step="0.01"
      />

      <div className="mt-3">
        <TagInput tags={tags} setTags={setTags} />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
        >
          {loading ? "Creating..." : "Create Payment"}
        </button>
      </div>

      {message && (
        <div
          className={`mt-3 p-2 rounded ${message.kind === "error" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}
        >
          {message.text}
        </div>
      )}
    </form>
  );
}

export default function CreateUserAndPaymentForms() {
  const [lastCreated, setLastCreated] = useState(null);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        <CreateUserForm onCreated={(u) => setLastCreated({ type: "user", data: u })} />
        <CreatePaymentForm onCreated={(p) => setLastCreated({ type: "payment", data: p })} />
      </div>

      {lastCreated && (
        <div className="max-w-4xl mx-auto mt-6 p-4 bg-white rounded shadow">
          <strong className="block mb-2">Last created:</strong>
          <pre className="text-sm overflow-auto">{JSON.stringify(lastCreated, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

