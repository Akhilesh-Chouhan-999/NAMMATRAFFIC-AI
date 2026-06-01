import { motion } from 'framer-motion';
import RiskBadge from '../cards/RiskBadge';

const riskRecommendations = {
  Low: {
    color: 'text-risk-low',
    bg: 'bg-risk-low/5',
    border: 'border-risk-low/20',
    actions: [
      'Maintain standard signal timing',
      'No immediate intervention required',
      'Monitor for trend changes',
    ],
  },
  Medium: {
    color: 'text-risk-medium',
    bg: 'bg-risk-medium/5',
    border: 'border-risk-medium/20',
    actions: [
      'Activate adaptive signal control',
      'Deploy 1-2 traffic officers at key intersections',
      'Alert nearby zone controllers',
      'Consider minor route diversions',
    ],
  },
  High: {
    color: 'text-risk-high',
    bg: 'bg-risk-high/5',
    border: 'border-risk-high/20',
    actions: [
      'Immediately activate congestion management protocols',
      'Deploy traffic officers across all major junctions',
      'Activate variable message signs with alternate routes',
      'Coordinate with public transport for surge capacity',
      'Alert emergency services for standby',
    ],
  },
  Critical: {
    color: 'text-risk-critical',
    bg: 'bg-risk-critical/5',
    border: 'border-risk-critical/20',
    actions: [
      '🚨 CRITICAL — Activate emergency traffic protocols NOW',
      'Close non-essential access to the zone',
      'Deploy all available traffic officers',
      'Coordinate police for emergency vehicle priority lanes',
      'Activate public announcement system',
      'Consider contraflow on key arterials',
    ],
  },
};

export default function RecommendationPanel({ riskLevel = 'Medium', recommendations = [], relief }) {
  const cfg = riskRecommendations[riskLevel] || riskRecommendations.Medium;
  const items = recommendations.length > 0 ? recommendations : cfg.actions;

  return (
    <div className={`glass-card p-5 border ${cfg.border} ${cfg.bg}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">📋</span>
          <div>
            <h3 className="text-sm font-bold text-white">Recommendations</h3>
            <p className="text-xs text-white/40">AI-suggested interventions</p>
          </div>
        </div>
        <RiskBadge level={riskLevel} />
      </div>

      <div className="space-y-2">
        {items.map((action, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            className="flex items-start gap-2.5"
          >
            <span className={`mt-0.5 text-sm ${cfg.color}`}>
              {riskLevel === 'Critical' && i === 0 ? '🚨' : '✓'}
            </span>
            <span className="text-sm text-white/70 leading-relaxed">{action}</span>
          </motion.div>
        ))}
      </div>

      {relief && (
        <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-2">
          <span className="text-xs text-white/40">Estimated relief if implemented:</span>
          <span className="text-sm font-bold text-risk-low">↓ {relief}% demand</span>
        </div>
      )}
    </div>
  );
}
