import React, { useEffect } from 'react';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  Tag, 
  User, 
  PauseCircle, 
  ArrowRight, 
  Percent
} from 'lucide-react';
import { usePosStore } from '../../store/usePosStore';

export const CartPanel: React.FC = () => {
  const {
    cart,
    customerName,
    setCustomerName,
    cartDiscountPercent,
    setCartDiscountPercent,
    updateCartQuantity,
    updateItemDiscount,
    removeFromCart,
    clearCart,
    holdCurrentCart,
    setCheckoutOpen,
    getSubtotal,
    getDiscountTotal,
    getGrandTotal
  } = usePosStore();

  const subtotal = getSubtotal();
  const discountTotal = getDiscountTotal();
  const grandTotal = getGrandTotal();

  // Keyboard Shortcuts (F4: Hold, F8: Checkout, Esc: Clear)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F4') {
        e.preventDefault();
        holdCurrentCart();
      } else if (e.key === 'F8') {
        e.preventDefault();
        if (cart.length > 0) {
          setCheckoutOpen(true);
        }
      } else if (e.key === 'Escape') {
        if (cart.length > 0 && !document.querySelector('.modal-open')) {
          if (confirm('Kosongkan keranjang transaksi?')) {
            clearCart();
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart.length, clearCart, holdCurrentCart, setCheckoutOpen]);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div 
      id="pos-cart-panel" 
      className="flex flex-col h-full bg-white border border-slate-200 rounded-3xl p-3 sm:p-4 shadow-sm transition-all"
    >
      
      {/* Header & Customer Input */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Keranjang Transaksi</h3>
            <p className="text-xs text-slate-500">{cart.reduce((sum, item) => sum + item.quantity, 0)} item dipilih</p>
          </div>
        </div>

        {cart.length > 0 && (
          <button
            onClick={() => {
              if (confirm('Reset keranjang?')) clearCart();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
            title="Kosongkan Keranjang (Esc)"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Customer Name Input */}
      <div className="mb-3">
        <div className="relative">
          <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Nama Pelanggan / Catatan Meja (opsional)..."
            className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none transition"
          />
        </div>
      </div>

      {/* Cart Items Table List */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 mb-3">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-slate-400 mb-2 border border-slate-200">
              <ShoppingBag className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-xs font-semibold text-slate-600">Keranjang Masih Kosong</p>
            <p className="text-[11px] text-slate-400 mt-1 max-w-[200px]">
              Scan barcode barang atau klik dari katalog untuk menambahkan ke transaksi.
            </p>
          </div>
        ) : (
          cart.map((item) => {
            const itemPrice = item.product.sellPrice;
            const discountAmt = (itemPrice * item.discountPercent) / 100;
            const finalPrice = itemPrice - discountAmt;
            const itemSubtotal = finalPrice * item.quantity;

            return (
              <div
                key={item.product.barcode}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex flex-col gap-2 transition hover:border-slate-300"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 line-clamp-1">
                      {item.product.name}
                    </h5>
                    <div className="text-[10px] font-mono text-slate-500">
                      {formatRupiah(itemPrice)} / {item.product.unit} &bull; Barcode: {item.product.barcode}
                    </div>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product.barcode)}
                    className="text-slate-400 hover:text-rose-600 p-1 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Controls: Quantity & Item Discount */}
                <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                    <button
                      onClick={() => updateCartQuantity(item.product.barcode, item.quantity - 1)}
                      className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center text-xs font-mono font-bold text-emerald-700">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateCartQuantity(item.product.barcode, item.quantity + 1)}
                      className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Item Discount Input */}
                  <div className="flex items-center gap-1">
                    <Percent className="w-3 h-3 text-slate-400" />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={item.discountPercent || ''}
                      onChange={(e) => updateItemDiscount(item.product.barcode, parseFloat(e.target.value) || 0)}
                      placeholder="Diskon %"
                      className="w-16 bg-white border border-slate-200 text-center text-xs font-mono text-amber-700 rounded-lg py-1 outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Item Subtotal */}
                  <div className="text-xs font-mono font-bold text-slate-900">
                    {formatRupiah(itemSubtotal)}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Cart Summary & Total Calculations */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2 mb-3">
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>Subtotal</span>
          <span className="font-mono text-slate-900">{formatRupiah(subtotal)}</span>
        </div>

        {/* Global Cart Discount */}
        <div className="flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-amber-600" />
            <span>Diskon Nota (%)</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              max="100"
              value={cartDiscountPercent || ''}
              onChange={(e) => setCartDiscountPercent(parseFloat(e.target.value) || 0)}
              placeholder="0%"
              className="w-14 bg-white border border-slate-200 text-center text-xs font-mono text-amber-700 rounded-lg py-0.5 outline-none focus:border-amber-500"
            />
            <span className="font-mono text-amber-700">- {formatRupiah(discountTotal)}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-800">TOTAL BAYAR</span>
            <p className="text-[10px] text-slate-400">Termasuk PPN 0%</p>
          </div>
          <div className="text-lg font-mono font-extrabold text-emerald-700">
            {formatRupiah(grandTotal)}
          </div>
        </div>
      </div>

      {/* Action Buttons & Hotkeys */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={holdCurrentCart}
          disabled={cart.length === 0}
          className="py-2.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer border border-slate-200"
        >
          <PauseCircle className="w-4 h-4 text-amber-600" />
          <span>Tunda (F4)</span>
        </button>

        <button
          onClick={() => setCheckoutOpen(true)}
          disabled={cart.length === 0}
          className="py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition cursor-pointer"
        >
          <span>Bayar Sekarang (F8)</span>
          <ArrowRight className="w-4 h-4 stroke-[3]" />
        </button>
      </div>

    </div>
  );
};
