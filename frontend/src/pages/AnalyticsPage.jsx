import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AppLayout from '../components/layout/AppLayout';
import DemandTrendChart from '../components/charts/DemandTrendChart';
import WeatherImpactChart from '../components/charts/WeatherImpactChart';
import RoadTypeChart from '../components/charts/RoadTypeChart';
import { getTrends, getWeatherImpact, getRoadTypeImpact, getTopZones } from '../api/analytics';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

const DEMO_TOP_ZONES = [
  { zone: 'Marathahalli', demand: 96 },
  { zone: 'Koramangala', demand: 92 },
  { zone: 'MG Road', demand: 88 },
  { zone: 'Whitefield', demand: 85 },
  { zone: 'Bannerghatta Rd', demand: 78 },
  { zone: 'Hebbal', demand: 65 },
  { zone: 'Yeshwanthpur', demand: 52 },
];

function TopZonesChart({ data }) {
  const colors = ['#ef4444', '#ef4444', '#f97316', '#f97316', '#eab308', '#06b6d4', '#22c55e'];
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 10, left: 60, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
        <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
        <YAxis type="category" dataKey="zone" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: '#0d1526', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff' }}
          cursor={{ fill: 'rgba(255,255,255,0.03)' }}
        />
        <Bar dataKey="demand" radius={[0, 6, 6, 0]}>
          {data.map((_, i) => <Cell key={i} fill={colors[i] || '#06b6d4'} fillOpacity={0.85} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function AnalyticsPage() {
  const [trendData, setTrendData] = useState([]);
  const [weatherData, setWeatherData] = useState([]);
  const [roadData, setRoadData] = useState([]);
  const [topZones, setTopZones] = useState(DEMO_TOP_ZONES);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ roadType: 'All', weather: 'All' });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [t, w, r, z] = await Promise.all([
          getTrends(), getWeatherImpact(), getRoadTypeImpact(), getTopZones(),
        ]);
        if (t.data?.data) setTrendData(t.data.data);
        if (w.data?.data) setWeatherData(w.data.data);
        if (r.data?.data) setRoadData(r.data.data);
        if (z.data?.data) setTopZones(z.data.data);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-3 flex-wrap"
        >
          <select
            value={filters.roadType}
            onChange={(e) => setFilters((f) => ({ ...f, roadType: e.target.value }))}
            className="input-dark text-sm"
          >
            {['All', 'Highway', 'Arterial', 'Collector', 'Local'].map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <select
            value={filters.weather}
            onChange={(e) => setFilters((f) => ({ ...f, weather: e.target.value }))}
            className="input-dark text-sm"
          >
            {['All', 'Sunny', 'Rainy', 'Cloudy', 'Foggy'].map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
          <button className="btn-ghost text-sm px-4 py-2">Apply Filters</button>
        </motion.div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Avg Daily Demand', value: '74.2', icon: '📊', color: 'text-primary' },
            { label: 'Peak Hour Demand', value: '96.1', icon: '🔺', color: 'text-risk-critical' },
            { label: 'Weather Sensitivity', value: '+24%', icon: '🌧️', color: 'text-blue-400' },
            { label: 'Model Accuracy', value: '94.3%', icon: '🎯', color: 'text-risk-low' },
          ].map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-card p-4"
            >
              <p className="text-xl mb-2">{s.icon}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-white/40">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Trend Chart */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-5"
        >
          <div className="mb-4">
            <h3 className="section-title text-base">Hourly Demand Trend</h3>
            <p className="section-subtitle">Actual vs. AI predicted demand throughout the day</p>
          </div>
          <DemandTrendChart data={trendData} height={260} />
        </motion.div>

        {/* Bottom Charts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass-card p-5">
            <div className="mb-4">
              <h3 className="section-title text-base">Weather Impact</h3>
              <p className="section-subtitle">Demand by weather condition</p>
            </div>
            <WeatherImpactChart data={weatherData} height={220} />
          </div>
          <div className="glass-card p-5">
            <div className="mb-4">
              <h3 className="section-title text-base">Road Type Profile</h3>
              <p className="section-subtitle">Demand distribution by road class</p>
            </div>
            <RoadTypeChart data={roadData} height={220} />
          </div>
          <div className="glass-card p-5">
            <div className="mb-4">
              <h3 className="section-title text-base">Top Congested Zones</h3>
              <p className="section-subtitle">Highest demand locations</p>
            </div>
            <TopZonesChart data={topZones} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
