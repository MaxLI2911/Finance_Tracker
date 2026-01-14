export default function Analytics({ transactions }) {
    const income = transactions
        .filter(t => t.isIncome === true)
        .reduce((acc, t) => acc + t.amount, 0);

    const expenses = transactions
        .filter(t => t.isIncome === false)
        .reduce((acc, t) => acc + t.amount, 0);

    const totalBalance = income - expenses;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 w-full">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Total Balance</p>
                <p className={`text-2xl font-black ${totalBalance < 0 ? 'text-red-600' : 'text-gray-800'}`}>
                    {totalBalance.toLocaleString()} PLN
                </p>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 border-l-4 border-l-green-500">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Income</p>
                <p className="text-2xl font-black text-green-600">
                    +{income.toLocaleString()} PLN
                </p>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 border-l-4 border-l-red-500">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Expenses</p>
                <p className="text-2xl font-black text-red-500">
                    -{expenses.toLocaleString()} PLN
                </p>
            </div>
        </div>
    );
}