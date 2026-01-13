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

export default function MonthlyBarChart({ title, spendings, earnings }) {
  const data = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const spending = spendings.find(d => d.month === month)?.amount || 0;
    const earning = earnings.find(d => d.month === month)?.amount || 0;
    return {
      month,
      Spendings: spending,
      Earnings: earning
    };
  });

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];


  return (
    <div className="w-full bg-white rounded-xl shadow p-4 mb-6">
      <h2 className="text-lg font-semibold mb-2">
        {title}
      </h2>

      <div className="w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" tickFormatter={(m) => monthNames[m - 1]} />
            <YAxis />
            <Tooltip formatter={(value) => value.toFixed(2)} />
            <Legend verticalAlign="top" height={36} />
            <Bar dataKey="Earnings" fill="#34d399" /> {/* green-ish */}
            <Bar dataKey="Spendings" fill="#f87171" /> {/* red-ish */}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
