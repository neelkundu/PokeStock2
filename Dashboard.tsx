
import React from 'react';
import { StockReport, ReleaseInfo, Alert } from '../types';

interface DashboardProps {
  reports: StockReport[];
  releases: ReleaseInfo[];
  alerts: Alert[];
  onRefresh: () => void;
}

const getStoreColor = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes('walmart')) return 'bg-blue-600';
  if (n.includes('target')) return 'bg-red-600';
  if (n.includes('costco')) return 'bg-blue-800';
  if (n.includes('sam\'s') || n.includes('sams')) return 'bg-sky-700';
  if (n.includes('kroger')) return 'bg-blue-500';
  if (n.includes('tom thumb')) return 'bg-red-700';
  if (n.includes('gamestop')) return 'bg-slate-900';
  if (n.includes('best buy')) return 'bg-yellow-400';
  if (n.includes('h-e-b') || n.includes('heb')) return 'bg-red-500';
  return 'bg-slate-500';
};

const Dashboard: React.FC<DashboardProps> = ({ reports, releases, alerts, onRefresh }) => {
  const triggeredAlerts = alerts.filter(a => a.status === 'triggered');
  const stockAlerts = alerts.filter(a => a.type === 'stock');
  
  const today = new Date();
  const dateString = today.toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric', 
    year: 'numeric' 
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">DFW Stock Overview</h2>
          <p className="text-slate-500 mt-1">Status Report for {dateString}</p>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-500 bg-white px-3 py-1.5 rounded-full border shadow-sm self-start md:self-auto">
          <i className="fas fa-location-dot text-red-500"></i>
          Dallas-Fort Worth Hub
        </div>
      </header>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-3xl text-white shadow-xl shadow-blue-100">
          <p className="text-blue-100 font-medium mb-1">Next Release</p>
          <h3 className="text-2xl font-bold truncate">{releases[0]?.setName || 'Scanning Roadmap...'}</h3>
          <p className="mt-4 text-sm font-bold bg-white/20 inline-block px-3 py-1 rounded-full border border-white/20">
            <i className="far fa-calendar mr-2"></i> {releases[0]?.releaseDate || 'TBA'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 font-medium mb-1">Active Alerts</p>
          <h3 className="text-4xl font-black text-slate-800">
            {alerts.length}
            <span className="text-lg font-normal text-slate-400 ml-2">Total</span>
          </h3>
          {triggeredAlerts.length > 0 && (
            <p className="mt-4 text-xs font-bold text-green-500 flex items-center gap-1 uppercase tracking-widest">
              <i className="fas fa-bell"></i> {triggeredAlerts.length} Action(s) Required
            </p>
          )}
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 font-medium mb-1">Stock Volatility</p>
          <h3 className="text-4xl font-black text-red-500">Peak</h3>
          <p className="mt-4 text-xs text-slate-400 uppercase font-bold tracking-widest">Monitoring high demand</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Sightings */}
        <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
              <i className="fas fa-truck-ramp-box text-blue-500"></i>
              Local Restocks (Today)
            </h3>
            <button onClick={onRefresh} className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-2">
               <i className="fas fa-rotate"></i> Refresh
            </button>
          </div>
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {reports.length > 0 ? reports.map((report, idx) => (
              <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-200 transition-all shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-sm shrink-0 mt-1 ${getStoreColor(report.storeName)}`}>
                      {report.storeName[0]}
                    </div>
                    <div>
                      <h4 className="font-black text-slate-800 text-base leading-tight">{report.storeName}</h4>
                      <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                        <i className="fas fa-map-marker-alt mr-1 text-slate-300"></i>
                        {report.address}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                      report.status === 'In Stock' ? 'bg-green-100 text-green-700' : 
                      report.status === 'Limited' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {report.status}
                    </span>
                    <p className="text-[9px] text-slate-400 mt-2 font-bold uppercase">{report.lastChecked}</p>
                  </div>
                </div>
                
                {/* Specific Products Sighted */}
                {report.products && report.products.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 pl-16">
                    {report.products.map((product, pIdx) => (
                      <span key={pIdx} className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-600 shadow-sm flex items-center gap-1">
                        <i className="fas fa-box-open text-[8px] text-blue-400"></i>
                        {product}
                      </span>
                    ))}
                  </div>
                )}
                
                {report.notes && (
                  <div className="mt-3 ml-16 p-2 bg-blue-50/50 rounded-lg text-[10px] text-slate-500 italic leading-snug border-l-2 border-blue-200">
                    {report.notes}
                  </div>
                )}
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <i className="fas fa-satellite-dish text-4xl mb-4 opacity-20 animate-pulse"></i>
                <p className="italic text-sm">Scanning metroplex retailers for today's sightings...</p>
              </div>
            )}
          </div>
        </section>

        {/* Alerts Tracker Widget */}
        <section className="bg-slate-900 p-6 rounded-3xl text-white shadow-xl shadow-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <i className="fas fa-radar text-red-500"></i>
              Live Watchlist
            </h3>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white/5 px-2 py-1 rounded">Feed: DFW-NET</span>
          </div>
          <div className="space-y-4">
            {alerts.slice(0, 5).map((alert, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs ${alert.status === 'triggered' ? 'bg-green-500 shadow-lg shadow-green-500/20' : 'bg-white/10 text-slate-400'}`}>
                    <i className={`fas ${alert.type === 'price' ? 'fa-tag' : 'fa-box'}`}></i>
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-bold text-sm truncate max-w-[140px]">{alert.itemName}</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter truncate max-w-[140px]">
                      {alert.type === 'price' 
                        ? `Target: $${alert.targetPrice}` 
                        : (alert.status === 'triggered' && alert.foundAddress 
                            ? alert.foundAddress 
                            : 'Track: Dallas/FW Area'
                          )
                      }
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-black text-sm ${alert.status === 'triggered' ? 'text-green-400' : 'text-slate-200'}`}>
                    {alert.type === 'price' ? `$${alert.currentPrice || '--'}` : (alert.currentStockStatus || '---')}
                  </p>
                  <p className="text-[9px] uppercase tracking-tighter opacity-50 font-bold whitespace-nowrap">Checked {alert.lastChecked?.split(' ')[0] || 'Recently'}</p>
                </div>
              </div>
            ))}
            {alerts.length === 0 && (
              <div className="text-center py-12 opacity-30">
                <i className="fas fa-bell-slash text-3xl mb-3"></i>
                <p className="text-xs font-bold uppercase tracking-widest">No active monitoring</p>
              </div>
            )}
          </div>
          <div className="mt-8 pt-6 border-t border-slate-800">
             <div className="bg-blue-600/10 p-4 rounded-2xl flex items-center gap-4 border border-blue-500/20">
              <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white text-xl shadow-lg shadow-blue-900/40">
                <i className="fas fa-microchip"></i>
              </div>
              <div>
                <p className="text-sm font-black">AI Pulse Engine</p>
                <p className="text-xs text-slate-400">Monitoring {stockAlerts.length} specific items across {reports.length} retail nodes today.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
