import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend
} from "recharts";

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const formatCurrency = (value) =>
  `${value.toLocaleString(undefined, { maximumFractionDigits: 2 })} $`;

export default function MonthlyBarChart({ spendings, earnings }) {
  if (!spendings?.length && !earnings?.length) {
    return (
      <div className="h-80 flex items-center justify-center text-sm text-gray-400">
        No data available
      </div>
    );
  }

  const spendingMap = Object.fromEntries(
    spendings.map(({ month, amount }) => [month, amount])
  );

  const earningMap = Object.fromEntries(
    earnings.map(({ month, amount }) => [month, amount])
  );

  const data = monthNames.map((name, i) => ({
    month: name,
    Spendings: spendingMap[i + 1] || 0,
    Earnings: earningMap[i + 1] || 0
  }));

  return (
    <div className="w-full h-80">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip formatter={formatCurrency} />
          <Legend />
          <Bar dataKey="Earnings" fill="#34d399" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Spendings" fill="#f87171" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
