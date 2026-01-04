export default function Analytics({ transactions }) {
    const totalBalance = transactions.reduce((acc, t) => acc + t.amount, 0);
    const income = transactions
        .filter(t => t.amount > 0)
        .reduce((acc, t) => acc + t.amount, 0);
    const expenses = transactions
        .filter(t => t.amount < 0)
        .reduce((acc, t) => acc + t.amount, 0);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <p className="text-sm text-gray-500 font-medium">Total Balance</p>
                <p className={`text-2xl font-bold ${totalBalance < 0 ? 'text-red-600' : 'text-gray-800'}`}>
                    {totalBalance.toLocaleString()} $
                </p>
            </div>

            {/* Карточка доходов */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <p className="text-sm text-gray-500 font-medium">Income</p>
                <p className="text-2xl font-bold text-green-600">
                    +{income.toLocaleString()} $
                </p>
            </div>

            {/* Карточка расходов */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <p className="text-sm text-gray-500 font-medium">Expenses</p>
                <p className="text-2xl font-bold text-red-500">
                    {expenses.toLocaleString()} $
                </p>
            </div>
        </div>
    );
}