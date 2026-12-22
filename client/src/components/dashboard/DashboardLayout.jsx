import { useState } from 'react';
import DashboardSidebar from './DashboardSidebar';
import Navbar from '../common/Navbar';

export default function DashboardLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <div className="hidden md:block sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
          <DashboardSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        </div>
        <main className="flex-1 min-w-0 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
