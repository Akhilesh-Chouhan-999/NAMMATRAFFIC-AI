import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

function useCountUp(target, duration = 1500) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setValue(target);
        clearInterval(timer);
      } else {
        setValue(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return value;
}

const colorMap = {
  cyan: { border: 'border-primary/30', glow: 'shadow-primary/20', text: 'text-primary', bg: 'bg-primary/10' },
  green: { border: 'border-risk-low/30', glow: 'shadow-risk-low/20', text: 'text-risk-low', bg: 'bg-risk-low/10' },
  orange: { border: 'border-risk-high/30', glow: 'shadow-risk-high/20', text: 'text-risk-high', bg: 'bg-risk-high/10' },
  red: { border: 'border-risk-critical/30', glow: 'shadow-risk-critical/20', text: 'text-risk-critical', bg: 'bg-risk-critical/10' },
  yellow: { border: 'border-risk-medium/30', glow: 'shadow-risk-medium/20', text: 'text-risk-medium', bg: 'bg-risk-medium/10' },
};

export default function StatCard({ title, value, change, changeType = 'neutral', icon, color = 'cyan', unit = '', index = 0 }) {
  const numericValue = parseFloat(value) || 0;
  const animated = useCountUp(numericValue);
  const c = colorMap[color] || colorMap.cyan;

  const changeColors = {
    up: 'text-risk-low',
    down: 'text-risk-critical',
    neutral: 'text-white/40',
  };
  const changeIcons = { up: '↑', down: '↓', neutral: '→' };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className={`glass-card border ${c.border} p-5 hover:shadow-lg hover:${c.glow} transition-all duration-300 relative overflow-hidden`}
    >
      {/* Background glow blob */}
      <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full ${c.bg} blur-2xl opacity-50`} />

      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center text-xl`}>
          {icon}
        </div>
        {change !== undefined && (
          <span className={`text-xs font-medium flex items-center gap-0.5 ${changeColors[changeType]}`}>
            {changeIcons[changeType]} {Math.abs(change)}%
          </span>
        )}
      </div>

      <div className="space-y-0.5">
        <p className={`text-2xl font-bold ${c.text}`}>
          {numericValue > 0 ? animated : value}
          {unit && <span className="text-sm font-normal text-white/40 ml-1">{unit}</span>}
        </p>
        <p className="text-sm text-white/50">{title}</p>
      </div>
    </motion.div>
  );
}
