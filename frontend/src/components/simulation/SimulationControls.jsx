import { useState } from 'react';
import { motion } from 'framer-motion';
import { runSimulation } from '../../api/simulation';
import toast from 'react-hot-toast';

const weatherOptions = ['Sunny', 'Rainy', 'Cloudy', 'Foggy', 'Snowy'];

function DemandGauge({ label, value, max = 100, color }) {
  const pct = Math.min((value / max) * 100, 100);
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-xs text-white/50 font-medium uppercase tracking-wider">{label}</p>
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
          <motion.circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: 'easeOut' }}
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white">{value?.toFixed ? value.toFixed(0) : value}</span>
          <span className="text-xs text-white/40">demand</span>
        </div>
      </div>
    </div>
  );
}

export default function SimulationControls({ baseline = {} }) {
  const [params, setParams] = useState({
    weather: baseline.weather || 'Sunny',
    lanes: baseline.lanes || 3,
    hasLargeVehicles: baseline.hasLargeVehicles || false,
    temperature: baseline.temperature || 28,
    hour: baseline.hour || 9,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const baselineDemand = baseline.predicted_demand || 65;

  const handleRun = async () => {
    setLoading(true);
    try {
      const res = await runSimulation({ ...baseline, ...params });
      setResult(res.data);
    } catch {
      // Demo mode fallback
      const simulated = Math.max(10, baselineDemand + (params.weather === 'Rainy' ? 20 : -10)
        + (params.lanes > 3 ? -15 : 5)
        + (params.hasLargeVehicles ? 10 : 0)
        + Math.round((params.temperature - 28) * 0.5));
      setResult({
        baseline_demand: baselineDemand,
        simulated_demand: simulated,
        delta: simulated - baselineDemand,
        insight: `With ${params.weather} weather and ${params.lanes} lanes at hour ${params.hour}:00, demand is projected to ${simulated > baselineDemand ? 'increase' : 'decrease'} by ${Math.abs(simulated - baselineDemand).toFixed(0)} units compared to baseline.`,
      });
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Controls Panel */}
      <div className="glass-card p-6">
        <h3 className="text-sm font-bold text-white/60 uppercase tracking-wider mb-4">Simulation Parameters</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Weather */}
          <div>
            <label className="block text-xs text-white/50 mb-1.5">Weather Condition</label>
            <select
              value={params.weather}
              onChange={(e) => setParams((p) => ({ ...p, weather: e.target.value }))}
              className="input-dark w-full"
            >
              {weatherOptions.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>

          {/* Number of Lanes */}
          <div>
            <label className="block text-xs text-white/50 mb-1.5">Number of Lanes: <span className="text-primary font-bold">{params.lanes}</span></label>
            <input
              type="range" min={1} max={6} value={params.lanes}
              onChange={(e) => setParams((p) => ({ ...p, lanes: +e.target.value }))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-white/30 mt-1"><span>1</span><span>6</span></div>
          </div>

          {/* Temperature */}
          <div>
            <label className="block text-xs text-white/50 mb-1.5">Temperature: <span className="text-primary font-bold">{params.temperature}°C</span></label>
            <input
              type="range" min={15} max={45} value={params.temperature}
              onChange={(e) => setParams((p) => ({ ...p, temperature: +e.target.value }))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-white/30 mt-1"><span>15°C</span><span>45°C</span></div>
          </div>

          {/* Hour */}
          <div>
            <label className="block text-xs text-white/50 mb-1.5">Hour of Day: <span className="text-primary font-bold">{params.hour}:00</span></label>
            <input
              type="range" min={0} max={23} value={params.hour}
              onChange={(e) => setParams((p) => ({ ...p, hour: +e.target.value }))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-white/30 mt-1"><span>00:00</span><span>23:00</span></div>
          </div>

          {/* Large Vehicles Toggle */}
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
            <div>
              <p className="text-sm text-white font-medium">Large Vehicles</p>
              <p className="text-xs text-white/40">Heavy trucks & buses present</p>
            </div>
            <button
              onClick={() => setParams((p) => ({ ...p, hasLargeVehicles: !p.hasLargeVehicles }))}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${params.hasLargeVehicles ? 'bg-primary' : 'bg-white/10'}`}
            >
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${params.hasLargeVehicles ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        </div>

        <motion.button
          onClick={handleRun}
          disabled={loading}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-5 btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <><span className="animate-spin">⚡</span> Running Simulation...</>
          ) : (
            <><span>⚡</span> Run Simulation</>
          )}
        </motion.button>
      </div>

      {/* Results */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <h3 className="text-sm font-bold text-white/60 uppercase tracking-wider mb-6">Simulation Results</h3>
          <div className="flex items-center justify-around flex-wrap gap-6">
            <DemandGauge label="Baseline" value={result.baseline_demand} color="#06b6d4" />
            <div className="text-center">
              <div className={`text-3xl font-bold ${result.delta > 0 ? 'text-risk-critical' : 'text-risk-low'}`}>
                {result.delta > 0 ? '↑' : '↓'} {Math.abs(result.delta).toFixed(0)}
              </div>
              <p className="text-xs text-white/40 mt-1">
                {result.delta > 0 ? '+' : ''}{((result.delta / result.baseline_demand) * 100).toFixed(1)}% change
              </p>
            </div>
            <DemandGauge
              label="Simulated"
              value={result.simulated_demand}
              color={result.delta > 0 ? '#ef4444' : '#22c55e'}
            />
          </div>
          {result.insight && (
            <div className="mt-5 p-4 bg-primary/5 border border-primary/20 rounded-xl">
              <p className="text-xs text-primary font-semibold mb-1">🤖 AI Insight</p>
              <p className="text-sm text-white/70 leading-relaxed">{result.insight}</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
