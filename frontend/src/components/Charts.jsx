import { useEffect, useState } from "react";
import { getSpendingsByTag, getEarningsByTag, getMonthlySpendings, getMonthlyEarnings } from "../api";
import MonthlyBarChart from "./MonthlyBarChart";
import TagPieChart from "./TagPieChart";

export default function Charts({ token }) {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1; // JavaScript months are 0-indexed

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(null); // null = all months
  const [hideUncategorized, setHideUncategorized] = useState(false);

  const [tagSpendings, setTagSpendings] = useState([]);
  const [tagEarnings, setTagEarnings] = useState([]);
  const [monthlySpendings, setMonthlySpendings] = useState([]);
  const [monthlyEarnings, setMonthlyEarnings] = useState([]);
  const [error, setError] = useState(null);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Helper function to fill missing months
  const fillMissingMonths = (data) => {
    const monthMap = {};
    data.forEach(item => {
      monthMap[item.month] = item.amount;
    });

    // Create array with all 12 months
    return Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      amount: monthMap[i + 1] || 0
    }));
  };

  const refreshSpendingsByTag = () => {
    getSpendingsByTag(token, selectedYear, selectedMonth)
      .then(setTagSpendings)
      .catch(err => setError(err.message));
  }

  const refreshEarningsByTag = () => {
    getEarningsByTag(token, selectedYear, selectedMonth)
      .then(setTagEarnings)
      .catch(err => setError(err.message));
  }

  const refreshMonthlySpendings = () => {
    getMonthlySpendings(token, selectedYear)
      .then(data => setMonthlySpendings(fillMissingMonths(data)))
      .catch(err => setError(err.message));
  }

  const refreshMonthlyEarnings = () => {
    getMonthlyEarnings(token, selectedYear)
      .then(data => setMonthlyEarnings(fillMissingMonths(data)))
      .catch(err => setError(err.message));
  }

  useEffect(() => {
    refreshSpendingsByTag();
    refreshEarningsByTag();
  }, [token, selectedYear, selectedMonth, hideUncategorized]);


  useEffect(() => {
    refreshMonthlySpendings();
    refreshMonthlyEarnings();
  }, [token, selectedYear]);

  const handleImportSuccess = () => {
    // Refresh all data after import
    refreshSpendingsByTag();
    refreshEarningsByTag();
    refreshMonthlySpendings();
    refreshMonthlyEarnings();
  };

  if (error) {
    return (
      <div className="text-red-600 p-4 bg-red-50 rounded">
        Error: {error}
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Analytics</h2>
      {/* <pre className="bg-gray-100 p-4 rounded">
        {JSON.stringify(monthlySpendings, null, 2)}
      </pre> */}
      {/* <CSVImport
        token={token}
        onImportSuccess={handleImportSuccess}
      /> */}
      {/* Year and month selectors */}
      <div className="flex gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">Year</label>
          <input
            type="number"
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Month</label>
          <select
            value={selectedMonth || ""}
            onChange={(e) => setSelectedMonth(e.target.value ? parseInt(e.target.value) : null)}
            className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All months</option>
            {monthNames.map((name, index) => (
              <option key={index + 1} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="hideUncategorized"
            checked={hideUncategorized}
            onChange={(e) => setHideUncategorized(e.target.checked)}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
          />
          <label htmlFor="hideUncategorized" className="text-sm font-medium text-gray-700">
            Hide Uncategorized
          </label>
        </div>
      </div>

      <div className="space-y-6">
        {/* Spendings by Tag */}
        <div className="shadow-sm rounded-xl border border-gray-200 bg-white">
          <div className="bg-gray-50 px-4 py-3 text-xs font-bold text-gray-500 uppercase border-b rounded-t-xl">
            Spendings by Tag
          </div>
          <div className="p-4">
            <TagPieChart data={tagSpendings} />
          </div>
        </div>

        {/* Earnings by Tag */}
        <div className="shadow-sm rounded-xl border border-gray-200 bg-white">
          <div className="bg-gray-50 px-4 py-3 text-xs font-bold text-gray-500 uppercase border-b rounded-t-xl">
            Earnings by Tag
          </div>
          <div className="p-4">
            <TagPieChart data={tagEarnings} />
          </div>
        </div>

        {/* Monthly */}
        <div className="shadow-sm rounded-xl border border-gray-200 bg-white">
          <div className="bg-gray-50 px-4 py-3 text-xs font-bold text-gray-500 uppercase border-b rounded-t-xl">
            Monthly Transactions
          </div>
          <div className="p-4">
            <MonthlyBarChart
              spendings={monthlySpendings}
              earnings={monthlyEarnings}
            />
          </div>
        </div>
      </div>
    </div>
  );
}