import { useEffect, useState } from "react";
import { getTransactions } from "../api";

export default function Transactions({ token }) {
    const [transactions, setTransactions] = useState([]);

    useEffect(() => {
        getTransactions(token).then(setTransactions);
    }, [token]);

    return (
        <div className="mt-6">
            <h2 className="text-xl font-semibold mb-4">Transactions</h2>
            <div className="overflow-x-auto shadow-sm rounded-lg border border-gray-200">
                <table className="min-w-full bg-white">
                    <thead className="bg-gray-50 border-b">
                    <tr>
                        <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                        <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase">Sum</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                    {transactions.map((t) => (
                        <tr key={t.id} className="hover:bg-gray-50 transition">
                            <td className="p-3 text-sm text-gray-700">{t.date}</td>
                            <td className="p-3 text-sm text-gray-700">{t.category}</td>
                            <td className={`p-3 text-sm font-bold ${t.amount < 0 ? 'text-red-500' : 'text-green-500'}`}>
                                {t.amount} ₽
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
