import { useState, useMemo } from "react";
import { createTransaction } from "../api";

export default function Taxes({ transactions, token, onTransactionAdded }) {
    const [selectedTags, setSelectedTags] = useState([]);
    const [dateRange, setDateRange] = useState({ from: "", to: "" });
    const [taxRate, setTaxRate] = useState(13); // НДФЛ по умолчанию
    const [status, setStatus] = useState("");

    // Получаем уникальные теги только из доходов
    const incomeTags = useMemo(() => {
        const tags = transactions
            .filter(t => t.isIncome)
            .map(t => t.tagName)
            .filter(Boolean);
        return [...new Set(tags)];
    }, [transactions]);

    // Фильтруем транзакции
    const filteredIncome = transactions.filter(t => {
        if (!t.isIncome) return false;

        // Если массив selectedTags пуст, считаем, что выбраны "Все"
        if (selectedTags.length > 0 && !selectedTags.includes(t.tagName)) return false;

        const tDate = new Date(t.date).getTime();
        if (dateRange.from && tDate < new Date(dateRange.from).getTime()) return false;
        if (dateRange.to) {
            const toDate = new Date(dateRange.to);
            toDate.setHours(23, 59, 59, 999);
            if (tDate > toDate.getTime()) return false;
        }
        return true;
    });

    const totalIncome = filteredIncome.reduce((sum, t) => sum + t.amount, 0);
    const calculatedTax = (totalIncome * (taxRate / 100)).toFixed(2);

    const handleCreateTaxTransaction = async () => {
        try {
            const taxTransaction = {
                amount: Number(calculatedTax),
                tagName: "Taxes",
                description: `Tax (${taxRate}%) for period ${dateRange.from || '...'} - ${dateRange.to || 'today'}`,
                isIncome: false,
                date: new Date().toISOString()
            };

            await createTransaction(token, taxTransaction); //
            setStatus("Tax transaction created successfully!");
            if (onTransactionAdded) onTransactionAdded();
        } catch (err) {
            setStatus("Error: " + err.message);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Tax Calculator</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Фильтры */}
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Income Tags</label>
                        <div className="flex flex-wrap gap-2 p-2 border rounded-lg bg-gray-50">
                            {/* Кнопка "All" */}
                            <button
                                onClick={() => setSelectedTags([])}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                                    selectedTags.length === 0
                                        ? "bg-blue-500 text-white shadow-md"
                                        : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                                }`}
                            >
                                All
                            </button>

                            {incomeTags.map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => setSelectedTags(prev =>
                                        prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
                                    )}
                                    className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                                        selectedTags.includes(tag)
                                            ? "bg-blue-500 text-white shadow-md"
                                            : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                                    }`}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col">
                            <label className="text-[10px] uppercase font-bold text-gray-400 mb-1 ml-1">From</label>
                            <input type="date" className="border p-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                   value={dateRange.from} onChange={e => setDateRange({...dateRange, from: e.target.value})} />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-[10px] uppercase font-bold text-gray-400 mb-1 ml-1">To</label>
                            <input type="date" className="border p-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                   value={dateRange.to} onChange={e => setDateRange({...dateRange, to: e.target.value})} />
                        </div>
                    </div>
                </div>

                {/* Блок расчета */}
                <div className="bg-blue-50 p-5 rounded-xl border border-blue-100 flex flex-col justify-between">
                    <div>
                        <label className="block text-xs font-bold text-blue-800 uppercase tracking-wider mb-2">Tax Rate (%)</label>
                        <input
                            type="number"
                            className="w-full border-blue-200 border p-3 rounded-lg text-lg font-bold focus:ring-2 focus:ring-blue-400 outline-none bg-white"
                            value={taxRate}
                            onChange={e => setTaxRate(e.target.value)}
                        />
                    </div>

                    <div className="mt-4 pt-4 border-t border-blue-100">
                        <p className="text-sm text-blue-600 flex justify-between">
                            Base Income: <span className="font-bold">{totalIncome.toLocaleString()} $</span>
                        </p>
                        <p className="text-2xl font-black text-blue-900 mt-1">
                            Tax Amount: {Number(calculatedTax).toLocaleString()} $
                        </p>
                    </div>

                    {Number(calculatedTax) > 0 && (
                        <button
                            onClick={handleCreateTaxTransaction}
                            className="w-full mt-4 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition shadow-lg active:transform active:scale-95"
                        >
                            Create Tax Transaction
                        </button>
                    )}
                    {status && <p className="mt-2 text-xs font-bold text-center text-blue-700 animate-pulse">{status}</p>}
                </div>
            </div>
        </div>
    );
}