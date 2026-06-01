import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ title }) {
  const { user } = useAuth();
  const [time, setTime] = useState(new Date());
  const [notifications] = useState(3);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) =>
    date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const formatDate = (date) =>
    date.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/5"
      style={{ background: 'rgba(13,21,38,0.8)', backdropFilter: 'blur(12px)' }}>
      {/* Page Title */}
      <div>
        <h1 className="text-lg font-semibold text-white">{title}</h1>
        <p className="text-xs text-white/40">{formatDate(time)}</p>
      </div>

      {/* Center: Search bar */}
      <div className="hidden md:flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2 w-72">
        <span className="text-white/30">🔍</span>
        <input
          type="text"
          placeholder="Search zones, predictions..."
          className="bg-transparent text-sm text-white placeholder-white/30 focus:outline-none w-full"
        />
        <span className="text-white/20 text-xs border border-white/10 rounded px-1">⌘K</span>
      </div>

      {/* Right: Clock + Notifications + Avatar */}
      <div className="flex items-center gap-4">
        {/* Live Clock */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-lg">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-primary font-mono text-sm font-medium">{formatTime(time)}</span>
        </div>

        {/* Notification Bell */}
        <button className="relative p-2 rounded-xl hover:bg-white/5 transition-colors">
          <span className="text-xl">🔔</span>
          {notifications > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-risk-critical rounded-full text-xs flex items-center justify-center font-bold">
              {notifications}
            </span>
          )}
        </button>

        {/* User Avatar */}
        <div className="flex items-center gap-2 cursor-pointer p-1.5 rounded-xl hover:bg-white/5 transition-colors">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center text-dark-900 font-bold text-sm">
            {user?.name?.[0]?.toUpperCase() || 'G'}
          </div>
          <span className="hidden md:block text-sm text-white/70">{user?.name || 'Guest'}</span>
        </div>
      </div>
    </header>
  );
}
