
import React from 'react';
import { InAppNotification } from '../types';

interface NotificationCenterProps {
  notifications: InAppNotification[];
  isOpen: boolean;
  onClose: () => void;
  onClearAll: () => void;
  onMarkAsRead: (id: string) => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ 
  notifications, 
  isOpen, 
  onClose, 
  onClearAll, 
  onMarkAsRead 
}) => {
  if (!isOpen) return null;

  return (
    <div className="absolute top-16 right-4 w-80 md:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200 z-[60] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <i className="fas fa-bell text-red-500"></i>
          Activity Center
        </h3>
        <div className="flex gap-2">
          <button 
            onClick={onClearAll}
            className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors"
          >
            Clear All
          </button>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <i className="fas fa-times"></i>
          </button>
        </div>
      </div>
      
      <div className="max-h-[400px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-10 text-center text-slate-400">
            <i className="fas fa-ghost text-3xl mb-3 opacity-20"></i>
            <p className="text-sm font-medium">All quiet in the DFW hub.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {notifications.map((notif) => (
              <div 
                key={notif.id} 
                className={`p-4 hover:bg-slate-50 transition-colors cursor-pointer relative ${!notif.isRead ? 'bg-blue-50/30' : ''}`}
                onClick={() => onMarkAsRead(notif.id)}
              >
                {!notif.isRead && (
                  <div className="absolute top-4 left-2 w-2 h-2 bg-blue-500 rounded-full"></div>
                )}
                <div className="flex gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 ${
                    notif.type === 'release' ? 'bg-purple-500' : 
                    notif.type === 'price' ? 'bg-green-500' : 'bg-amber-500'
                  }`}>
                    <i className={`fas ${
                      notif.type === 'release' ? 'fa-calendar-check' : 
                      notif.type === 'price' ? 'fa-tag' : 'fa-box'
                    } text-sm`}></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-800 leading-tight mb-1">{notif.title}</p>
                    <p className="text-xs text-slate-600 leading-relaxed mb-2">{notif.message}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{notif.timestamp}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Local DFW Intelligence Node</p>
      </div>
    </div>
  );
};

export default NotificationCenter;
