export default function Dashboard({
  byTag,
  byMonth,
  timeline
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <SpendingPieChart data={byTag} />
      <MonthlyBarChart data={byMonth} />
      <div className="md:col-span-2">
        <SpendingLineChart data={timeline} />
      </div>
    </div>
  );
}