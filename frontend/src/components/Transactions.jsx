import { useState } from "react";

export default function Transactions({ transactions, onDelete, onEdit }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const openDeleteModal = (id) => {
        setSelectedId(id);
        setIsModalOpen(true);
    };

    const confirmDelete = () => {
        if (onDelete && selectedId) {
            onDelete(selectedId);
            setIsModalOpen(false);
            setSelectedId(null);
        }
    };

    return (
        <div className="mt-2">
            <div className="shadow-sm rounded-xl border border-gray-200 bg-white">
                <table className="min-w-full border-separate border-spacing-0">
                    <thead>
                    <tr>
                        {/* sticky top-[64px]  */}
                        <th className="sticky top-[64px] bg-gray-50 z-20 p-4 text-left text-xs font-bold text-gray-500 uppercase border-b rounded-tl-xl">
                            Date
                        </th>
                        <th className="sticky top-[64px] bg-gray-50 z-20 p-4 text-left text-xs font-bold text-gray-500 uppercase border-b">
                            Tag & Description
                        </th>
                        <th className="sticky top-[64px] bg-gray-50 z-20 p-4 text-right text-xs font-bold text-gray-500 uppercase border-b">
                            Sum
                        </th>
                        <th className="sticky top-[64px] bg-gray-50 z-20 p-4 text-center text-xs font-bold text-gray-500 uppercase border-b rounded-tr-xl">
                            Actions
                        </th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                    {[...transactions].map((t) => (
                        <tr key={t.id} className="hover:bg-gray-50 transition">
                            <td className="p-4 text-sm text-gray-500 whitespace-nowrap">
                                {t.date?.split('T')[0]}
                            </td>
                            <td className="p-4">
                                <div className="text-sm font-bold text-gray-800">{t.tagName}</div>
                                <div className="text-xs text-gray-400">{t.description}</div>
                            </td>
                            <td className={`p-4 text-sm text-right font-black ${t.isIncome ? 'text-green-600' : 'text-red-500'}`}>
                                {t.isIncome ? '+' : '-'}{t.amount.toLocaleString()} PLN
                            </td>
                            <td className="p-4 text-center">
                                <div className="flex justify-center gap-2">
                                    <button
                                        onClick={() => onEdit && onEdit(t)}
                                        className="text-blue-400 hover:text-blue-600 transition p-1"
                                        title="Edit"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                        </svg>
                                    </button>

                                    <button
                                        onClick={() => openDeleteModal(t.id)}
                                        className="text-red-400 hover:text-red-600 transition p-1"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* accept window */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl shadow-xl max-w-sm w-full mx-4">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Delete</h3>
                        <p className="text-gray-600 mb-6">Are you sure you want to delete this transaction?</p>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-500 font-medium">Cancel</button>
                            <button onClick={confirmDelete} className="px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600">Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
