
import React, { useState } from 'react';
import { Alert, AlertType } from '../types';
import { getCurrentMarketPrice, checkItemStockAvailability } from '../services/geminiService';

interface PriceAlertsProps {
  alerts: Alert[];
  onAddAlert: (alert: Alert) => void;
  onRemoveAlert: (id: string) => void;
  onRefresh: (id: string) => void;
}

const PriceAlerts: React.FC<PriceAlertsProps> = ({ alerts, onAddAlert, onRemoveAlert, onRefresh }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [alertType, setAlertType] = useState<AlertType>('price');
  const [newItemName, setNewItemName] = useState('');
  const [newTargetPrice, setNewTargetPrice] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName) return;
    if (alertType === 'price' && !newTargetPrice) return;
    
    setIsChecking(true);
    try {
      let alert: Alert;
      if (alertType === 'price') {
        const marketData = await getCurrentMarketPrice(newItemName);
        alert = {
          id: Math.random().toString(36).substr(2, 9),
          itemName: newItemName,
          type: 'price',
          targetPrice: parseFloat(newTargetPrice),
          currentPrice: marketData.price,
          lastChecked: new Date().toLocaleTimeString(),
          status: marketData.price <= parseFloat(newTargetPrice) ? 'triggered' : 'monitoring'
        };
      } else {
        const stockData = await checkItemStockAvailability(newItemName);
        alert = {
          id: Math.random().toString(36).substr(2, 9),
          itemName: newItemName,
          type: 'stock',
          currentStockStatus: stockData.status,
          foundStore: stockData.foundStore,
          foundAddress: stockData.foundAddress,
          foundProducts: stockData.foundProducts,
          lastChecked: new Date().toLocaleTimeString(),
          status: stockData.status === 'In Stock' ? 'triggered' : 'monitoring'
        };
      }
      onAddAlert(alert);
      setNewItemName('');
      setNewTargetPrice('');
      setIsAdding(false);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Alert Watchlist</h2>
          <p className="text-slate-500">Monitoring market prices and local stock for your grail items.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={`px-6 py-3 rounded-2xl font-bold transition-all flex items-center gap-2 shadow-sm ${
            isAdding ? 'bg-slate-200 text-slate-600' : 'bg-red-600 text-white hover:bg-red-700'
          }`}
        >
          <i className={`fas ${isAdding ? 'fa-times' : 'fa-plus'}`}></i>
          <span>{isAdding ? 'Cancel' : 'New Alert'}</span>
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAdd} className="bg-white p-6 rounded-3xl border-2 border-red-100 shadow-xl animate-in zoom-in-95 duration-300">
          <div className="flex gap-4 mb-6 p-1 bg-slate-100 rounded-xl w-fit">
            <button 
              type="button"
              onClick={() => setAlertType('price')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${alertType === 'price' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Price Alert
            </button>
            <button 
              type="button"
              onClick={() => setAlertType('stock')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${alertType === 'stock' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              In-Stock Alert
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className={alertType === 'stock' ? 'md:col-span-2' : ''}>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Item or Set Name</label>
              <input 
                type="text" 
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder={alertType === 'price' ? "e.g. Charizard ex SAR" : "e.g. 151 Ultra Premium Collection"}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>
            {alertType === 'price' && (
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Target Price (USD)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input 
                    type="number" 
                    value={newTargetPrice}
                    onChange={(e) => setNewTargetPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>
          <button 
            type="submit"
            disabled={isChecking}
            className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
          >
            {isChecking ? (
              <>
                <i className="fas fa-spinner animate-spin"></i>
                <span>{alertType === 'price' ? 'Scanning Market...' : 'Checking DFW Stock...'}</span>
              </>
            ) : (
              <span>Create {alertType === 'price' ? 'Price' : 'Stock'} Alert</span>
            )}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {alerts.length === 0 && !isAdding && (
          <div className="col-span-full py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center text-center opacity-60">
            <i className="fas fa-bell-slash text-4xl mb-4 text-slate-300"></i>
            <h3 className="text-xl font-bold text-slate-600">No active alerts</h3>
            <p className="text-slate-400 mt-2">Add cards or boxes to monitor prices and local availability.</p>
          </div>
        )}
        
        {alerts.map((alert) => (
          <div key={alert.id} className="bg-white rounded-[2rem] p-6 border border-slate-200 shadow-sm relative group hover:shadow-lg transition-all flex flex-col">
            <button 
              onClick={() => onRemoveAlert(alert.id)}
              className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors"
            >
              <i className="fas fa-trash-alt"></i>
            </button>
            
            <div className={`w-12 h-12 rounded-2xl mb-4 flex items-center justify-center text-white font-bold text-xl shrink-0 ${
              alert.status === 'triggered' ? 'bg-red-500' : 'bg-blue-500'
            }`}>
              <i className={`fas ${alert.type === 'price' ? 'fa-tag' : 'fa-box-open'} text-lg`}></i>
            </div>

            <h3 className="text-lg font-bold text-slate-800 line-clamp-1 mb-1">{alert.itemName}</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-4">
              {alert.type === 'price' ? 'Market Watch' : 'DFW Stock Alert'}
            </p>
            
            {alert.type === 'price' ? (
              <div className="flex justify-between items-end mb-4">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Target</p>
                  <p className="text-xl font-black text-slate-900">${alert.targetPrice?.toFixed(2)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Market</p>
                  <p className={`text-xl font-black ${alert.status === 'triggered' ? 'text-green-500' : 'text-slate-400'}`}>
                    ${alert.currentPrice?.toFixed(2) || '---'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 mb-4">
                <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Current Status</p>
                    <p className={`font-black ${alert.currentStockStatus === 'In Stock' ? 'text-green-500' : 'text-slate-800'}`}>
                      {alert.currentStockStatus || 'Checking...'}
                    </p>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${alert.currentStockStatus === 'In Stock' ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></div>
                </div>

                {alert.status === 'triggered' && (alert.foundStore || alert.foundAddress) && (
                  <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                    <p className="text-[9px] text-blue-600 font-black uppercase tracking-widest mb-1 flex items-center gap-1">
                      <i className="fas fa-map-marker-alt"></i> Verified Location
                    </p>
                    {alert.foundStore && (
                      <p className="text-sm font-black text-slate-800 leading-tight mb-0.5">{alert.foundStore}</p>
                    )}
                    {alert.foundAddress && (
                      <p className="text-xs text-slate-600 font-bold leading-tight">{alert.foundAddress}</p>
                    )}
                  </div>
                )}

                {alert.status === 'triggered' && alert.foundProducts && alert.foundProducts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {alert.foundProducts.map((p, pi) => (
                      <span key={pi} className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[9px] font-black text-slate-600 shadow-xs uppercase">
                        {p}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
                alert.status === 'triggered' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
              }`}>
                {alert.status === 'triggered' ? (alert.type === 'price' ? 'Price Drop!' : 'Available Now!') : 'Monitoring'}
              </span>
              <button 
                onClick={() => onRefresh(alert.id)}
                className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                <i className="fas fa-sync-alt text-[10px]"></i>
                Sync
              </button>
            </div>
            
            {alert.status === 'triggered' && (
              <div className="mt-4 p-3 bg-green-50 rounded-xl text-xs text-green-700 font-bold flex items-center gap-2 animate-pulse">
                <i className="fas fa-circle-check"></i>
                {alert.type === 'price' 
                  ? "Buy window open!" 
                  : "Go to store ASAP!"}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PriceAlerts;
