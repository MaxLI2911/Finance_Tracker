import { useEffect, useState } from "react";
import { getTransactions } from "../api";

export default function Transactions({ token }) {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    getTransactions(token).then(setTransactions);
  }, [token]);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Transactions</h2>
      <pre className="bg-gray-100 p-4 rounded">
        {JSON.stringify(transactions, null, 2)}
      </pre>
    </div>
  );
}
