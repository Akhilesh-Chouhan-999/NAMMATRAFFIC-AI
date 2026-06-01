import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const pageTitles = {
  '/dashboard': 'Traffic Intelligence Dashboard',
  '/predict': 'Demand Predictions',
  '/heatmap': 'Live Heatmap',
  '/analytics': 'Analytics & Insights',
  '/simulation': 'What-If Simulation Engine',
  '/copilot': 'AI Traffic Copilot',
  '/reports': 'Reports & Exports',
  '/admin': 'Admin Control Panel',
};

export default function AppLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'NammaTraffic AI';

  return (
    <div className="flex h-screen overflow-hidden bg-dark-900">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div
        className="flex flex-col flex-1 overflow-hidden transition-all duration-300"
        style={{ marginLeft: collapsed ? '4rem' : '16rem' }}
      >
        <Navbar title={title} />
        <main className="flex-1 overflow-y-auto p-6 bg-dark-900">
          {children}
        </main>
      </div>
    </div>
  );
}
