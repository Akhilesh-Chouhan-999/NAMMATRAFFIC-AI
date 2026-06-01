import { motion } from 'framer-motion';

export default function ShapExplainer({ shapValues = [] }) {
  const demo = [
    { factor: 'Hour of Day', impact: 32, direction: 'positive' },
    { factor: 'Weather: Rainy', impact: 24, direction: 'positive' },
    { factor: 'Road Type: Highway', impact: 18, direction: 'positive' },
    { factor: 'Number of Lanes', impact: -14, direction: 'negative' },
    { factor: 'Temperature', impact: 10, direction: 'positive' },
    { factor: 'Large Vehicles', impact: -8, direction: 'negative' },
    { factor: 'Day of Week', impact: 6, direction: 'positive' },
  ];

  const data = shapValues.length > 0 ? shapValues : demo;
  const maxImpact = Math.max(...data.map((d) => Math.abs(d.impact)));

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">🧠</span>
        <div>
          <h3 className="text-sm font-bold text-white">AI Explanation</h3>
          <p className="text-xs text-white/40">Why this demand was predicted</p>
        </div>
      </div>

      <div className="space-y-3">
        {data.map((item, i) => {
          const isPos = item.direction === 'positive' || item.impact > 0;
          const barColor = isPos ? '#06b6d4' : '#f97316';
          const pct = (Math.abs(item.impact) / maxImpact) * 100;

          return (
            <div key={i}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-white/70">{item.factor}</span>
                <span className={`text-xs font-semibold ${isPos ? 'text-primary' : 'text-risk-high'}`}>
                  {isPos ? '+' : ''}{item.impact}%
                </span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ delay: i * 0.08, duration: 0.6, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: barColor, boxShadow: `0 0 8px ${barColor}50` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-4 mt-4 pt-3 border-t border-white/5">
        <div className="flex items-center gap-1.5 text-xs text-white/40">
          <span className="w-3 h-1 rounded bg-primary inline-block" /> Increases demand
        </div>
        <div className="flex items-center gap-1.5 text-xs text-white/40">
          <span className="w-3 h-1 rounded bg-risk-high inline-block" /> Decreases demand
        </div>
      </div>
    </div>
  );
}
