import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 border border-primary/20">
        <p className="text-xs text-white/60 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>
            {p.name}: {p.value?.toFixed ? p.value.toFixed(1) : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function DemandTrendChart({ data = [], height = 280 }) {
  const chartData = data.length > 0 ? data : [
    { time: '00:00', demand: 42, predicted: 45 },
    { time: '03:00', demand: 28, predicted: 30 },
    { time: '06:00', demand: 65, predicted: 68 },
    { time: '09:00', demand: 95, predicted: 92 },
    { time: '12:00', demand: 78, predicted: 80 },
    { time: '15:00', demand: 82, predicted: 85 },
    { time: '18:00', demand: 98, predicted: 96 },
    { time: '21:00', demand: 60, predicted: 62 },
    { time: '23:59', demand: 40, predicted: 38 },
  ];

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="predictedGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="time"
          tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="demand"
          name="Actual Demand"
          stroke="#06b6d4"
          strokeWidth={2}
          fill="url(#demandGrad)"
          dot={false}
        />
        <Area
          type="monotone"
          dataKey="predicted"
          name="Predicted"
          stroke="#22c55e"
          strokeWidth={2}
          strokeDasharray="5 5"
          fill="url(#predictedGrad)"
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
