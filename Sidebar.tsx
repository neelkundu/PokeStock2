
import React from 'react';
import { AppTab } from '../types';

interface SidebarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, onClose }) => {
  const navItems = [
    { id: AppTab.DASHBOARD, label: 'Dashboard', icon: 'fa-th-large' },
    { id: AppTab.STOCK_SEARCH, label: 'Stock Pulse', icon: 'fa-search' },
    { id: AppTab.PRICE_ALERTS, label: 'Price Watch', icon: 'fa-tag' },
    { id: AppTab.RELEASES, label: 'Release Schedule', icon: 'fa-calendar-alt' },
    { id: AppTab.SETTINGS, label: 'Alert Settings', icon: 'fa-bell-slash' },
  ];

  const handleTabClick = (tabId: AppTab) => {
    setActiveTab(tabId);
    onClose(); // Auto-close on mobile
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Sidebar Container */}
      <aside 
        className={`fixed lg:static top-0 left-0 z-[70] h-full w-72 bg-white border-r flex flex-col py-8 px-4 transition-transform duration-300 transform lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:flex`}
      >
        {/* Close Button (Mobile Only) */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 lg:hidden w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600"
        >
          <i className="fas fa-times text-lg"></i>
        </button>

        <div className="flex items-center gap-3 px-4 mb-10 mt-4 lg:mt-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white shadow-lg shadow-red-200">
            <i className="fas fa-bolt text-xl"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 leading-tight">PokeStock</h1>
            <p className="text-xs text-slate-500 font-medium tracking-wider">DFW REGIONAL HUB</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all font-medium ${
                activeTab === item.id 
                ? 'bg-red-50 text-red-600 shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`}
            >
              <i className={`fas ${item.icon} w-5`}></i>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-xs font-bold text-slate-600 uppercase tracking-tighter">Network Status</span>
          </div>
          <p className="text-sm text-slate-500">Scanning DFW community reports, retail APIs, and vending machines...</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
