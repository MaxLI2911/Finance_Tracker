import { useState } from "react";
import { createTransaction } from "../api";

export default function AddTransaction({ token, onTransactionAdded }) {
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newTransaction = {
            amount: parseFloat(amount),
            category,
            date,
        };

        await createTransaction(token, newTransaction);

        setAmount("");
        setCategory("");

        if (onTransactionAdded) onTransactionAdded();
    };

    return (
        /* Основной контейнер с рамкой и тенью, который теперь покрывает всё */
        <div className="bg-white p-5 rounded-xl shadow-sm mb-6 border border-gray-200">
            <h3 className="text-lg font-bold mb-4 text-gray-800">New operation</h3>

            <form onSubmit={handleSubmit} className="flex flex-row items-end gap-3">
                <div className="flex flex-col flex-1">
                    <label className="text-xs font-medium text-gray-500 mb-1 ml-1">Sum</label>
                    <input
                        type="number"
                        placeholder="0.00"
                        className="border border-gray-300 p-2 rounded-lg h-10 w-full focus:border-green-500 outline-none transition"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        required
                    />
                </div>

                <div className="flex flex-col flex-[1.5]">
                    <label className="text-xs font-medium text-gray-500 mb-1 ml-1">Category</label>
                    <input
                        type="text"
                        placeholder="e.g. Food"
                        className="border border-gray-300 p-2 rounded-lg h-10 w-full focus:border-green-500 outline-none transition"
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                        required
                    />
                </div>

                <div className="flex flex-col">
                    <label className="text-xs font-medium text-gray-500 mb-1 ml-1">Date</label>
                    <input
                        type="date"
                        className="border border-gray-300 p-2 rounded-lg h-10 focus:border-green-500 outline-none transition"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        required
                    />
                </div>

                <button
                    type="submit"
                    className="bg-green-600 text-white px-6 h-10 rounded-lg hover:bg-green-700 transition font-semibold shadow-sm"
                >
                    Add
                </button>
            </form>
        </div>
    );
}