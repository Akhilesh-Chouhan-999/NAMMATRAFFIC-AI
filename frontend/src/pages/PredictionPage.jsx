import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AppLayout from '../components/layout/AppLayout';
import ShapExplainer from '../components/prediction/ShapExplainer';
import RecommendationPanel from '../components/prediction/RecommendationPanel';
import RiskBadge from '../components/cards/RiskBadge';
import { predict, getPredictions } from '../api/predictions';
import toast from 'react-hot-toast';

const ROAD_TYPES = ['Highway', 'Arterial', 'Collector', 'Local', 'Expressway', 'Ring Road'];
const WEATHER_OPTIONS = ['Sunny', 'Rainy', 'Cloudy', 'Foggy', 'Snowy'];
const GEOHASH_SAMPLES = ['tdr1u3', 'tdr1u4', 'tdr1v2', 'tdr1v5', 'tdr1w0', 'tdr1x1'];

const DEFAULT_FORM = {
  geohash: 'tdr1u3',
  day: 1,
  timestamp: 9,
  road_type: 'Arterial',
  num_lanes: 3,
  has_large_vehicles: false,
  has_landmarks: true,
  temperature: 28,
  weather_condition: 'Sunny',
};

function DemandGauge({ value, max = 100 }) {
  const pct = Math.min((value / max) * 100, 100);
  const color = value >= 90 ? '#ef4444' : value >= 70 ? '#f97316' : value >= 50 ? '#eab308' : '#22c55e';
  const circumference = 2 * Math.PI * 60;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r="60" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
          <motion.circle
            cx="70" cy="70" r="60"
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{ filter: `drop-shadow(0 0 8px ${color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="text-5xl font-black text-white"
          >
            {value}
          </motion.span>
          <span className="text-xs text-white/40 mt-1">demand index</span>
        </div>
      </div>
    </div>
  );
}

export default function PredictionPage() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPredictions({ limit: 10 })
      .then((res) => setHistory(res.data?.predictions || res.data || []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await predict(form);
      setResult(res.data);
      setHistory((prev) => [res.data, ...prev.slice(0, 9)]);
      toast.success('Prediction complete!');
    } catch {
      // Demo fallback
      const demand = Math.round(
        40 + (form.weather_condition === 'Rainy' ? 20 : 0)
        + (form.timestamp >= 8 && form.timestamp <= 10 ? 30 : 0)
        + (form.timestamp >= 17 && form.timestamp <= 19 ? 25 : 0)
        + Math.random() * 20
      );
      const riskLevel = demand >= 90 ? 'Critical' : demand >= 70 ? 'High' : demand >= 50 ? 'Medium' : 'Low';
      const demoResult = { predicted_demand: demand, risk_level: riskLevel, geohash: form.geohash };
      setResult(demoResult);
      setHistory((prev) => [{ ...demoResult, created_at: new Date().toISOString() }, ...prev.slice(0, 9)]);
      toast.success('Prediction complete (demo mode)');
    }
    setLoading(false);
  };

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const riskColors = { Critical: '#ef4444', High: '#f97316', Medium: '#eab308', Low: '#22c55e' };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Left Panel: Form */}
          <div className="glass-card p-6">
            <div className="mb-5">
              <h2 className="section-title">Traffic Demand Prediction</h2>
              <p className="section-subtitle">Enter parameters to predict demand with AI</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Geohash */}
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Geohash Zone</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.geohash}
                    onChange={(e) => setField('geohash', e.target.value)}
                    className="input-dark flex-1"
                    placeholder="e.g. tdr1u3"
                  />
                  <select
                    onChange={(e) => setField('geohash', e.target.value)}
                    className="input-dark text-xs"
                    value=""
                  >
                    <option value="" disabled>Quick pick</option>
                    {GEOHASH_SAMPLES.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Day */}
                <div>
                  <label className="block text-xs text-white/50 mb-1.5">Day (1-100)</label>
                  <input type="number" min={1} max={100} value={form.day}
                    onChange={(e) => setField('day', +e.target.value)}
                    className="input-dark w-full" />
                </div>
                {/* Hour */}
                <div>
                  <label className="block text-xs text-white/50 mb-1.5">Hour (0-23)</label>
                  <input type="number" min={0} max={23} value={form.timestamp}
                    onChange={(e) => setField('timestamp', +e.target.value)}
                    className="input-dark w-full" />
                </div>
              </div>

              {/* Road Type */}
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Road Type</label>
                <select value={form.road_type} onChange={(e) => setField('road_type', e.target.value)} className="input-dark w-full">
                  {ROAD_TYPES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>

              {/* Weather */}
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Weather Condition</label>
                <select value={form.weather_condition} onChange={(e) => setField('weather_condition', e.target.value)} className="input-dark w-full">
                  {WEATHER_OPTIONS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>

              {/* Lanes */}
              <div>
                <label className="block text-xs text-white/50 mb-1.5">
                  Number of Lanes: <span className="text-primary font-bold">{form.num_lanes}</span>
                </label>
                <input type="range" min={1} max={6} value={form.num_lanes}
                  onChange={(e) => setField('num_lanes', +e.target.value)}
                  className="w-full accent-primary" />
              </div>

              {/* Temperature */}
              <div>
                <label className="block text-xs text-white/50 mb-1.5">
                  Temperature: <span className="text-primary font-bold">{form.temperature}°C</span>
                </label>
                <input type="range" min={15} max={45} value={form.temperature}
                  onChange={(e) => setField('temperature', +e.target.value)}
                  className="w-full accent-primary" />
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'has_large_vehicles', label: 'Large Vehicles' },
                  { key: 'has_landmarks', label: 'Near Landmarks' },
                ].map(({ key, label }) => (
                  <button
                    type="button" key={key}
                    onClick={() => setField(key, !form[key])}
                    className={`flex items-center gap-2 p-3 rounded-xl border transition-all text-sm ${
                      form[key]
                        ? 'bg-primary/10 border-primary/30 text-primary'
                        : 'bg-white/5 border-white/10 text-white/50'
                    }`}
                  >
                    <span>{form[key] ? '✓' : '○'}</span>
                    {label}
                  </button>
                ))}
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="btn-primary w-full py-3 disabled:opacity-50"
              >
                {loading ? '⏳ Predicting...' : '🔮 Generate Prediction'}
              </motion.button>
            </form>
          </div>

          {/* Right Panel: Results */}
          <div className="space-y-4">
            <AnimatePresence>
              {result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  {/* Demand Gauge Card */}
                  <div className="glass-card p-6 text-center">
                    <p className="text-xs text-white/40 uppercase tracking-wider mb-4">Predicted Demand Index</p>
                    <DemandGauge value={result.predicted_demand} />
                    <div className="mt-4 flex items-center justify-center gap-3">
                      <RiskBadge level={result.risk_level} />
                      <span className="text-xs text-white/40">Geohash: <code className="text-primary">{result.geohash}</code></span>
                    </div>
                  </div>
                  <ShapExplainer shapValues={result.shap_values || []} />
                  <RecommendationPanel riskLevel={result.risk_level} recommendations={result.recommendations || []} />
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  className="glass-card p-12 text-center flex flex-col items-center justify-center min-h-[400px]"
                >
                  <span className="text-6xl mb-4">🔮</span>
                  <p className="text-white/40 text-lg font-medium mb-2">Ready to Predict</p>
                  <p className="text-white/25 text-sm">Fill in the form and click Generate Prediction</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* History Table */}
        {history.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-5"
          >
            <h3 className="section-title text-base mb-4">Prediction History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-white/40 text-xs border-b border-white/5">
                    <th className="text-left py-2 font-medium">Geohash</th>
                    <th className="text-left py-2 font-medium">Demand</th>
                    <th className="text-left py-2 font-medium">Risk</th>
                    <th className="text-left py-2 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {history.map((p, i) => (
                    <tr key={i} className="hover:bg-white/5 transition-colors">
                      <td className="py-2.5 text-primary font-mono text-xs">{p.geohash}</td>
                      <td className="py-2.5 text-white font-bold">{p.predicted_demand}</td>
                      <td className="py-2.5"><RiskBadge level={p.risk_level} /></td>
                      <td className="py-2.5 text-white/30 text-xs">
                        {p.created_at ? new Date(p.created_at).toLocaleTimeString() : 'Just now'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
