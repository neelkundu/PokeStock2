
import React from 'react';
import { UserPreferences } from '../types';

interface SettingsProps {
  preferences: UserPreferences;
  onUpdate: (prefs: UserPreferences) => void;
}

const Settings: React.FC<SettingsProps> = ({ preferences, onUpdate }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    onUpdate({
      ...preferences,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl">
      <div>
        <h2 className="text-3xl font-black text-slate-900">Communication Hub</h2>
        <p className="text-slate-500">Enable real-time SMS and Email alerts for DFW restocks.</p>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <i className="fas fa-satellite-dish"></i>
            </div>
            <h3 className="font-bold text-xl text-slate-800">Direct Alert Channels</h3>
          </div>
          <p className="text-sm text-slate-500">Configure how we notify you when new stock is sighted across the metroplex.</p>
        </div>

        <div className="p-8 space-y-8">
          {/* SMS Settings */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <i className="fas fa-comment-dots text-blue-500 text-lg"></i>
                <div>
                  <h4 className="font-bold text-slate-800">SMS Notifications</h4>
                  <p className="text-xs text-slate-500">Instant text message for high-priority restocks.</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  name="smsEnabled"
                  checked={preferences.smsEnabled}
                  onChange={handleChange}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            {preferences.smsEnabled && (
              <div className="pl-8 animate-in slide-in-from-top-2 duration-300">
                <input 
                  type="tel" 
                  name="phone"
                  value={preferences.phone}
                  onChange={handleChange}
                  placeholder="(214) 000-0000"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
                />
              </div>
            )}
          </section>

          {/* Email Settings */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <i className="fas fa-envelope-open-text text-red-500 text-lg"></i>
                <div>
                  <h4 className="font-bold text-slate-800">Email Reports</h4>
                  <p className="text-xs text-slate-500">Detailed stock summaries sent to your inbox.</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  name="emailEnabled"
                  checked={preferences.emailEnabled}
                  onChange={handleChange}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
              </label>
            </div>
            
            {preferences.emailEnabled && (
              <div className="pl-8 animate-in slide-in-from-top-2 duration-300">
                <input 
                  type="email" 
                  name="email"
                  value={preferences.email}
                  onChange={handleChange}
                  placeholder="trainer@kanto.com"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none font-medium"
                />
              </div>
            )}
          </section>

          {/* Vending Machine Toggle */}
          <section className="pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <i className="fas fa-cash-register text-amber-500 text-lg"></i>
                <div>
                  <h4 className="font-bold text-slate-800">Vending Machine Priority</h4>
                  <p className="text-xs text-slate-500">Exclusive alerts for Pokémon Center Vending restocks.</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  name="notifyVendingMachines"
                  checked={preferences.notifyVendingMachines}
                  onChange={handleChange}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
              </label>
            </div>
          </section>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100">
          <div className="flex items-start gap-4 p-4 bg-blue-100/50 rounded-2xl border border-blue-100">
            <i className="fas fa-info-circle text-blue-600 mt-1"></i>
            <p className="text-xs text-blue-800 leading-relaxed">
              <strong>Simulated Network:</strong> Since this is a regional hub interface, we simulate external SMS/Email triggers by logging the "Transmission Sent" events to your activity center whenever the AI detects a verified restock.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
