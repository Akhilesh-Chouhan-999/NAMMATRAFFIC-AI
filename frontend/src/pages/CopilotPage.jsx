import { motion } from 'framer-motion';
import AppLayout from '../components/layout/AppLayout';
import CopilotChat from '../components/copilot/CopilotChat';

const CITY_STATS = [
  { label: 'Active Zones', value: '200+', icon: '🗺️', color: 'text-primary' },
  { label: 'Critical Right Now', value: '2', icon: '🚨', color: 'text-risk-critical' },
  { label: 'Avg Demand', value: '74', icon: '📊', color: 'text-risk-high' },
  { label: 'Model Accuracy', value: '94%', icon: '🎯', color: 'text-risk-low' },
];

export default function CopilotPage() {
  return (
    <AppLayout>
      <div className="flex gap-4 h-[calc(100vh-7rem)]">
        {/* Chat - takes most space */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 min-h-0"
        >
          <CopilotChat />
        </motion.div>

        {/* Right context panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="w-64 shrink-0 space-y-4"
        >
          {/* AI Badge */}
          <div className="glass-card p-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-4xl mx-auto mb-3">
              🤖
            </div>
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <span className="w-2 h-2 rounded-full bg-risk-low animate-pulse" />
              <span className="text-xs font-medium text-risk-low">AI Online</span>
            </div>
            <p className="text-sm font-bold text-white">Traffic Copilot</p>
            <p className="text-xs text-white/40 mt-0.5">Gemini Pro · v2.0</p>
          </div>

          {/* Current City Stats */}
          <div className="glass-card p-4">
            <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider mb-3">City Status</h3>
            <div className="space-y-3">
              {CITY_STATS.map((s, i) => (
                <div key={i} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span>{s.icon}</span>
                    <span className="text-xs text-white/50">{s.label}</span>
                  </div>
                  <span className={`text-sm font-bold ${s.color}`}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Capabilities */}
          <div className="glass-card p-4">
            <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider mb-3">AI Capabilities</h3>
            <div className="space-y-2">
              {[
                'Zone congestion analysis',
                'Demand forecasting',
                'Weather impact assessment',
                'Route recommendations',
                'Historical pattern analysis',
                'Risk level explanation',
              ].map((cap, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-white/50">
                  <span className="text-primary">✓</span>
                  {cap}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
