import React, { useEffect } from 'react';
import { 
  History, 
  Printer, 
  RefreshCw, 
  CheckCircle2, 
  Clock
} from 'lucide-react';
import { useTransactionStore } from '../../store/useTransactionStore';
import type { Transaction } from '../../types/pos';

interface TransactionHistoryProps {
  onReprintReceipt: (transaction: Transaction) => void;
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({ onReprintReceipt }) => {
  const { 
    transactions, 
    loadTransactions, 
    pendingSyncCount, 
    syncOfflineQueue, 
    isSyncing,
    isOnline 
  } = useTransactionStore();

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="p-4 md:p-6 max-w-[1920px] mx-auto space-y-6">
      
      {/* Header & Sync Status */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-slate-200 p-5 rounded-3xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900 text-lg">Riwayat Transaksi &amp; Sinkronisasi</h2>
            <p className="text-xs text-slate-500">Database Offline-First IndexedDB Lokal &bull; Auto-sync saat online</p>
          </div>
        </div>

        {/* Sync Controls */}
        <div className="flex items-center gap-3">
          <div className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            pendingSyncCount === 0
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}>
            <Clock className="w-4 h-4" />
            <span>{pendingSyncCount} Transaksi Offline Pending</span>
          </div>

          <button
            onClick={syncOfflineQueue}
            disabled={isSyncing || !isOnline || pendingSyncCount === 0}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition cursor-pointer shadow-md"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Sekarang'}</span>
          </button>
        </div>
      </div>

      {/* Transactions List Table */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">No. Transaksi / Waktu</th>
                <th className="py-3.5 px-4">Pelanggan</th>
                <th className="py-3.5 px-4">Jumlah Item</th>
                <th className="py-3.5 px-4">Metode Bayar</th>
                <th className="py-3.5 px-4 text-right">Total Belanja</th>
                <th className="py-3.5 px-4 text-center">Status Sync Server</th>
                <th className="py-3.5 px-4 text-right">Struk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-sans text-xs">
                    Belum ada transaksi penjualan recorded.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.transactionNo} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 text-xs">{tx.transactionNo}</div>
                      <div className="text-[10px] text-slate-500 font-sans mt-0.5">
                        {new Date(tx.createdAt).toLocaleString('id-ID')}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-sans text-slate-700">
                      {tx.customerName || 'Umum'}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {tx.items.reduce((s, i) => s + i.quantity, 0)} item ({tx.items.length} jenis)
                    </td>
                    <td className="py-3 px-4 font-sans">
                      <span className="px-2.5 py-0.5 bg-slate-100 border border-slate-200 text-slate-700 rounded text-[11px] font-semibold">
                        {tx.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-emerald-700">
                      {formatRupiah(tx.grandTotal)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {tx.isSynced ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-sans font-bold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Synced Cloud
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-[10px] font-sans font-bold">
                          <Clock className="w-3 h-3 text-amber-600" /> Pending Sync
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onReprintReceipt(tx)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-sans text-xs font-semibold rounded-lg flex items-center gap-1.5 transition ml-auto border border-slate-200"
                      >
                        <Printer className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Struk</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
