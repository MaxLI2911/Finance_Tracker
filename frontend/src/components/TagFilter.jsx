export default function TagFilter({ tags, selectedTags, onToggleTag, onClear }) {
    return (
        <div className="flex flex-wrap gap-2 mb-6 items-center">
            <span className="text-xs font-bold text-gray-400 uppercase mr-2">Filter by tags:</span>

            <button
                onClick={onClear}
                className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                    selectedTags.length === 0
                        ? "bg-blue-500 text-white shadow-md"
                        : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                }`}
            >
                All
            </button>

            {tags.map(tag => {
                const isActive = selectedTags.includes(tag);
                return (
                    <button
                        key={tag}
                        onClick={() => onToggleTag(tag)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition flex items-center gap-1 ${
                            isActive
                                ? "bg-blue-500 text-white shadow-md"
                                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                        }`}
                    >
                        {tag}
                        {isActive && (
                            <span className="text-[10px] bg-white/20 rounded-full w-3 h-3 flex items-center justify-center">
                                ×
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}