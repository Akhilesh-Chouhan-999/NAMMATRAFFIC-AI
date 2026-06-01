import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AppLayout from '../components/layout/AppLayout';
import { generateReport, getReports, downloadReport } from '../api/reports';
import toast from 'react-hot-toast';

const DEMO_REPORTS = [
  { id: 1, title: 'Daily Traffic Summary — May 31, 2026', type: 'Daily', created_at: '2026-05-31T18:00:00Z', size: '2.3 MB' },
  { id: 2, title: 'Weekly Congestion Analysis — Week 22', type: 'Weekly', created_at: '2026-05-25T10:00:00Z', size: '8.1 MB' },
  { id: 3, title: 'Koramangala Zone Report', type: 'Zone', created_at: '2026-05-24T15:30:00Z', size: '1.7 MB' },
  { id: 4, title: 'Rain Impact Study — May 2026', type: 'Custom', created_at: '2026-05-20T09:00:00Z', size: '4.2 MB' },
];

const REPORT_TYPES = ['Daily', 'Weekly', 'Zone', 'Custom'];
const typeColors = { Daily: 'text-primary', Weekly: 'text-risk-low', Zone: 'text-risk-high', Custom: 'text-risk-medium' };
const typeBg = { Daily: 'bg-primary/10', Weekly: 'bg-risk-low/10', Zone: 'bg-risk-high/10', Custom: 'bg-risk-medium/10' };

export default function ReportsPage() {
  const [reports, setReports] = useState(DEMO_REPORTS);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState({ title: '', type: 'Daily', zone: '' });

  useEffect(() => {
    getReports()
      .then((res) => {
        if (res.data?.reports?.length) setReports(res.data.reports);
      })
      .catch(() => {});
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await generateReport(form);
      const newReport = res.data?.report || {
        id: Date.now(),
        title: form.title || `${form.type} Report — ${new Date().toLocaleDateString()}`,
        type: form.type,
        created_at: new Date().toISOString(),
        size: '1.5 MB',
      };
      setReports((prev) => [newReport, ...prev]);
      toast.success('Report generated successfully!');
      setForm({ title: '', type: 'Daily', zone: '' });
    } catch {
      toast.error('Report generation failed (backend not connected)');
    }
    setGenerating(false);
  };

  const handleDownload = async (report) => {
    try {
      const res = await downloadReport(report.id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.title}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Report downloaded!');
    } catch {
      toast.error('Download not available in demo mode');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Generate Report Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6"
          >
            <div className="mb-5">
              <h3 className="section-title text-base">Generate Report</h3>
              <p className="section-subtitle">Create traffic intelligence reports</p>
            </div>
            <form onSubmit={handleGenerate} className="space-y-3">
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Report Title</label>
                <input
                  type="text"
                  placeholder="e.g. Daily Summary — June 1"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="input-dark w-full"
                />
              </div>
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Report Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                  className="input-dark w-full"
                >
                  {REPORT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              {form.type === 'Zone' && (
                <div>
                  <label className="block text-xs text-white/50 mb-1.5">Zone / Area</label>
                  <input
                    type="text"
                    placeholder="e.g. Koramangala"
                    value={form.zone}
                    onChange={(e) => setForm((f) => ({ ...f, zone: e.target.value }))}
                    className="input-dark w-full"
                  />
                </div>
              )}
              <motion.button
                type="submit"
                disabled={generating}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full disabled:opacity-50"
              >
                {generating ? '⏳ Generating...' : '📋 Generate Report'}
              </motion.button>
            </form>

            {/* Report Type Info */}
            <div className="mt-5 space-y-2 pt-4 border-t border-white/5">
              <p className="text-xs text-white/40 font-medium">Report includes:</p>
              {['Demand trends & forecasts', 'Zone-wise risk breakdown', 'Weather impact analysis', 'AI recommendations'].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-white/40">
                  <span className="text-primary">✓</span> {item}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Reports List */}
          <div className="lg:col-span-2 glass-card p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="section-title text-base">Report History</h3>
                <p className="section-subtitle">{reports.length} reports available</p>
              </div>
            </div>
            <div className="space-y-3">
              {reports.map((report, i) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-center gap-4 p-4 bg-white/5 hover:bg-white/8 border border-white/5 hover:border-white/10 rounded-xl transition-all"
                >
                  <div className="text-3xl">📄</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{report.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBg[report.type]} ${typeColors[report.type]}`}>
                        {report.type}
                      </span>
                      <span className="text-xs text-white/30">
                        {new Date(report.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      {report.size && <span className="text-xs text-white/20">{report.size}</span>}
                    </div>
                  </div>
                  <motion.button
                    onClick={() => handleDownload(report)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-ghost text-xs px-3 py-2 flex items-center gap-1.5"
                  >
                    ⬇️ Download
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
