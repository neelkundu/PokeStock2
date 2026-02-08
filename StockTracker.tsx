
import React from 'react';
import { StockReport, GroundingSource } from '../types';

interface StockTrackerProps { reports: StockReport[]; sources: GroundingSource[]; onRefresh: () => void; }

const StockTracker: React.FC<StockTrackerProps> = ({ reports, sources, onRefresh }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Stock Pulse</h2>
          <p className="text-slate-500">Real-time web monitoring across all DFW grocery, club, and retail stores.</p>
        </div>
        <button 
          onClick={onRefresh}
          className="p-3 bg-white border border-slate-200 rounded-2xl shadow-sm text-slate-600 hover:text-red-500 transition-colors"
        >
          <i className="fas fa-sync-alt"></i>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex gap-3 text-amber-800">
            <i className="fas fa-info-circle mt-1"></i>
            <p className="text-sm font-medium">
              We aggregate data for **Costco, Sam's Club, Kroger, Tom Thumb, H-E-B, Target, and Walmart**. Our AI scans DFW-specific community sightings from Discord, Reddit, and Twitter.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Retailer</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Location</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Sighted Items</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.length > 0 ? reports.map((report, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-5 font-bold text-slate-800">{report.storeName}</td>
                      <td className="px-6 py-5 text-slate-500 text-sm">{report.address}</td>
                      <td className="px-6 py-5">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                          report.status === 'In Stock' ? 'bg-green-100 text-green-700' : 
                          report.status === 'Limited' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {report.status}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-wrap gap-1">
                          {report.products && report.products.length > 0 ? report.products.map((p, pi) => (
                            <span key={pi} className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                              {p}
                            </span>
                          )) : (
                            <span className="text-xs text-slate-400 italic">No specific names</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-20 text-center text-slate-400 italic">
                        No active sightings found. Try refreshing the live scan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <i className="fas fa-search text-blue-500"></i>
              Verification Sources
            </h3>
            <div className="space-y-3">
              {sources.map((source, idx) => (
                <a 
                  key={idx} 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all border border-transparent hover:border-blue-100"
                >
                  <i className="fas fa-external-link-alt text-xs text-slate-400"></i>
                  <span className="text-sm font-medium line-clamp-1">{source.title}</span>
                </a>
              ))}
              {sources.length === 0 && (
                <p className="text-xs text-slate-400 italic">Initiating live scan to extract web sources...</p>
              )}
            </div>
          </div>

          <div className="bg-blue-600 p-6 rounded-3xl text-white shadow-lg shadow-blue-200">
            <h3 className="font-bold mb-2">DFW Tracker Insight</h3>
            <p className="text-sm text-blue-100 leading-relaxed">
              Wholesale clubs (Costco/Sam's) often receive exclusive bundles or "tin collections" not found at standard grocery stores. Restocks here are infrequent but high volume.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default StockTracker;
