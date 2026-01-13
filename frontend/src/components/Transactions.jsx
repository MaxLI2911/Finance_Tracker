import { useEffect, useState } from "react";
import { getSpendingsByTag, getEarningsByTag, getMonthlySpendings, getMonthlyEarnings } from "../api";
import MonthlyBarChart from "./MonthlyBarChart";
import TagPieChart from "./TagPieChart";
import CSVImport from './CSVImport';
import SpendingLineChart from "./SpendingLineChart";

export default function Transactions({ token }) {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1; // JavaScript months are 0-indexed

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(null); // null = all months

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
  }, [token, selectedYear, selectedMonth]);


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
      <h2 className="text-xl font-semibold mb-2">Transactions</h2>
      {/* <pre className="bg-gray-100 p-4 rounded">
        {JSON.stringify(monthlySpendings, null, 2)}
      </pre> */}
      <CSVImport
        token={token}
        onImportSuccess={handleImportSuccess}
      />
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
      </div>

      <TagPieChart title="Spendings by Tag" data={tagSpendings}/>
      <TagPieChart title="Earnings by Tag" data={tagEarnings}/>
      <MonthlyBarChart title="Monthly Spendings" data={monthlySpendings}/>
      <MonthlyBarChart title="Monthly Earnings" data={monthlyEarnings}/>
    </div>
  );
}
