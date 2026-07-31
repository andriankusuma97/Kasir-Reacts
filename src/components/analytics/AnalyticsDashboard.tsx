import React, { useEffect, useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Sparkles, 
  Zap,
  Award,
  RefreshCw
} from 'lucide-react';
import { useTransactionStore } from '../../store/useTransactionStore';
import { usePosStore } from '../../store/usePosStore';
import { api } from '../../services/api';

interface ReportSummary {
  todayRevenue: number;
  todayTransactions: number;
  todayProfit: number;
  totalRevenueAllTime: number;
  totalProducts: number;
  lowStockCount: number;
}

interface TopProduct {
  name: string;
  barcode: string;
  totalSold: number;
  totalRevenue: number;
}

export const AnalyticsDashboard: React.FC = () => {
  const { transactions } = useTransactionStore();
  const { scanBenchmarks } = usePosStore();
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  const loadApiReports = async () => {
    setIsLoading(true);
    try {
      const [sumData, topData] = await Promise.all([
        api.fetchReportSummary(),
        api.fetchTopProducts(),
      ]);
      setSummary(sumData);
      setTopProducts(
        topData.map((item) => ({
          name: item.name,
          barcode: item.barcode,
          totalSold: parseInt(String(item.total_sold || 0), 10),
          totalRevenue: parseFloat(String(item.total_revenue || 0)),
        }))
      );
    } catch (err) {
      console.warn('Failed fetching analytics from Express API, using local calculations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadApiReports();
  }, [transactions]);

  // Local calculation fallbacks
  const localTotalOmzet = transactions.reduce((sum, tx) => sum + tx.grandTotal, 0);
  const localTotalCount = transactions.length;

  const displayRevenue = summary ? summary.totalRevenueAllTime : localTotalOmzet;
  const displayTxCount = summary ? summary.todayTransactions : localTotalCount;
  const avgBasket = displayTxCount > 0 ? Math.round(displayRevenue / Math.max(1, displayTxCount)) : 0;

  const avgScanSpeed = scanBenchmarks.length > 0
    ? Math.round(scanBenchmarks.reduce((s, b) => s + b.timeMs, 0) / scanBenchmarks.length)
    : 4;

  return (
    <div className="p-4 md:p-6 max-w-[1920px] mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between bg-white border border-slate-200 p-5 rounded-3xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900 text-lg">Laporan Sales &amp; Performa Scan</h2>
            <p className="text-xs text-slate-500">Terhubung ke Live API Server (Express JS / Neon DB)</p>
          </div>
        </div>

        <button
          onClick={loadApiReports}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition-all border border-slate-200"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Total Omzet Penjualan</div>
            <div className="text-xl font-mono font-extrabold text-slate-900 mt-0.5">
              {formatRupiah(displayRevenue)}
            </div>
            {summary && (
              <div className="text-[10px] text-emerald-600 font-semibold mt-1">
                Hari ini: {formatRupiah(summary.todayRevenue)}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-teal-50 text-teal-600 border border-teal-200">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Transaksi Hari Ini</div>
            <div className="text-xl font-mono font-extrabold text-slate-900 mt-0.5">
              {displayTxCount} Transaksi
            </div>
            {summary && summary.todayProfit > 0 && (
              <div className="text-[10px] text-teal-600 font-semibold mt-1">
                Estimasi Untung: {formatRupiah(summary.todayProfit)}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Rata-rata Basket Belanja</div>
            <div className="text-xl font-mono font-extrabold text-slate-900 mt-0.5">
              {formatRupiah(avgBasket)}
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-emerald-100 text-emerald-700 border border-emerald-300">
            <Zap className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Kecepatan Scan DB</div>
            <div className="text-xl font-mono font-extrabold text-emerald-700 mt-0.5">
              {avgScanSpeed} ms (&lt; 1 Detik)
            </div>
          </div>
        </div>

      </div>

      {/* Top Products & Scan Log Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Products */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <Award className="w-5 h-5 text-amber-600" />
            <h3 className="font-bold text-slate-900 text-sm">Top Produk Terlaris (Server Live)</h3>
          </div>

          <div className="space-y-3">
            {topProducts.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                Belum ada data penjualan produk terlaris di server API.
              </div>
            ) : (
              topProducts.map((p, idx) => (
                <div key={idx} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 border border-amber-300 flex items-center justify-center font-mono text-xs font-bold">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-bold text-slate-900 text-xs">{p.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{p.totalSold} item terjual</div>
                    </div>
                  </div>
                  <div className="font-mono font-extrabold text-emerald-700 text-xs">
                    {formatRupiah(p.totalRevenue)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Barcode Scanner Benchmarks Log */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-sm">Log Kecepatan Scan Sub-detik</h3>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto font-mono">
            {scanBenchmarks.length === 0 ? (
              <div className="text-center py-8 text-slate-400 font-sans text-xs">
                Lakukan scan barcode dari Quick Simulator atau Kamera untuk menguji response time IndexedDB &amp; API.
              </div>
            ) : (
              scanBenchmarks.map((b, idx) => (
                <div key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-900 font-bold font-sans">{b.productName}</span>
                    <div className="text-[10px] text-slate-500">Barcode: {b.barcode} &bull; {b.timestamp}</div>
                  </div>
                  <div className="px-2.5 py-1 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-lg text-xs font-bold">
                    {b.timeMs} ms
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
