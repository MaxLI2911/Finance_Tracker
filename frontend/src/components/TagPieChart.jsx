import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

const COLORS = [
  "#3b82f6",
  "#22c55e",
  "#f97316",
  "#ef4444",
  "#a855f7",
  "#FFEA00",
  "#964B00",
  "#ff0090"
];

const COLOR_UNCATEGORIZED = "#A9A9A9";

function assignColors(data) {
  // Filter out uncategorized tags
  const categorizedTags = data.filter(tag => tag.tagName != 'Uncategorized');

  // Create a stable mapping from tagId → color
  const tagIdToColor = {};
  categorizedTags.forEach((tag, index) => {
    tagIdToColor[tag.tagId] = COLORS[index % COLORS.length];
  });

  // Map the data to include color
  return data.map(tag => ({
    ...tag,
    color: tag.tagName != 'Uncategorized' ? tagIdToColor[tag.tagId] : COLOR_UNCATEGORIZED
  }));
}

const formatCurrency = (value) =>
  `${value.toLocaleString(undefined, { maximumFractionDigits: 2 })} PLN`;

export default function TagPieChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-80 flex items-center justify-center text-sm text-gray-400">
        No data available
      </div>
    );
  }

  data = assignColors(data);

  return (
    <div className="w-full h-80">
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            dataKey="amount"
            nameKey="tagName"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
            isAnimationActive
          >
            {data.map((tag, index) => (
              <Cell
                key={index}
                fill={tag.color}
                stroke="#fff"
                strokeWidth={1}
              />
            ))}
          </Pie>

          <Tooltip
            formatter={(value, _, { payload }) =>
              [formatCurrency(value), payload.tagName]
            }
          />

          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            formatter={(value) => (
              <span className="text-sm text-gray-700">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
