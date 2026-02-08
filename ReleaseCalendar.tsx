
import React from 'react';
import { ReleaseInfo } from '../types';

interface ReleaseCalendarProps {
  releases: ReleaseInfo[];
}

const ReleaseCalendar: React.FC<ReleaseCalendarProps> = ({ releases }) => {
  // Sort releases by date if possible (assuming YYYY-MM-DD or similar standard)
  const sortedReleases = [...releases].sort((a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime());

  return (
    <div className="space-y-12 animate-in slide-in-from-right-4 duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">2026 Master Roadmap</h2>
          <p className="text-slate-500 mt-2 text-lg">Comprehensive timeline for Pokémon TCG expansions this year.</p>
        </div>
        <div className="px-4 py-2 bg-blue-50 text-blue-700 rounded-2xl border border-blue-100 font-bold text-sm">
          <i className="fas fa-rocket mr-2"></i> Year 3 of Gen 10 Meta
        </div>
      </header>

      {/* Visual Roadmap Timeline */}
      <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
          <i className="fas fa-map-signs text-9xl"></i>
        </div>
        
        <h3 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-2">
          <i className="fas fa-stream text-blue-500"></i>
          Release Trajectory
        </h3>

        <div className="relative">
          {/* Horizontal Line */}
          <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -translate-y-1/2 rounded-full hidden md:block"></div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
            {['Q1', 'Q2', 'Q3', 'Q4'].map((quarter, idx) => {
              const quarterReleases = sortedReleases.filter(r => {
                const month = new Date(r.releaseDate).getMonth();
                return Math.floor(month / 3) === idx;
              });

              return (
                <div key={quarter} className="relative">
                  {/* Timeline Dot for MD+ */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-4 border-blue-500 hidden md:block"></div>
                  
                  <div className="bg-slate-50 md:bg-transparent p-4 rounded-2xl md:p-0">
                    <div className="text-xs font-black text-blue-500 uppercase tracking-widest mb-2 md:text-center md:mb-12">
                      {quarter} 2026
                    </div>
                    
                    <div className="space-y-3">
                      {quarterReleases.length > 0 ? quarterReleases.map((rel, rIdx) => (
                        <div key={rIdx} className="bg-white md:bg-slate-50 p-3 rounded-xl border border-slate-100 md:border-transparent text-sm shadow-sm md:shadow-none hover:shadow-md transition-shadow">
                          <p className="font-bold text-slate-800 line-clamp-1">{rel.setName}</p>
                          <p className="text-[10px] text-slate-400 font-medium uppercase mt-1">{rel.releaseDate}</p>
                        </div>
                      )) : (
                        <div className="text-[10px] text-slate-300 italic md:text-center">TBA / Rumored</div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Detailed Set View */}
      <div>
        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <i className="fas fa-layer-group text-red-500"></i>
          Expansion Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {releases.map((set, idx) => (
            <div key={idx} className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col group hover:shadow-xl transition-all hover:-translate-y-1">
              <div className="h-40 bg-gradient-to-br from-slate-800 to-slate-900 p-8 flex items-center justify-center relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>
                <div className="absolute -left-10 -top-10 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl"></div>
                <h3 className="text-2xl font-black text-white text-center leading-tight group-hover:scale-105 transition-transform">{set.setName}</h3>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <div className="px-3 py-1 bg-red-100 text-red-600 rounded-full text-xs font-bold uppercase tracking-widest">
                    Launch Date
                  </div>
                  <span className="font-bold text-slate-800">{set.releaseDate}</span>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed flex-1">
                  {set.description}
                </p>
                <div className="mt-6 flex gap-2">
                  <button className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors text-sm">
                    Stock Alerts
                  </button>
                  <button className="w-12 h-12 flex items-center justify-center bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors">
                    <i className="fas fa-share-alt"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Special Event Placeholder */}
          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-[2rem] p-8 text-white flex flex-col items-center justify-center text-center shadow-lg shadow-red-200 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:scale-125 transition-transform duration-500"></div>
            <div className="text-4xl font-black mb-2 tracking-tighter">Worlds 2026</div>
            <p className="text-red-100 font-bold uppercase tracking-widest text-xs mb-6">Summer Event • San Francisco</p>
            <p className="text-sm opacity-90 mb-8">Exclusive promo releases and championship kits expected mid-August.</p>
            <button className="w-full py-3 bg-white text-red-600 rounded-xl font-bold shadow-md hover:shadow-xl active:scale-95 transition-all">
              Event Hub
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReleaseCalendar;
