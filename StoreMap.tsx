
import React, { useEffect, useState } from 'react';
import { getRetailerLocations } from '../services/geminiService';
import { GroundingSource } from '../types';

interface StoreMapProps {
  userLocation: { lat: number, lng: number } | null;
}

const StoreMap: React.FC<StoreMapProps> = ({ userLocation }) => {
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMapData = async () => {
      setLoading(true);
      const data = await getRetailerLocations(userLocation?.lat, userLocation?.lng);
      setSources(data.sources);
      setLoading(false);
    };
    fetchMapData();
  }, [userLocation]);

  return (
    <div className="h-full flex flex-col space-y-6 animate-in zoom-in-95 duration-500">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Metroplex Store Finder</h2>
          <p className="text-slate-500">Locating Pokémon retailers near you.</p>
        </div>
      </header>

      <div className="flex-1 min-h-[500px] relative rounded-3xl border border-slate-200 overflow-hidden shadow-sm bg-slate-100">
        {/* Map Background Placeholder */}
        <div className="absolute inset-0 bg-slate-200 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-slate-400 mb-4 shadow-sm">
            <i className="fas fa-map-marked-alt text-3xl"></i>
          </div>
          <h3 className="text-xl font-bold text-slate-700">Live Map View</h3>
          <p className="text-slate-500 max-w-md mt-2">
            In this demonstration, we use Google Maps Grounding to identify the most active retailers in the DFW area.
          </p>
          
          <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-2xl">
            {loading ? (
              <div className="col-span-full py-10 text-slate-400 animate-pulse">Scanning geographic data...</div>
            ) : (
              sources.map((source, idx) => (
                <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                  <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-2 font-bold">
                    {idx + 1}
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm mb-1 line-clamp-1">{source.title}</h4>
                  <a 
                    href={source.uri} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    View on Maps
                  </a>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Floating Controls */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <button className="w-10 h-10 bg-white border border-slate-200 rounded-lg shadow-sm text-slate-600 flex items-center justify-center hover:bg-slate-50">
            <i className="fas fa-plus"></i>
          </button>
          <button className="w-10 h-10 bg-white border border-slate-200 rounded-lg shadow-sm text-slate-600 flex items-center justify-center hover:bg-slate-50">
            <i className="fas fa-minus"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default StoreMap;
