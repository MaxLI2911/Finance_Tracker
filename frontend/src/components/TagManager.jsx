import { useState, useEffect, useMemo } from "react";
import { createTag, updateTag, deleteTag } from "../api";

export default function TagManagerModal({ isOpen, onClose, tags, token, onTagsUpdated }) {
    const [newTagName, setNewTagName] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [editingTag, setEditingTag] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (isOpen) {
            setNewTagName("");
            setSearchQuery("");
            setEditingTag(null);
            setError("");
        }
    }, [isOpen]);

    const displayedTags = useMemo(() => {
        if (!tags || tags.length === 0) return [];

        const getTagName = (tag) => {
            if (typeof tag === 'string') return tag;
            if (tag && tag.name) return tag.name;
            return "";
        };

        let result = tags.filter(tag => {
            const name = getTagName(tag).toLowerCase();
            const query = searchQuery.toLowerCase();
            return name.includes(query);
        });

        return [...result].sort((a, b) => {
            const nameA = getTagName(a).toLowerCase();
            const nameB = getTagName(b).toLowerCase();
            return nameA.localeCompare(nameB);
        });

    }, [tags, searchQuery]);

    const handleAddTag = async (e) => {
        e.preventDefault();
        if (!newTagName.trim()) return;

        try {
            await createTag(token, newTagName);
            setNewTagName("");
            setError("");
            onTagsUpdated();
        } catch (err) {
            setError("Failed to create tag: " + err.message);
        }
    };

    const handleUpdateTag = async () => {
        if (!editingTag || !editingTag.name.trim()) return;
        try {
            await updateTag(token, editingTag.id, editingTag.name);
            setEditingTag(null);
            setError("");
            onTagsUpdated();
        } catch (err) {
            setError("Failed to update: " + err.message);
        }
    };

    const handleDeleteTag = async (id) => {
        if (!window.confirm("Are you sure? This tag will be removed from all associated transactions!")) return;
        try {
            await deleteTag(token, id);
            setError("");
            onTagsUpdated();
        } catch (err) {
            setError("Failed to delete: " + err.message);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in px-4">
            <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md max-h-[85vh] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-800">Manage Categories</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold text-xl">
                        ✕
                    </button>
                </div>

                {error && (
                    <div className="mb-3 p-2 bg-red-50 text-red-600 text-xs font-bold rounded border border-red-100">
                        {error}
                    </div>
                )}

                <form onSubmit={handleAddTag} className="flex gap-2 mb-4">
                    <input
                        type="text"
                        placeholder="Add new category..."
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition"
                        value={newTagName}
                        onChange={(e) => setNewTagName(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={!newTagName.trim()}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
                    >
                        Add
                    </button>
                </form>

                {(tags.length > 0 || searchQuery) && (
                    <div className="relative mb-2">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                            🔍
                        </span>
                        <input
                            type="text"
                            placeholder="Search tags..."
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                )}

                {/* 3. LISTA TAGÓW */}
                <div className="flex-1 overflow-y-auto pr-1 border-t border-gray-100 pt-2">
                    {displayedTags.length === 0 ? (
                        <p className="text-center text-gray-400 text-sm py-4">
                            {searchQuery ? "No tags match your search." : "No custom tags yet."}
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {displayedTags.map((tag) => (
                                <div key={tag.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-100 group hover:border-blue-200 transition">

                                    {editingTag && editingTag.id === tag.id ? (
                                        <div className="flex gap-2 w-full animate-fade-in">
                                            <input
                                                type="text"
                                                className="flex-1 border border-blue-500 rounded px-2 py-1 text-sm outline-none bg-white"
                                                value={editingTag.name}
                                                onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                                                autoFocus
                                            />
                                            <button onClick={handleUpdateTag} className="text-green-600 hover:text-green-800 p-1">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                            <button onClick={() => setEditingTag(null)} className="text-gray-400 hover:text-gray-600 p-1">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <span className="font-medium text-gray-700 text-sm pl-1">{tag.name}</span>
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => setEditingTag(tag)}
                                                    className="text-blue-400 hover:text-blue-600 p-1.5 hover:bg-blue-50 rounded"
                                                    title="Rename"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteTag(tag.id)}
                                                    className="text-red-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded"
                                                    title="Delete"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}