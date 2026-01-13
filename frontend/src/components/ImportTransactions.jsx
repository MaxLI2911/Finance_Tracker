import { useState } from "react";
import { importTransactions } from "../api";

export default function ImportTransactions({ token, onImportSuccess }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage("");
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const result = await importTransactions(token, file);
      setMessage(`Success! ${result.message}`);
      setFile(null);
      // Reset inputa (hack, żeby można było wybrać ten sam plik ponownie)
      document.getElementById("csvInput").value = "";

      if (onImportSuccess) onImportSuccess();
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Import CSV</h3>

      <div className="text-sm text-gray-500 mb-4 bg-gray-50 p-3 rounded border border-gray-100">
        <p className="font-semibold">Required format (semicolon separator):</p>
        <code className="block mt-1 text-xs">date;amount;description;tag</code>
        <code className="block text-xs text-gray-400">2026-01-10;-50.00;Groceries;Food</code>
      </div>

      <div className="flex gap-2 items-center">
        <input
          id="csvInput"
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-full file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
        />

        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          className={`px-4 py-2 rounded-lg text-white font-medium transition shadow-sm ${
            !file || uploading
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-indigo-600 hover:bg-indigo-700"
          }`}
        >
          {uploading ? "Uploading..." : "Import"}
        </button>
      </div>

      {message && (
        <div className={`mt-3 text-sm font-medium ${message.startsWith("Error") ? "text-red-600" : "text-green-600"}`}>
          {message}
        </div>
      )}
    </div>
  );
}