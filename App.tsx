
import React, { useState, useEffect, useCallback } from 'react';
import { AppTab, StockReport, ReleaseInfo, GroundingSource, Alert, InAppNotification, UserPreferences } from './types';
import { getLatestStockInfo, getRetailerLocations, getUpcomingReleases, getCurrentMarketPrice, checkItemStockAvailability } from './services/geminiService';

// Sub-components
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import StockTracker from './components/StockTracker';
import ReleaseCalendar from './components/ReleaseCalendar';
import PriceAlerts from './components/PriceAlerts';
import NotificationCenter from './components/NotificationCenter';
import Settings from './components/Settings';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [reports, setReports] = useState<StockReport[]>([]);
  const [releases, setReleases] = useState<ReleaseInfo[]>([]);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({
    email: '',
    phone: '',
    emailEnabled: false,
    smsEnabled: false,
    notifyVendingMachines: true
  });
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [userLocation, setUserLocation] = useState<{ lat: number, lng: number } | null>(null);

  const addNotification = useCallback((title: string, message: string, type: 'release' | 'price' | 'stock') => {
    const newNotif: InAppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      type,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 50)); // Keep last 50
  }, []);

  useEffect(() => {
    // Load local storage data
    const savedAlerts = localStorage.getItem('poke_alerts_v2');
    if (savedAlerts) setAlerts(JSON.parse(savedAlerts));
    
    const savedNotifs = localStorage.getItem('poke_notifications');
    if (savedNotifs) setNotifications(JSON.parse(savedNotifs));
    
    const savedPrefs = localStorage.getItem('poke_preferences');
    if (savedPrefs) setPreferences(JSON.parse(savedPrefs));

    // Get location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => console.log("Location permission denied, using default DFW coordinates.")
      );
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const [stockData, releaseData] = await Promise.all([
          getLatestStockInfo("Dallas Fort Worth"),
          getUpcomingReleases()
        ]);
        setReports(stockData.reports);
        setSources(stockData.sources);
        
        // Check for new releases to notify
        const prevLastRelease = localStorage.getItem('last_known_release');
        if (releaseData.length > 0 && releaseData[0].setName !== prevLastRelease) {
          addNotification(
            "New Expansion Sighted!",
            `Roadmap updated: ${releaseData[0].setName} added to schedule.`,
            'release'
          );
          localStorage.setItem('last_known_release', releaseData[0].setName);
        }
        
        setReleases(releaseData);
      } catch (error) {
        console.error("Error fetching initial data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [addNotification]);

  useEffect(() => {
    localStorage.setItem('poke_alerts_v2', JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem('poke_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('poke_preferences', JSON.stringify(preferences));
  }, [preferences]);

  const refreshStock = async () => {
    setLoading(true);
    try {
      const data = await getLatestStockInfo("DFW Texas retail stores and vending machines");
      setReports(data.reports);
      setSources(data.sources);
      
      const inStock = data.reports.filter(r => r.status === 'In Stock');
      if (inStock.length > 0) {
        const store = inStock[0];
        addNotification(
          "Restock Detected",
          `${store.storeName} in ${store.address} reported with stock!`,
          'stock'
        );

        // Simulate external notifications
        if (preferences.smsEnabled && preferences.phone) {
          console.log(`[SIMULATED SMS] To: ${preferences.phone} | Content: Restock Alert for ${store.storeName}!`);
          addNotification(
            "SMS Alert Transmitted",
            `Transmission successful to ${preferences.phone}.`,
            'stock'
          );
        }
        if (preferences.emailEnabled && preferences.email) {
          console.log(`[SIMULATED EMAIL] To: ${preferences.email} | Content: DFW Restock Report for ${store.storeName}`);
          addNotification(
            "Email Alert Transmitted",
            `Market summary sent to ${preferences.email}.`,
            'stock'
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddAlert = (alert: Alert) => {
    setAlerts(prev => [alert, ...prev]);
  };

  const handleRemoveAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const refreshSingleAlert = async (id: string) => {
    const alert = alerts.find(a => a.id === id);
    if (!alert) return;

    try {
      if (alert.type === 'price') {
        const marketData = await getCurrentMarketPrice(alert.itemName);
        const isNowTriggered = marketData.price <= (alert.targetPrice || 0);
        
        if (isNowTriggered && alert.status !== 'triggered') {
          addNotification(
            "Price Threshold Hit!",
            `${alert.itemName} is now $${marketData.price.toFixed(2)} (Target: $${alert.targetPrice})`,
            'price'
          );
        }

        setAlerts(prev => prev.map(a => 
          a.id === id 
            ? { 
                ...a, 
                currentPrice: marketData.price, 
                lastChecked: new Date().toLocaleTimeString(),
                status: isNowTriggered ? 'triggered' : 'monitoring' 
              } 
            : a
        ));
      } else {
        const stockData = await checkItemStockAvailability(alert.itemName);
        const isNowTriggered = stockData.status === 'In Stock';

        if (isNowTriggered && alert.status !== 'triggered') {
          addNotification(
            "Item In Stock!",
            `${alert.itemName} was found at ${stockData.foundStore || 'retailers'} in DFW.`,
            'stock'
          );
        }

        setAlerts(prev => prev.map(a => 
          a.id === id 
            ? { 
                ...a, 
                currentStockStatus: stockData.status, 
                foundStore: stockData.foundStore,
                foundAddress: stockData.foundAddress,
                foundProducts: stockData.foundProducts,
                lastChecked: new Date().toLocaleTimeString(),
                status: isNowTriggered ? 'triggered' : 'monitoring' 
              } 
            : a
        ));
      }
    } catch (e) {
      console.error("Failed to refresh alert", e);
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
    setIsNotifOpen(false);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Mobile & Desktop Universal Header */}
      <div className="fixed top-0 w-full z-50 bg-white border-b px-4 py-3 flex items-center justify-between lg:pl-[288px]">
        <div className="flex items-center gap-2">
          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-all"
          >
            <i className="fas fa-bars"></i>
          </button>
          
          <h1 className="font-bold text-slate-800 lg:text-lg ml-1">
            <span className="lg:hidden text-red-600">PokeStock Hub</span>
            <span className="hidden lg:inline capitalize">{activeTab.replace('-', ' ')} Hub</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-500 hover:bg-slate-100 transition-all"
          >
            <i className="fas fa-bell"></i>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full border-2 border-white flex items-center justify-center animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>
          
          <button onClick={() => refreshStock()} className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-500 hover:bg-slate-100 transition-all">
            <i className={`fas fa-sync-alt ${loading ? 'animate-spin' : ''}`}></i>
          </button>
        </div>
      </div>

      <NotificationCenter 
        notifications={notifications}
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
        onClearAll={clearNotifications}
        onMarkAsRead={markAsRead}
      />

      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      <main className="flex-1 overflow-y-auto pt-16 lg:pt-20">
        <div className="max-w-6xl mx-auto p-4 md:p-8">
          {loading && activeTab === AppTab.DASHBOARD ? (
            <div className="flex flex-col items-center justify-center h-64 space-y-4">
              <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-500 font-medium animate-pulse">Scanning retail networks in DFW...</p>
            </div>
          ) : (
            <>
              {activeTab === AppTab.DASHBOARD && (
                <Dashboard 
                  reports={reports} 
                  releases={releases} 
                  alerts={alerts}
                  onRefresh={refreshStock}
                />
              )}
              {activeTab === AppTab.STOCK_SEARCH && (
                <StockTracker reports={reports} sources={sources} onRefresh={refreshStock} />
              )}
              {activeTab === AppTab.PRICE_ALERTS && (
                <PriceAlerts 
                  alerts={alerts} 
                  onAddAlert={handleAddAlert} 
                  onRemoveAlert={handleRemoveAlert}
                  onRefresh={refreshSingleAlert}
                />
              )}
              {activeTab === AppTab.RELEASES && (
                <ReleaseCalendar releases={releases} />
              )}
              {activeTab === AppTab.SETTINGS && (
                <Settings 
                  preferences={preferences}
                  onUpdate={setPreferences}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Persistent Call to Action */}
      <div className="fixed bottom-6 right-6 lg:bottom-10 lg:right-10 z-40">
        <button 
          onClick={() => refreshStock()}
          className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-full shadow-xl hover:bg-red-700 transition-all active:scale-95 font-semibold"
        >
          <i className="fas fa-satellite-dish"></i>
          <span>Live Scan</span>
        </button>
      </div>
    </div>
  );
};

export default App;
