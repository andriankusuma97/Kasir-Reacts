import React from 'react';
import { X, PauseCircle, Play, Trash2, Clock, User } from 'lucide-react';
import { usePosStore } from '../../store/usePosStore';

export const HoldCartModal: React.FC = () => {
  const { 
    isHoldModalOpen, 
    setHoldModalOpen, 
    holdCarts, 
    resumeHoldCart, 
    deleteHoldCart 
  } = usePosStore();

  if (!isHoldModalOpen) return null;

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
              <PauseCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Daftar Transaksi Ditunda (Hold)</h3>
              <p className="text-xs text-slate-500">Lanjutkan transaksi pelanggan sebelumnya</p>
            </div>
          </div>
          <button
            onClick={() => setHoldModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3">
          {holdCarts.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-xs">
              Belum ada transaksi yang ditunda.
            </div>
          ) : (
            holdCarts.map((item) => {
              const totalAmount = item.items.reduce((sum, i) => {
                const price = i.product.sellPrice;
                const disc = (price * i.discountPercent) / 100;
                return sum + (price - disc) * i.quantity;
              }, 0);

              return (
                <div
                  key={item.id}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 transition hover:border-slate-300"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-emerald-600" />
                        <span className="font-bold text-slate-900 text-sm">{item.customerName}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1 font-mono">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>Ditunda jam {item.createdAt} &bull; {item.items.length} jenis barang</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-mono font-extrabold text-amber-700">
                        {formatRupiah(totalAmount)}
                      </span>
                    </div>
                  </div>

                  {/* Action Resume / Delete */}
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                    <button
                      onClick={() => deleteHoldCart(item.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => resumeHoldCart(item.id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Lanjutkan Transaksi</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-center">
          <button
            onClick={() => setHoldModalOpen(false)}
            className="w-full py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs rounded-xl transition"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
