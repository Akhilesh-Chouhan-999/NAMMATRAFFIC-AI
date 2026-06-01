import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

const weatherColors = {
  Sunny: '#eab308',
  Rainy: '#3b82f6',
  Cloudy: '#9ca3af',
  Foggy: '#a78bfa',
  Snowy: '#e0f2fe',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 border border-white/10">
        <p className="text-xs text-white/60 mb-1">{label}</p>
        <p className="text-sm font-semibold text-white">
          Avg Demand: <span style={{ color: payload[0]?.color }}>{payload[0]?.value?.toFixed(1)}</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function WeatherImpactChart({ data = [], height = 240 }) {
  const chartData = data.length > 0 ? data : [
    { weather: 'Sunny', demand: 72 },
    { weather: 'Cloudy', demand: 65 },
    { weather: 'Rainy', demand: 88 },
    { weather: 'Foggy', demand: 79 },
    { weather: 'Snowy', demand: 91 },
  ];

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="weather"
          tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="demand" radius={[6, 6, 0, 0]}>
          {chartData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={weatherColors[entry.weather] || '#06b6d4'}
              fillOpacity={0.85}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
