import { useState } from 'react';
import { importCSV } from '../api';

export default function CSVImport({ token, onImportSuccess }) {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    // Optional: validate file type
    if (!file.name.endsWith('.csv')) {
      setMessage('Please select a CSV file');
      return;
    }

    setUploading(true);
    setMessage('');

    try {
      const result = await importCSV(token, file);
      setMessage(`Successfully imported ${result.imported} transactions!`);

      if (onImportSuccess) {
        onImportSuccess(); // Refresh transaction list
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow p-4 mb-6">
      <h2 className="text-lg font-semibold mb-2">Import Transactions</h2>

      <input
        type="file"
        accept=".csv"
        onChange={handleFileSelect}
        disabled={uploading}
        className="block w-full text-sm text-gray-500
          file:mr-4 file:py-2 file:px-4
          file:rounded file:border-0
          file:text-sm file:font-semibold
          file:bg-blue-50 file:text-blue-700
          hover:file:bg-blue-100
          disabled:opacity-50"
      />

      {uploading && <p className="mt-2 text-blue-600">Uploading...</p>}
      {message && <p className="mt-2 text-gray-700">{message}</p>}
    </div>
  );
}