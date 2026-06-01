import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AppLayout from '../components/layout/AppLayout';
import StatCard from '../components/cards/StatCard';
import AlertCard from '../components/cards/AlertCard';
import DemandTrendChart from '../components/charts/DemandTrendChart';
import WeatherImpactChart from '../components/charts/WeatherImpactChart';
import { getDashboard, getTrends } from '../api/analytics';

const DEMO_STATS = [
  { title: 'Avg. Demand Index', value: 76, change: 8, changeType: 'up', icon: '📊', color: 'cyan', unit: '' },
  { title: 'Peak Congestion Zones', value: 12, change: 3, changeType: 'up', icon: '🚨', color: 'red', unit: '' },
  { title: 'Total Predictions Today', value: 1284, change: 15, changeType: 'up', icon: '🔮', color: 'green', unit: '' },
  { title: 'Risk Alerts Active', value: 5, change: 2, changeType: 'down', icon: '⚠️', color: 'orange', unit: '' },
];

const DEMO_TOP_ZONES = [
  { zone: 'Marathahalli', demand: 96, risk: 'Critical', trend: '↑' },
  { zone: 'Koramangala', demand: 92, risk: 'Critical', trend: '↑' },
  { zone: 'MG Road', demand: 88, risk: 'High', trend: '→' },
  { zone: 'Whitefield', demand: 85, risk: 'High', trend: '↑' },
  { zone: 'Bannerghatta Rd', demand: 78, risk: 'High', trend: '↓' },
  { zone: 'Hebbal', demand: 65, risk: 'Medium', trend: '→' },
  { zone: 'Yeshwanthpur', demand: 52, risk: 'Medium', trend: '↑' },
  { zone: 'Yelahanka', demand: 38, risk: 'Low', trend: '↓' },
];

const DEMO_ALERTS = [
  { icon: '🚨', title: 'Critical congestion: Marathahalli', message: 'Demand index 96 — immediate intervention required. Deploy officers and activate signal override.', timestamp: '2 minutes ago', riskLevel: 'Critical' },
  { icon: '⚠️', title: 'High demand: Koramangala junction', message: 'Demand index 92 — above normal threshold. Evening peak surge expected.', timestamp: '8 minutes ago', riskLevel: 'High' },
  { icon: '🌧️', title: 'Rain alert: Traffic impact predicted', message: 'Rainfall in ORR sector — historical data shows 24% demand surge. Prepare alternate routes.', timestamp: '15 minutes ago', riskLevel: 'Medium' },
];

const riskColors = { Critical: 'text-risk-critical', High: 'text-risk-high', Medium: 'text-risk-medium', Low: 'text-risk-low' };

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-white/5 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="h-72 bg-white/5 rounded-2xl" />
        <div className="h-72 bg-white/5 rounded-2xl" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(DEMO_STATS);
  const [trendData, setTrendData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [dashRes, trendRes] = await Promise.all([getDashboard(), getTrends()]);
        if (dashRes.data?.stats) setStats(dashRes.data.stats);
        if (trendRes.data?.data) setTrendData(trendRes.data.data);
      } catch {
        // Use demo data
      }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return <AppLayout><LoadingSkeleton /></AppLayout>;
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <StatCard key={i} {...stat} index={i} />
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="section-title text-base">Demand Trend — Today</h3>
                <p className="section-subtitle">Actual vs Predicted traffic demand</p>
              </div>
              <span className="text-xs text-primary bg-primary/10 px-2 py-1 rounded-lg border border-primary/20">Live</span>
            </div>
            <DemandTrendChart data={trendData} height={240} />
          </div>
          <div className="glass-card p-5">
            <div className="mb-4">
              <h3 className="section-title text-base">Weather Impact</h3>
              <p className="section-subtitle">Avg demand by weather</p>
            </div>
            <WeatherImpactChart height={240} />
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Top Zones Table */}
          <div className="lg:col-span-2 glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="section-title text-base">Top Congested Zones</h3>
                <p className="section-subtitle">Ranked by current demand index</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-white/40 text-xs">
                    <th className="text-left py-2 font-medium">Zone</th>
                    <th className="text-left py-2 font-medium">Demand</th>
                    <th className="text-left py-2 font-medium">Risk</th>
                    <th className="text-left py-2 font-medium">Trend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {DEMO_TOP_ZONES.map((z, i) => (
                    <motion.tr
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="py-2.5 text-white font-medium">
                        <span className="text-white/30 mr-2 text-xs">#{i + 1}</span>
                        {z.zone}
                      </td>
                      <td className="py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${z.demand}%`, backgroundColor: z.demand >= 90 ? '#ef4444' : z.demand >= 70 ? '#f97316' : '#06b6d4' }}
                            />
                          </div>
                          <span className="text-white/70">{z.demand}</span>
                        </div>
                      </td>
                      <td className="py-2.5">
                        <span className={`text-xs font-medium ${riskColors[z.risk]}`}>{z.risk}</span>
                      </td>
                      <td className="py-2.5 text-white/50">{z.trend}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Alerts */}
          <div className="glass-card p-5">
            <div className="mb-4">
              <h3 className="section-title text-base">Recent Alerts</h3>
              <p className="section-subtitle">Active risk notifications</p>
            </div>
            <div className="space-y-3">
              {DEMO_ALERTS.map((alert, i) => (
                <AlertCard key={i} {...alert} index={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
