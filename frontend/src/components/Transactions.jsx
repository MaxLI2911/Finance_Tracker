import { useEffect, useState } from "react";
import { getTransactions } from "../api";

export default function Transactions({ transactions }) {
    return (
        <div className="mt-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">Recent Transactions</h2>
            <div className="overflow-hidden shadow-sm rounded-xl border border-gray-200">
                <table className="min-w-full bg-white">
                    <thead className="bg-gray-50 border-b">
                    <tr>
                        <th className="p-4 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                        <th className="p-4 text-left text-xs font-semibold text-gray-500 uppercase">Category</th>
                        <th className="p-4 text-right text-xs font-semibold text-gray-500 uppercase">Sum</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                    {[...transactions].reverse().map((t) => (
                        <tr key={t.id} className="hover:bg-gray-50 transition">
                            <td className="p-4 text-sm text-gray-600">{t.date}</td>
                            <td className="p-4 text-sm font-medium text-gray-800">{t.category}</td>
                            <td className={`p-4 text-sm text-right font-bold ${t.amount < 0 ? 'text-red-500' : 'text-green-600'}`}>
                                {t.amount > 0 ? `+${t.amount}` : t.amount} ₽
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}