import { motion } from 'framer-motion';
import RiskBadge from './RiskBadge';

const riskBorderMap = {
  Low: 'border-l-risk-low',
  Medium: 'border-l-risk-medium',
  High: 'border-l-risk-high',
  Critical: 'border-l-risk-critical',
};

export default function AlertCard({ icon = '⚠️', title, message, timestamp, riskLevel = 'Medium', index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      className={`glass-card border-l-2 ${riskBorderMap[riskLevel] || 'border-l-primary'} p-4 hover:bg-white/10 transition-all duration-200`}
    >
      <div className="flex items-start gap-3">
        <span className="text-xl mt-0.5">{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-sm font-semibold text-white truncate">{title}</p>
            <RiskBadge level={riskLevel} />
          </div>
          <p className="text-xs text-white/50 leading-relaxed">{message}</p>
          {timestamp && (
            <p className="text-xs text-white/30 mt-1.5">{timestamp}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
