export default function Navbar({ token, onLogout }) {
    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm mb-8">
            <div className="max-w-4xl mx-auto px-4 h-16 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    {/* Иконка логотипа */}
                    <div className="bg-blue-600 p-2 rounded-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h1 className="text-xl font-bold text-gray-800 tracking-tight">Finance Tracker</h1>
                </div>

                {token && (
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onLogout}
                            className="px-4 py-2 text-sm font-semibold text-red-500 hover:bg-red-50 rounded-lg transition"
                        >
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
}