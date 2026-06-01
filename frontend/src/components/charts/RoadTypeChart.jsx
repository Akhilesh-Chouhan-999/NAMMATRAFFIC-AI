import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip,
} from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 border border-white/10">
        <p className="text-sm font-semibold text-primary">{payload[0]?.payload?.road}</p>
        <p className="text-xs text-white/60">Demand: {payload[0]?.value?.toFixed(1)}</p>
      </div>
    );
  }
  return null;
};

export default function RoadTypeChart({ data = [], height = 240 }) {
  const chartData = data.length > 0 ? data : [
    { road: 'Highway', demand: 90 },
    { road: 'Arterial', demand: 75 },
    { road: 'Collector', demand: 60 },
    { road: 'Local', demand: 45 },
    { road: 'Expressway', demand: 85 },
    { road: 'Ring Road', demand: 70 },
  ];

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
        <PolarGrid stroke="rgba(255,255,255,0.08)" />
        <PolarAngleAxis
          dataKey="road"
          tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Radar
          name="Demand"
          dataKey="demand"
          stroke="#06b6d4"
          fill="#06b6d4"
          fillOpacity={0.15}
          strokeWidth={2}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
