import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Sale from './components/Sale';
import Profit from './components/Profit';
import History from './components/History';
import PettyCash from './components/PettyCash';

type Tab = 'DASHBOARD' | 'INVENTORY' | 'SALE' | 'PROFIT' | 'HISTORY' | 'PETTY_CASH';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentTab, setCurrentTab] = useState<Tab>('DASHBOARD');
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Check local storage for theme preference
    const isDark = localStorage.getItem('theme') === 'dark';
    setDarkMode(isDark);
    if (isDark) document.documentElement.classList.add('dark');
    
    // Check session
    const session = localStorage.getItem('max_session');
    if (session) setIsAuthenticated(true);
  }, []);

  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLogin = () => {
      setIsAuthenticated(true);
      localStorage.setItem('max_session', 'active');
  };

  const handleLogout = () => {
      setIsAuthenticated(false);
      localStorage.removeItem('max_session');
  };

  if (!isAuthenticated) return <Login onLogin={handleLogin} />;

  const NavItem = ({ tab, icon, label }: { tab: Tab, icon: string, label: string }) => (
    <button 
        onClick={() => setCurrentTab(tab)}
        className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all ${
            currentTab === tab 
            ? 'bg-medical-600 text-white shadow-md' 
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
    >
        <i className={`fas ${icon} w-6 text-center`}></i>
        <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:flex flex-col">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3">
            <div className="w-8 h-8 bg-medical-600 rounded-lg flex items-center justify-center text-white">
                <i className="fas fa-plus"></i>
            </div>
            <span className="font-bold text-lg dark:text-white tracking-tight">Max Wellness</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
            <NavItem tab="DASHBOARD" icon="fa-chart-pie" label="Dashboard" />
            <NavItem tab="INVENTORY" icon="fa-box-open" label="Inventory" />
            <NavItem tab="SALE" icon="fa-cash-register" label="Sale (POS)" />
            <NavItem tab="PROFIT" icon="fa-chart-line" label="Profit" />
            <NavItem tab="HISTORY" icon="fa-history" label="History" />
            <NavItem tab="PETTY_CASH" icon="fa-coins" label="Petty Cash" />
        </nav>

        <div className="p-4 border-t border-gray-100 dark:border-gray-700 space-y-2">
            <button 
                onClick={toggleTheme}
                className="flex items-center gap-3 w-full p-3 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            >
                <i className={`fas ${darkMode ? 'fa-sun' : 'fa-moon'} w-6 text-center`}></i>
                <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            <button 
                onClick={handleLogout}
                className="flex items-center gap-3 w-full p-3 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
            >
                <i className="fas fa-sign-out-alt w-6 text-center"></i>
                <span>Logout</span>
            </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-white dark:bg-gray-800 z-50 border-b p-4 flex justify-between items-center">
          <span className="font-bold dark:text-white">Max Wellness</span>
          <button onClick={handleLogout}><i className="fas fa-sign-out-alt text-red-500"></i></button>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 md:p-8 mt-14 md:mt-0">
        {currentTab === 'DASHBOARD' && <Dashboard />}
        {currentTab === 'INVENTORY' && <Inventory />}
        {currentTab === 'SALE' && <Sale />}
        {currentTab === 'PROFIT' && <Profit />}
        {currentTab === 'HISTORY' && <History />}
        {currentTab === 'PETTY_CASH' && <PettyCash />}
      </main>
    </div>
  );
};

export default App;