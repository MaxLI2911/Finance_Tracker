import { useState } from "react";
import { createTransaction } from "../api";

export default function AddTransaction({ token, onTransactionAdded }) {
    const todayStr = new Date().toISOString().split("T")[0];

    const [amount, setAmount] = useState("");
    const [tagName, setTagName] = useState("");
    const [description, setDescription] = useState("");
    const [isIncome, setIsIncome] = useState(false);
    const [date, setDate] = useState(todayStr);
    const [error, setError] = useState("");

    const getTimezoneOffset = () => {
        const now = new Date();
        const offsetMinutes = -now.getTimezoneOffset();
        const sign = offsetMinutes >= 0 ? "+" : "-";
        const hours = String(Math.floor(Math.abs(offsetMinutes) / 60)).padStart(2, "0");
        const minutes = String(Math.abs(offsetMinutes) % 60).padStart(2, "0");
        return `${sign}${hours}:${minutes}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const now = new Date();
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            const offset = getTimezoneOffset();

            // Формируем дату с текущим временем и динамическим смещением
            const dynamicDate = `${date}T${hours}:${minutes}:${seconds}${offset}`;

            const newTransaction = {
                amount: Number(amount),
                tagName: tagName,
                description: description,
                isIncome: isIncome,
                date: dynamicDate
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
                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-xs font-bold border border-red-100">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-row items-end gap-3">
                <div className="flex flex-col flex-1">
                    <label className="text-xs font-medium text-gray-400 mb-1 ml-1 uppercase">Sum</label>
                    <input
                        type="number"
                        placeholder="0.00"
                        className="border border-gray-300 p-2 rounded-lg h-10 w-full focus:ring-2 focus:ring-blue-500 outline-none transition"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        required
                    />
                </div>

                <div className="flex flex-col flex-1">
                    <label className="text-xs font-medium text-gray-400 mb-1 ml-1 uppercase">Category</label>
                    <input
                        type="text"
                        placeholder="e.g. Food"
                        className="border border-gray-300 p-2 rounded-lg h-10 w-full focus:ring-2 focus:ring-blue-500 outline-none transition"
                        value={tagName}
                        onChange={e => setTagName(e.target.value)}
                        required
                    />
                </div>

                <div className="flex flex-col flex-1">
                    <label className="text-xs font-medium text-gray-400 mb-1 ml-1 uppercase">Description</label>
                    <input
                        type="text"
                        placeholder="Details..."
                        className="border border-gray-300 p-2 rounded-lg h-10 w-full focus:ring-2 focus:ring-blue-500 outline-none transition"
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                    />
                </div>

                <div className="flex flex-col">
                    <label className="text-xs font-medium text-gray-400 mb-1 ml-1 uppercase">Date</label>
                    <input
                        type="date"
                        max={todayStr}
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
            </form>
        </div>
    );
}