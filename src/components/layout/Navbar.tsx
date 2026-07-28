import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  ShoppingBag, 
  Package, 
  History, 
  BarChart3, 
  Wifi, 
  WifiOff, 
  Volume2, 
  VolumeX, 
  PauseCircle,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { usePosStore } from '../../store/usePosStore';
import { useTransactionStore } from '../../store/useTransactionStore';

export const Navbar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    soundEnabled, 
    toggleSound, 
    holdCarts, 
    setHoldModalOpen,
    scanBenchmarks 
  } = usePosStore();

  const { isOnline, toggleOnlineStatus, pendingSyncCount, syncOfflineQueue, isSyncing } = useTransactionStore();

  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      setCurrentTime(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const latestScan = scanBenchmarks[0];

  return (
    <header className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-30 px-3 sm:px-4 py-2 sm:py-2.5 shadow-sm">
      <div className="max-w-[1920px] mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5 sm:gap-3">
        
        {/* Brand Logo & Tagline + Mobile Controls */}
        <div className="flex items-center justify-between w-full md:w-auto gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 p-0.5 shadow-md shadow-emerald-600/20 flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 fill-emerald-600/30 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">Kasir<span className="text-emerald-600">Kilat</span></h1>
                <span className="px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                  v2.0 POS
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 flex items-center gap-1">
                <span>Ultra-Fast Scan &bull; Offline First</span>
              </p>
            </div>
          </div>

          {/* Quick Controls for Mobile (Hold cart, Audio, Online) */}
          <div className="md:hidden flex items-center gap-1.5">
            <button
              onClick={() => setHoldModalOpen(true)}
              className="p-1.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-semibold flex items-center gap-1 relative"
              title="Tunda Transaksi"
            >
              <PauseCircle className="w-4 h-4 text-amber-600" />
              {holdCarts.length > 0 && (
                <span className="w-4 h-4 text-[10px] font-bold bg-amber-500 text-white rounded-full flex items-center justify-center">
                  {holdCarts.length}
                </span>
              )}
            </button>

            <button
              onClick={toggleSound}
              className={`p-1.5 rounded-lg border text-xs transition ${
                soundEnabled 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-slate-100 text-slate-400 border-slate-200'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={toggleOnlineStatus}
              className={`px-2 py-1 text-[11px] font-bold rounded-lg flex items-center gap-1 transition ${
                isOnline 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5 text-amber-600" />}
              <span>{isOnline ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 w-full md:w-auto overflow-x-auto scrollbar-none gap-1 shrink-0">
          <button
            onClick={() => setActiveTab('pos')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
              activeTab === 'pos'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Kasir POS</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
              activeTab === 'products'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white'
            }`}
          >
            <Package className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Katalog</span>
          </button>

          <button
            onClick={() => setActiveTab('transactions')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all shrink-0 relative ${
              activeTab === 'transactions'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white'
            }`}
          >
            <History className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Riwayat</span>
            {pendingSyncCount > 0 && (
              <span className="w-4 h-4 text-[10px] font-bold bg-amber-500 text-white rounded-full flex items-center justify-center animate-pulse">
                {pendingSyncCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
              activeTab === 'analytics'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Laporan</span>
          </button>
        </nav>

        {/* Right Status Controls & Metrics (Desktop Only) */}
        <div className="hidden md:flex items-center gap-3">
          
          {/* Latest Sub-second scan benchmark badge */}
          {latestScan && (
            <div className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <div className="text-[11px]">
                <span className="text-slate-500">Scan Terakhir: </span>
                <span className="font-mono font-bold text-emerald-600">{latestScan.timeMs}ms</span>
              </div>
            </div>
          )}

          {/* Hold Cart Badge Trigger */}
          <button
            onClick={() => setHoldModalOpen(true)}
            className="relative px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 transition"
            title="Tunda Transaksi (F4)"
          >
            <PauseCircle className="w-4 h-4 text-amber-500" />
            <span>Tunda</span>
            {holdCarts.length > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-amber-500 text-white rounded-full">
                {holdCarts.length}
              </span>
            )}
          </button>

          {/* Audio Toggle */}
          <button
            onClick={toggleSound}
            className={`p-2 rounded-lg border text-xs transition ${
              soundEnabled 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100' 
                : 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
            }`}
            title={soundEnabled ? 'Suara Aktif' : 'Suara Mute'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Network Sync Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleOnlineStatus}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-2 transition cursor-pointer ${
                isOnline 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100' 
                  : 'bg-amber-50 text-amber-700 border border-amber-300 hover:bg-amber-100'
              }`}
              title="Klik untuk simulasi koneksi Internet Online/Offline"
            >
              {isOnline ? <Wifi className="w-4 h-4 text-emerald-600" /> : <WifiOff className="w-4 h-4 text-amber-600 animate-pulse" />}
              <span>{isOnline ? 'ONLINE' : 'OFFLINE (IndexedDB)'}</span>
            </button>

            {!isOnline && pendingSyncCount > 0 && (
              <button
                onClick={syncOfflineQueue}
                disabled={isSyncing}
                className="p-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-lg border border-amber-300 transition"
                title="Sinkronkan antrean transaksi ke Server"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>

          {/* Live Clock */}
          <div className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            {currentTime || '00:00:00'}
          </div>

        </div>

      </div>
    </header>
  );
};
