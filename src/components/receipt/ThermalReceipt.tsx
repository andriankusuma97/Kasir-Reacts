import React from 'react';
import { Printer, X } from 'lucide-react';
import type { Transaction } from '../../types/pos';

interface ThermalReceiptProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export const ThermalReceipt: React.FC<ThermalReceiptProps> = ({ transaction, onClose }) => {
  if (!transaction) return null;

  const handlePrint = () => {
    window.print();
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  const dateFormatted = new Date(transaction.createdAt).toLocaleString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Control */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50 no-print">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-emerald-600" />
            <h4 className="font-bold text-slate-900 text-xs">Preview Struk Thermal POS</h4>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PRINTABLE RECEIPT CONTAINER */}
        <div className="p-6 overflow-y-auto max-h-[70vh] bg-slate-100 flex justify-center">
          <div 
            id="printable-receipt"
            className="w-[280px] bg-white text-slate-900 font-mono text-[11px] p-4 shadow-md border border-slate-300 rounded leading-tight select-none"
          >
            {/* Store Header */}
            <div className="text-center pb-3 border-b border-dashed border-slate-400">
              <div className="font-bold text-sm uppercase tracking-wider">KASIR KILAT MART</div>
              <div className="text-[10px] text-slate-600">Jl. Raya Offline No. 88, Jakarta</div>
              <div className="text-[10px] text-slate-600">Telp/WA: 0812-3456-7890</div>
            </div>

            {/* Transaction Metadata */}
            <div className="py-2 border-b border-dashed border-slate-400 space-y-0.5 text-[10px]">
              <div className="flex justify-between">
                <span>No TRX:</span>
                <span className="font-bold">{transaction.transactionNo}</span>
              </div>
              <div className="flex justify-between">
                <span>Tgl/Jam:</span>
                <span>{dateFormatted}</span>
              </div>
              <div className="flex justify-between">
                <span>Kasir:</span>
                <span>{transaction.cashierName}</span>
              </div>
              <div className="flex justify-between">
                <span>Pelanggan:</span>
                <span>{transaction.customerName || 'Umum'}</span>
              </div>
            </div>

            {/* Items Table */}
            <div className="py-2 border-b border-dashed border-slate-400 space-y-1.5">
              {transaction.items.map((item, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="font-bold text-slate-900 line-clamp-1">{item.name}</div>
                  <div className="flex justify-between text-slate-600">
                    <span>{item.quantity} x {formatRupiah(item.sellPrice)}</span>
                    <span className="font-bold text-slate-900">{formatRupiah(item.subtotal)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Calculations & Totals */}
            <div className="py-2 border-b border-dashed border-slate-400 space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span>{formatRupiah(transaction.subtotal)}</span>
              </div>
              {transaction.discountTotal > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Diskon Nota:</span>
                  <span>- {formatRupiah(transaction.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-xs pt-1 border-t border-slate-300">
                <span>TOTAL:</span>
                <span>{formatRupiah(transaction.grandTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600 pt-1">
                <span>Bayar ({transaction.paymentMethod}):</span>
                <span>{formatRupiah(transaction.amountPaid)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Kembali:</span>
                <span>{formatRupiah(transaction.changeAmount)}</span>
              </div>
            </div>

            {/* Footer & Barcode Simulation */}
            <div className="text-center pt-3 space-y-2">
              <div className="text-[10px] text-slate-600 font-sans">
                *** TERIMA KASIH ***<br/>
                Barang yang sudah dibeli<br/>
                tidak dapat ditukar/dikembalikan.
              </div>

              {/* Barcode graphic */}
              <div className="flex flex-col items-center pt-1">
                <div className="w-40 h-8 bg-slate-900 flex items-center justify-center text-white text-[9px] font-mono tracking-[4px]">
                  |||||||||||||||||||
                </div>
                <span className="text-[9px] text-slate-500 mt-0.5">{transaction.transactionNo}</span>
              </div>
            </div>

          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center gap-2 no-print">
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Struk Now</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs rounded-xl transition cursor-pointer"
          >
            Selesai
          </button>
        </div>

      </div>
    </div>
  );
};
