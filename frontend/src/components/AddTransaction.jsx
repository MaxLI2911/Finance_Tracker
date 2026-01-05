import { useState } from "react";
import { createTransaction } from "../api";

export default function AddTransaction({ token, onTransactionAdded }) {
    const [amount, setAmount] = useState("");
    const [tagName, setTagName] = useState("");
    const [description, setDescription] = useState("");
    const [isIncome, setIsIncome] = useState(false);
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            // Исправляем формат даты для OffsetDateTime на бэкенде
            const fullDate = new Date(date).toISOString();

            const newTransaction = {
                amount: Number(amount),
                tagName: tagName,
                description: description,
                isIncome: isIncome,
                date: fullDate
            };

            await createTransaction(token, newTransaction);
            setAmount("");
            setTagName("");
            setDescription("");
            if (onTransactionAdded) onTransactionAdded();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm mb-6 border border-gray-200">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800">New operation</h3>
                <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button
                        type="button"
                        onClick={() => setIsIncome(false)}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${!isIncome ? 'bg-white shadow text-red-600' : 'text-gray-500'}`}
                    >
                        Expense
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsIncome(true)}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${isIncome ? 'bg-white shadow text-green-600' : 'text-gray-500'}`}
                    >
                        Income
                    </button>
                </div>
            </div>

            {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                    <strong>Transaction Error:</strong> {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-row items-end gap-3">
                    <div className="flex flex-col flex-1">
                        <label className="text-xs font-medium text-gray-500 mb-1 ml-1">Sum</label>
                        <input
                            type="number"
                            placeholder="0.00"
                            className="border border-gray-300 p-2 rounded-lg h-10 w-full focus:ring-2 focus:ring-blue-500 outline-none transition"
                            value={amount}
                            onChange={e => {setAmount(e.target.value); setError("");}}
                            required
                        />
                    </div>

                    <div className="flex flex-col flex-1">
                        <label className="text-xs font-medium text-gray-500 mb-1 ml-1">Tag</label>
                        <input
                            type="text"
                            placeholder="Category"
                            className="border border-gray-300 p-2 rounded-lg h-10 w-full focus:ring-2 focus:ring-blue-500 outline-none transition"
                            value={tagName}
                            onChange={e => {setTagName(e.target.value); setError("");}}
                            required
                        />
                    </div>

                    <div className="flex flex-col flex-[1.5]">
                        <label className="text-xs font-medium text-gray-500 mb-1 ml-1">Description</label>
                        <input
                            type="text"
                            placeholder="Details..."
                            className="border border-gray-300 p-2 rounded-lg h-10 w-full focus:ring-2 focus:ring-blue-500 outline-none transition"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                        />
                    </div>

                    <div className="flex flex-col">
                        <label className="text-xs font-medium text-gray-500 mb-1 ml-1">Date</label>
                        <input
                            type="date"
                            className="border border-gray-300 p-2 rounded-lg h-10 focus:ring-2 focus:ring-blue-500 outline-none transition"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className={`px-6 h-10 rounded-lg text-white transition font-semibold shadow-sm ${isIncome ? 'bg-green-600 hover:bg-green-700' : 'bg-red-500 hover:bg-red-600'}`}
                    >
                        Add
                    </button>
                </div>
            </form>
        </div>
    );
}