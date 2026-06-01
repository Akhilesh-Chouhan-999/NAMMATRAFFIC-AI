import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AppLayout from '../components/layout/AppLayout';
import BengaluruMap from '../components/map/BengaluruMap';
import { getHeatmapData } from '../api/analytics';

export default function HeatmapPage() {
  const [day, setDay] = useState(1);
  const [hour, setHour] = useState(9);
  const [heatmapData, setHeatmapData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ total: 0, critical: 0, avgDemand: 0 });

  const loadHeatmap = async () => {
    setLoading(true);
    try {
      const res = await getHeatmapData({ day, hour });
      const data = res.data?.data || res.data || [];
      setHeatmapData(data);
      const critical = data.filter((d) => d.risk_level === 'Critical').length;
      const avg = data.reduce((s, d) => s + (d.predicted_demand || 0), 0) / (data.length || 1);
      setStats({ total: data.length, critical, avgDemand: Math.round(avg) });
    } catch {
      // Use demo data from the map component
      setStats({ total: 10, critical: 2, avgDemand: 67 });
    }
    setLoading(false);
  };

  useEffect(() => {
    loadHeatmap();
  }, []);

  return (
    <AppLayout>
      <div className="flex gap-4 h-[calc(100vh-7rem)]">
        {/* Left Sidebar Controls */}
        <div className="w-64 shrink-0 space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-4 space-y-4"
          >
            <div>
              <h3 className="text-sm font-bold text-white mb-3">Filter Controls</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-white/50 mb-1">Day: <span className="text-primary font-bold">{day}</span></label>
                  <input type="range" min={1} max={100} value={day}
                    onChange={(e) => setDay(+e.target.value)}
                    className="w-full accent-primary" />
                </div>
                <div>
                  <label className="block text-xs text-white/50 mb-1">Hour: <span className="text-primary font-bold">{hour}:00</span></label>
                  <input type="range" min={0} max={23} value={hour}
                    onChange={(e) => setHour(+e.target.value)}
                    className="w-full accent-primary" />
                </div>
              </div>
            </div>
            <button
              onClick={loadHeatmap}
              disabled={loading}
              className="btn-primary w-full text-sm disabled:opacity-50"
            >
              {loading ? '⏳ Loading...' : '🗺️ Load Heatmap'}
            </button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-4 space-y-3"
          >
            <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider">Zone Stats</h3>
            {[
              { label: 'Total Zones', value: stats.total || 10, color: 'text-primary' },
              { label: 'Critical Zones', value: stats.critical || 2, color: 'text-risk-critical' },
              { label: 'Avg Demand', value: stats.avgDemand || 67, color: 'text-risk-high' },
            ].map((s, i) => (
              <div key={i} className="flex justify-between items-center">
                <span className="text-xs text-white/50">{s.label}</span>
                <span className={`text-lg font-bold ${s.color}`}>{s.value}</span>
              </div>
            ))}
          </motion.div>

          {/* Legend */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-4"
          >
            <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider mb-3">Risk Legend</h3>
            <div className="space-y-2">
              {[
                { level: 'Critical', color: '#ef4444', range: '≥ 90' },
                { level: 'High', color: '#f97316', range: '70 – 89' },
                { level: 'Medium', color: '#eab308', range: '50 – 69' },
                { level: 'Low', color: '#22c55e', range: '< 50' },
              ].map((r) => (
                <div key={r.level} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: r.color }} />
                    <span className="text-xs text-white/70">{r.level}</span>
                  </div>
                  <span className="text-xs text-white/30">{r.range}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Map */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 relative"
        >
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-dark-900/50 rounded-2xl backdrop-blur-sm">
              <div className="text-center">
                <div className="text-4xl animate-spin mb-2">🗺️</div>
                <p className="text-white/60">Loading heatmap data...</p>
              </div>
            </div>
          )}
          <BengaluruMap heatmapData={heatmapData} />
        </motion.div>
      </div>
    </AppLayout>
  );
}
