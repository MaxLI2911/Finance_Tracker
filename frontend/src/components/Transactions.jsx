export default function Transactions({ transactions }) {
    return (
        <div className="mt-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">Recent Transactions</h2>
            <div className="overflow-hidden shadow-sm rounded-xl border border-gray-200 bg-white">
                <table className="min-w-full">
                    <thead className="bg-gray-50 border-b">
                    <tr>
                        <th className="p-4 text-left text-xs font-bold text-gray-500 uppercase">Date</th>
                        <th className="p-4 text-left text-xs font-bold text-gray-500 uppercase">Tag & Description</th>
                        <th className="p-4 text-right text-xs font-bold text-gray-500 uppercase">Sum</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                    {[...transactions].reverse().map((t) => (
                        <tr key={t.id} className="hover:bg-gray-50 transition">
                            <td className="p-4 text-sm text-gray-500 whitespace-nowrap">{t.date}</td>
                            <td className="p-4">
                                <div className="text-sm font-bold text-gray-800">{t.tagName}</div>
                                <div className="text-xs text-gray-400">{t.description}</div>
                            </td>
                            <td className={`p-4 text-sm text-right font-black ${t.isIncome ? 'text-green-600' : 'text-red-500'}`}>
                                {t.isIncome ? '+' : '-'}{t.amount.toLocaleString()} ₽
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}