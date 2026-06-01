import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/predict', label: 'Predictions', icon: '🔮' },
  { path: '/heatmap', label: 'Heatmap', icon: '🗺️' },
  { path: '/analytics', label: 'Analytics', icon: '📈' },
  { path: '/simulation', label: 'Simulation', icon: '⚡' },
  { path: '/copilot', label: 'AI Copilot', icon: '🤖' },
  { path: '/reports', label: 'Reports', icon: '📋' },
  { path: '/admin', label: 'Admin', icon: '⚙️' },
];

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`fixed left-0 top-0 h-full z-50 flex flex-col transition-all duration-300
        ${collapsed ? 'w-16' : 'w-64'}
        bg-dark-800 border-r border-white/5`}
      style={{ background: 'linear-gradient(180deg, #0d1526 0%, #0a0f1e 100%)' }}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/5">
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <span className="text-2xl">🚦</span>
            <div>
              <span className="text-sm font-bold gradient-text">NammaTraffic</span>
              <span className="block text-[10px] text-white/40 -mt-1">AI Platform</span>
            </div>
          </motion.div>
        )}
        {collapsed && <span className="text-2xl mx-auto">🚦</span>}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-white/40 hover:text-white/80 transition-colors p-1 rounded-lg hover:bg-white/5"
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
              ${isActive
                ? 'bg-primary/10 text-primary border-l-2 border-primary pl-2.5'
                : 'text-white/50 hover:text-white hover:bg-white/5'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-primary/10 rounded-xl"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <span className="text-lg relative z-10">{item.icon}</span>
                {!collapsed && (
                  <span className={`text-sm font-medium relative z-10 ${isActive ? 'text-primary' : ''}`}>
                    {item.label}
                  </span>
                )}
                {collapsed && (
                  <div className="absolute left-full ml-3 px-2 py-1 bg-dark-600 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                    {item.label}
                  </div>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Profile */}
      <div className="border-t border-white/5 p-3">
        <div className={`flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer transition-colors ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center text-dark-900 font-bold text-sm shrink-0">
            {user?.name?.[0]?.toUpperCase() || 'G'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name || 'Guest'}</p>
              <p className="text-xs text-white/40 truncate">{user?.email || 'guest mode'}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={logout}
              className="text-white/30 hover:text-risk-critical transition-colors text-xs p-1"
              title="Logout"
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
