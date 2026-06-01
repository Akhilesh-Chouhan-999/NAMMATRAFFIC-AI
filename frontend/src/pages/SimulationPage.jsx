import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AppLayout from '../components/layout/AppLayout';
import SimulationControls from '../components/simulation/SimulationControls';
import { getSimulations } from '../api/simulation';

export default function SimulationPage() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    getSimulations()
      .then((res) => setHistory(res.data?.simulations || res.data || []))
      .catch(() => {});
  }, []);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-risk-high/10 border border-risk-high/30 flex items-center justify-center text-xl">⚡</div>
          <div>
            <h2 className="section-title">What-If Simulation Engine</h2>
            <p className="section-subtitle">Explore alternate traffic scenarios by changing parameters</p>
          </div>
        </motion.div>

        {/* Info Banner */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-start gap-3 p-4 bg-primary/5 border border-primary/20 rounded-xl"
        >
          <span className="text-xl">💡</span>
          <div>
            <p className="text-sm text-white font-medium">How to use the simulation</p>
            <p className="text-xs text-white/50 mt-0.5">
              Adjust the parameters below to explore how changes in weather, road configuration, or time of day affect traffic demand. 
              The AI engine will compute the delta and provide actionable insights.
            </p>
          </div>
        </motion.div>

        {/* Simulation Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <SimulationControls baseline={{ predicted_demand: 65, weather: 'Sunny', lanes: 3, hour: 9, temperature: 28 }} />
        </motion.div>

        {/* Simulation History */}
        {history.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-5"
          >
            <h3 className="section-title text-base mb-4">Past Simulations</h3>
            <div className="space-y-2">
              {history.map((sim, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                  <div className="text-sm text-white/70">
                    {sim.params?.weather || 'Sunny'} · {sim.params?.lanes || 3} lanes · {sim.params?.hour || 9}:00
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-white">
                      {sim.baseline_demand} → <span className={sim.delta > 0 ? 'text-risk-critical' : 'text-risk-low'}>{sim.simulated_demand}</span>
                    </span>
                    <span className={`text-xs font-semibold ${sim.delta > 0 ? 'text-risk-critical' : 'text-risk-low'}`}>
                      {sim.delta > 0 ? '+' : ''}{sim.delta?.toFixed(0)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
