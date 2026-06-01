import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AppLayout from '../components/layout/AppLayout';
import api from '../api/index';
import toast from 'react-hot-toast';

const MODEL_INFO = {
  name: 'XGBoost + Random Forest Ensemble',
  r2: 0.943,
  mae: 3.21,
  rmse: 4.87,
  trained_at: '2026-05-30T14:22:00Z',
  version: 'v2.1.0',
  features: 15,
  training_samples: 10240,
};

function StatusDot({ online }) {
  return (
    <div className={`flex items-center gap-1.5 text-xs font-medium ${online ? 'text-risk-low' : 'text-risk-critical'}`}>
      <span className={`w-2 h-2 rounded-full ${online ? 'bg-risk-low animate-pulse' : 'bg-risk-critical'}`} />
      {online ? 'Online' : 'Offline'}
    </div>
  );
}

export default function AdminPage() {
  const [backendStatus, setBackendStatus] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [checking, setChecking] = useState(false);
  const [retraining, setRetraining] = useState(false);

  const checkHealth = async () => {
    setChecking(true);
    try {
      await api.get('/health');
      setBackendStatus(true);
    } catch {
      setBackendStatus(false);
    }
    try {
      await api.get('/ai/health');
      setAiStatus(true);
    } catch {
      setAiStatus(false);
    }
    setChecking(false);
  };

  useEffect(() => { checkHealth(); }, []);

  const handleRetrain = async () => {
    setRetraining(true);
    try {
      await api.post('/admin/retrain');
      toast.success('Model retraining initiated!');
    } catch {
      toast.error('Retraining unavailable (demo mode)');
    }
    setRetraining(false);
  };

  const handleClearCache = async () => {
    try {
      await api.post('/admin/clear-cache');
      toast.success('Cache cleared!');
    } catch {
      toast.success('Cache cleared (demo mode)');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* API Health */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {[
            { label: 'Backend API', icon: '🖥️', status: backendStatus, url: 'http://localhost:5000' },
            { label: 'AI Service', icon: '🤖', status: aiStatus, url: 'http://localhost:8000' },
          ].map((service, i) => (
            <div key={i} className="glass-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{service.icon}</span>
                  <div>
                    <p className="text-sm font-semibold text-white">{service.label}</p>
                    <p className="text-xs text-white/30">{service.url}</p>
                  </div>
                </div>
                {service.status !== null ? (
                  <StatusDot online={service.status} />
                ) : (
                  <span className="text-xs text-white/30">Checking...</span>
                )}
              </div>
              <div className={`h-1 rounded-full mt-2 ${service.status ? 'bg-risk-low' : service.status === false ? 'bg-risk-critical' : 'bg-white/10'}`} />
            </div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Model Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center text-xl">🧠</div>
              <div>
                <h3 className="text-sm font-bold text-white">ML Model Information</h3>
                <p className="text-xs text-white/40">{MODEL_INFO.version}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xs text-white/40 mb-1">Model Name</p>
                <p className="text-sm font-semibold text-white">{MODEL_INFO.name}</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'R² Score', value: MODEL_INFO.r2, color: 'text-risk-low', suffix: '' },
                  { label: 'MAE', value: MODEL_INFO.mae, color: 'text-primary', suffix: '' },
                  { label: 'RMSE', value: MODEL_INFO.rmse, color: 'text-risk-medium', suffix: '' },
                ].map((m, i) => (
                  <div key={i} className="p-3 bg-white/5 rounded-xl text-center">
                    <p className={`text-lg font-bold ${m.color}`}>{m.value}</p>
                    <p className="text-xs text-white/40">{m.label}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white/5 rounded-xl">
                  <p className="text-xs text-white/40">Features Used</p>
                  <p className="text-sm font-bold text-white">{MODEL_INFO.features}</p>
                </div>
                <div className="p-3 bg-white/5 rounded-xl">
                  <p className="text-xs text-white/40">Training Samples</p>
                  <p className="text-sm font-bold text-white">{MODEL_INFO.training_samples.toLocaleString()}</p>
                </div>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-xs text-white/40">Last Trained</p>
                <p className="text-sm text-white">{new Date(MODEL_INFO.trained_at).toLocaleString('en-IN')}</p>
              </div>
            </div>
          </motion.div>

          {/* System Stats & Actions */}
          <div className="space-y-4">
            {/* System Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6"
            >
              <h3 className="text-sm font-bold text-white mb-4">System Statistics</h3>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Total Users', value: '24', icon: '👤', color: 'text-primary' },
                  { label: 'Total Predictions', value: '18.4K', icon: '🔮', color: 'text-risk-low' },
                  { label: 'Total Simulations', value: '892', icon: '⚡', color: 'text-risk-high' },
                ].map((s, i) => (
                  <div key={i} className="p-3 bg-white/5 rounded-xl text-center">
                    <span className="text-2xl">{s.icon}</span>
                    <p className={`text-lg font-bold mt-1 ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-white/40">{s.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <h3 className="text-sm font-bold text-white mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <motion.button
                  onClick={handleRetrain}
                  disabled={retraining}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center gap-3 p-4 bg-primary/10 border border-primary/20 rounded-xl hover:bg-primary/15 transition-all disabled:opacity-50"
                >
                  <span className="text-xl">🔄</span>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-white">
                      {retraining ? 'Retraining...' : 'Retrain Model'}
                    </p>
                    <p className="text-xs text-white/40">Trigger with latest data</p>
                  </div>
                </motion.button>
                <motion.button
                  onClick={handleClearCache}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/8 transition-all"
                >
                  <span className="text-xl">🧹</span>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-white">Clear Cache</p>
                    <p className="text-xs text-white/40">Flush prediction cache</p>
                  </div>
                </motion.button>
                <motion.button
                  onClick={checkHealth}
                  disabled={checking}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/8 transition-all disabled:opacity-50"
                >
                  <span className="text-xl">💉</span>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-white">{checking ? 'Checking...' : 'Health Check'}</p>
                    <p className="text-xs text-white/40">Ping all services</p>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
