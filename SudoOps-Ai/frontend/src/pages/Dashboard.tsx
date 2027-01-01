export default function Dashboard() {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-6">Dashboard</h2>
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Active Agents', value: '12' },
          { label: 'Pipelines Running', value: '5' },
          { label: 'Tasks Completed', value: '348' },
          { label: 'Alerts', value: '2' },
        ].map((stat) => (
          <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <p className="text-3xl font-bold text-indigo-400">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
