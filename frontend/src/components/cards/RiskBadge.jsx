const riskConfig = {
  Low: { dot: 'bg-risk-low', text: 'text-risk-low', bg: 'bg-risk-low/10', border: 'border-risk-low/30' },
  Medium: { dot: 'bg-risk-medium', text: 'text-risk-medium', bg: 'bg-risk-medium/10', border: 'border-risk-medium/30' },
  High: { dot: 'bg-risk-high', text: 'text-risk-high', bg: 'bg-risk-high/10', border: 'border-risk-high/30' },
  Critical: { dot: 'bg-risk-critical', text: 'text-risk-critical', bg: 'bg-risk-critical/10', border: 'border-risk-critical/30' },
};

export default function RiskBadge({ level = 'Low', className = '' }) {
  const cfg = riskConfig[level] || riskConfig.Low;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border
        ${cfg.bg} ${cfg.text} ${cfg.border} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} animate-pulse`} />
      {level}
    </span>
  );
}
