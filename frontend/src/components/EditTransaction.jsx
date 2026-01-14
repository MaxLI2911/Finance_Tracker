import { useState, useEffect, useRef } from "react";

export default function EditTransactionModal({ transaction, isOpen, onClose, onSave, availableTags }) {
    const [formData, setFormData] = useState({
        amount: "",
        description: "",
        date: "",
        tagName: "",
        isIncome: false
    });

    const [showSuggestions, setShowSuggestions] = useState(false);
    const wrapperRef = useRef(null);

    useEffect(() => {
        if (transaction) {
            setFormData({
                id: transaction.id,
                amount: transaction.amount,
                description: transaction.description,
                // Do inputa bierzemy tylko YYYY-MM-DD
                date: transaction.date ? transaction.date.split('T')[0] : "",
                tagName: transaction.tagName,
                isIncome: transaction.isIncome
            });
        }
    }, [transaction]);

    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleTagSelect = (tag) => {
        setFormData(prev => ({ ...prev, tagName: tag }));
        setShowSuggestions(false);
    };

    const getTimezoneOffset = () => {
        const now = new Date();
        const offsetMinutes = -now.getTimezoneOffset();
        const sign = offsetMinutes >= 0 ? "+" : "-";
        const hours = String(Math.floor(Math.abs(offsetMinutes) / 60)).padStart(2, "0");
        const minutes = String(Math.abs(offsetMinutes) % 60).padStart(2, "0");
        return `${sign}${hours}:${minutes}`;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        const offset = getTimezoneOffset();

        const fullDateISO = `${formData.date}T${hours}:${minutes}:${seconds}${offset}`;


        onSave({
            ...formData,
            date: fullDateISO,
            amount: parseFloat(formData.amount)
        });
    };

    const filteredTags = availableTags.filter(tag =>
        tag.toLowerCase().includes((formData.tagName || "").toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in px-4">
            <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md max-h-[95vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-800">Edit Transaction</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold text-xl">
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex gap-2 mb-4">
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, isIncome: false })}
                            className={`flex-1 py-2 rounded-lg font-medium transition ${
                                !formData.isIncome
                                    ? 'bg-red-100 text-red-600 shadow-sm border border-red-200'
                                    : 'bg-gray-50 text-gray-500 border border-transparent hover:bg-gray-100'
                            }`}
                        >
                            Expense
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, isIncome: true })}
                            className={`flex-1 py-2 rounded-lg font-medium transition ${
                                formData.isIncome
                                    ? 'bg-green-100 text-green-600 shadow-sm border border-green-200'
                                    : 'bg-gray-50 text-gray-500 border border-transparent hover:bg-gray-100'
                            }`}
                        >
                            Income
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Amount</label>
                            <input
                                type="number"
                                step="0.01"
                                name="amount"
                                required
                                value={formData.amount}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg p-2 h-10 focus:ring-2 focus:ring-blue-500 outline-none transition"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Date</label>
                            <input
                                type="date"
                                name="date"
                                required
                                value={formData.date}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg p-2 h-10 focus:ring-2 focus:ring-blue-500 outline-none transition"
                            />
                        </div>
                    </div>

                    <div className="relative" ref={wrapperRef}>
                        <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Category</label>
                        <input
                            type="text"
                            name="tagName"
                            placeholder="e.g. Food"
                            required
                            value={formData.tagName}
                            onFocus={() => setShowSuggestions(true)}
                            onChange={(e) => {
                                handleChange(e);
                                setShowSuggestions(true);
                            }}
                            autoComplete="off"
                            className="w-full border border-gray-300 rounded-lg p-2 h-10 focus:ring-2 focus:ring-blue-500 outline-none transition"
                        />

                        {showSuggestions && (formData.tagName || availableTags.length > 0) && (
                            <ul className="absolute top-full left-0 w-full bg-white border border-gray-200 rounded-lg mt-1 shadow-lg max-h-48 overflow-y-auto z-50">
                                {filteredTags.length > 0 ? (
                                    filteredTags.map((tag, index) => (
                                        <li
                                            key={index}
                                            onClick={() => handleTagSelect(tag)}
                                            className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm text-gray-700 transition"
                                        >
                                            {tag}
                                        </li>
                                    ))
                                ) : (
                                    formData.tagName && (
                                        <li className="px-3 py-2 text-sm text-gray-500 italic">
                                            New: <span className="font-semibold text-blue-600 not-italic">{formData.tagName}</span>
                                        </li>
                                    )
                                )}
                            </ul>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-400 uppercase mb-1">Description</label>
                        <input
                            type="text"
                            name="description"
                            placeholder="Optional details..."
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full border border-gray-300 rounded-lg p-2 h-10 focus:ring-2 focus:ring-blue-500 outline-none transition"
                        />
                    </div>

                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg transition font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className={`px-6 h-10 rounded-lg text-white transition font-semibold shadow-sm ${formData.isIncome ? 'bg-green-600 hover:bg-green-700' : 'bg-red-500 hover:bg-red-600'}`}
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}