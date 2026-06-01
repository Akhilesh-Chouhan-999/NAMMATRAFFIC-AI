import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const features = [
  { icon: '🔮', title: 'Demand Prediction', desc: 'XGBoost + Random Forest ensemble predicts traffic demand with 94%+ accuracy using 15+ features.' },
  { icon: '🗺️', title: 'Live Heatmap', desc: 'Real-time geohash-based visualization of Bengaluru traffic demand across 200+ zones.' },
  { icon: '📊', title: 'Advanced Analytics', desc: 'Deep-dive into trends, weather impact, road type analysis and temporal patterns.' },
  { icon: '⚡', title: 'What-If Simulation', desc: 'Simulate alternate scenarios — change weather, lanes, time to forecast demand shifts.' },
  { icon: '🤖', title: 'AI Copilot', desc: 'Gemini Pro-powered intelligent assistant for natural language traffic Q&A and insights.' },
  { icon: '🧠', title: 'SHAP Explainability', desc: 'Every prediction comes with AI explanations showing which factors influenced the result.' },
  { icon: '📋', title: 'Smart Reports', desc: 'Auto-generate PDF traffic intelligence reports for authorities and planners.' },
  { icon: '⚙️', title: 'Admin Console', desc: 'Monitor model health, retrain with new data, and track system-wide metrics.' },
  { icon: '🚨', title: 'Risk Alerts', desc: 'Automated Critical/High/Medium/Low risk classification with intervention recommendations.' },
  { icon: '📡', title: 'Real-time Insights', desc: 'Sub-second API responses with live data integration from multiple sources.' },
];

const stats = [
  { value: '10M+', label: 'Data Points Analyzed' },
  { value: '94%+', label: 'Prediction Accuracy' },
  { value: '3', label: 'AI/ML Models' },
  { value: '200+', label: 'Zones Monitored' },
];

function AnimatedGrid() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(6,182,212,0.15) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6,182,212,0.15) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />
      {/* Floating particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-primary/60"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.8, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            delay: Math.random() * 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
      {/* Glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl" />
    </div>
  );
}

function LoginModal({ onClose }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login, register, continueAsGuest } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password);
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    }
    setLoading(false);
  };

  const handleGuest = () => {
    continueAsGuest();
    navigate('/dashboard');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(10,15,30,0.8)', backdropFilter: 'blur(12px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="glass-card border border-primary/20 p-8 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center mb-6">
          <span className="text-4xl">🚦</span>
          <h2 className="text-xl font-bold text-white mt-2">NammaTraffic AI</h2>
          <p className="text-white/40 text-sm">Enter the intelligence platform</p>
        </div>

        <div className="flex gap-1 mb-5 bg-white/5 p-1 rounded-xl">
          {['login', 'register'].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-2 text-sm rounded-lg transition-all font-medium ${
                mode === m ? 'bg-primary text-dark-900' : 'text-white/50 hover:text-white'
              }`}
            >
              {m === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <input
              type="text" placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="input-dark w-full"
              required
            />
          )}
          <input
            type="email" placeholder="Email address"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="input-dark w-full"
            required
          />
          <input
            type="password" placeholder="Password"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="input-dark w-full"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full disabled:opacity-50"
          >
            {loading ? '⏳ Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10" />
          </div>
          <div className="relative text-center">
            <span className="bg-dark-800 px-3 text-xs text-white/30">OR</span>
          </div>
        </div>

        <button onClick={handleGuest} className="btn-ghost w-full">
          🚀 Continue as Guest (Demo Mode)
        </button>
      </motion.div>
    </motion.div>
  );
}

export default function LandingPage() {
  const [showLogin, setShowLogin] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const featuresRef = useRef(null);
  const featuresInView = useInView(featuresRef, { once: true, margin: '-100px' });

  const handleLaunch = () => {
    if (user) navigate('/dashboard');
    else setShowLogin(true);
  };

  return (
    <div className="min-h-screen bg-dark-900 overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-4"
        style={{ background: 'rgba(10,15,30,0.8)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-center gap-2">
          <span className="text-2xl">🚦</span>
          <span className="font-bold gradient-text">NammaTraffic AI</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleLaunch} className="btn-ghost text-sm px-4 py-2">Sign In</button>
          <button onClick={handleLaunch} className="btn-primary text-sm px-4 py-2">Launch Dashboard</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-20">
        <AnimatedGrid />

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-center relative z-10 max-w-4xl"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            AI-Powered Traffic Intelligence for Bengaluru
          </motion.div>

          <h1 className="text-6xl md:text-8xl font-black leading-none mb-4">
            <span className="gradient-text">Namma</span>
            <br />
            <span className="text-white">Traffic</span>
            <span className="gradient-text"> AI</span>
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-2xl md:text-3xl font-light text-white/60 mb-3"
          >
            <span className="text-primary font-semibold">Predict.</span>{' '}
            <span className="text-risk-low font-semibold">Explain.</span>{' '}
            <span className="text-risk-high font-semibold">Prevent.</span>
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-white/40 max-w-2xl mx-auto mb-10 text-lg"
          >
            The most advanced AI traffic management platform for Bengaluru — 
            powered by XGBoost, Random Forest, and Gemini Pro AI.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="flex gap-4 justify-center flex-wrap"
          >
            <motion.button
              onClick={handleLaunch}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary px-8 py-4 text-lg rounded-2xl glow"
            >
              🚀 Launch Dashboard
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-ghost px-8 py-4 text-lg rounded-2xl"
              onClick={() => featuresRef.current?.scrollIntoView({ behavior: 'smooth' })}
            >
              📖 Explore Features
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/20 text-2xl"
        >
          ↓
        </motion.div>
      </section>

      {/* Animated Stats */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card-hover p-6 text-center"
            >
              <p className="text-4xl font-black gradient-text mb-2">{stat.value}</p>
              <p className="text-sm text-white/50">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section ref={featuresRef} className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-3">Platform Capabilities</h2>
            <p className="text-white/40 text-lg">10 powerful modules built for traffic intelligence</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="glass-card-hover p-5 cursor-pointer"
              >
                <span className="text-3xl mb-3 block">{f.icon}</span>
                <h3 className="text-sm font-bold text-white mb-1.5">{f.title}</h3>
                <p className="text-xs text-white/40 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-3">How It Works</h2>
            <p className="text-white/40">From raw data to intelligent insights in milliseconds</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {[
              { step: '01', icon: '📡', title: 'Data Ingestion', desc: 'Real-time traffic data from 200+ geohash zones across Bengaluru is collected and processed.' },
              { step: '02', icon: '🧠', title: 'AI Prediction', desc: 'XGBoost and Random Forest models analyze 15+ features to predict demand with 94%+ accuracy.' },
              { step: '03', icon: '⚡', title: 'Smart Action', desc: 'Risk-stratified recommendations are generated and delivered to traffic authorities in real-time.' },
            ].map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="glass-card p-6 relative"
              >
                <div className="text-5xl font-black text-primary/10 absolute top-4 right-4">{step.step}</div>
                <span className="text-3xl mb-4 block">{step.icon}</span>
                <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-blue-500/5 to-primary/5" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative z-10"
        >
          <h2 className="text-5xl font-black text-white mb-4">
            Ready to transform<br />
            <span className="gradient-text">Bengaluru's traffic?</span>
          </h2>
          <p className="text-white/40 mb-8 text-lg">Join the future of intelligent traffic management</p>
          <motion.button
            onClick={handleLaunch}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary px-12 py-5 text-xl rounded-2xl glow"
          >
            🚀 Launch Dashboard Now
          </motion.button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-4 text-center">
        <p className="text-white/30 text-sm">
          🚦 NammaTraffic AI — Built for Bengaluru · Hackathon 2026
        </p>
      </footer>

      {/* Login Modal */}
      <AnimatePresence>
        {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
      </AnimatePresence>
    </div>
  );
}
