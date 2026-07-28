import React, { useState, useEffect } from 'react';
import { 
  X, 
  CreditCard, 
  Banknote, 
  QrCode, 
  CheckCircle2, 
  Printer, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { usePosStore } from '../../store/usePosStore';
import { useTransactionStore } from '../../store/useTransactionStore';
import type { PaymentMethod, Transaction } from '../../types/pos';
import { soundService } from '../../services/soundService';

interface CheckoutModalProps {
  onPrintReceipt: (transaction: Transaction) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ onPrintReceipt }) => {
  const { 
    isCheckoutOpen, 
    setCheckoutOpen, 
    cart, 
    customerName, 
    getGrandTotal,
    getSubtotal,
    getDiscountTotal,
    clearCart 
  } = usePosStore();

  const { createTransaction } = useTransactionStore();

  const grandTotal = getGrandTotal();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [amountPaid, setAmountPaid] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [completedTx, setCompletedTx] = useState<Transaction | null>(null);

  useEffect(() => {
    if (isCheckoutOpen) {
      setAmountPaid(getGrandTotal().toString());
      setCompletedTx(null);
    }
  }, [isCheckoutOpen]);

  if (!isCheckoutOpen) return null;

  const numericPaid = parseFloat(amountPaid) || 0;
  const changeAmount = Math.max(0, numericPaid - grandTotal);
  const isPaidSufficient = paymentMethod !== 'CASH' || numericPaid >= grandTotal;

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  const handleQuickCash = (amount: number) => {
    soundService.playClickSound();
    setAmountPaid(amount.toString());
  };

  const handleCompleteTransaction = async () => {
    if (!isPaidSufficient || isProcessing) return;

    setIsProcessing(true);

    try {
      const currentSubtotal = getSubtotal();
      const currentDiscountTotal = getDiscountTotal();
      const currentGrandTotal = grandTotal;

      const itemsPayload = cart.map(item => {
        const itemPrice = item.product.sellPrice;
        const discountAmt = (itemPrice * item.discountPercent) / 100;
        const finalPrice = itemPrice - discountAmt;
        return {
          productId: item.product.id,
          barcode: item.product.barcode,
          name: item.product.name,
          sellPrice: item.product.sellPrice,
          quantity: item.quantity,
          subtotal: finalPrice * item.quantity,
          discountAmount: discountAmt * item.quantity
        };
      });

      const tx = await createTransaction({
        items: itemsPayload,
        subtotal: currentSubtotal,
        discountTotal: currentDiscountTotal,
        taxTotal: 0,
        grandTotal: currentGrandTotal,
        paymentMethod: paymentMethod,
        amountPaid: paymentMethod === 'CASH' ? numericPaid : currentGrandTotal,
        changeAmount: paymentMethod === 'CASH' ? Math.max(0, numericPaid - currentGrandTotal) : 0,
        cashierName: 'Kasir Shift 1',
        customerName: customerName.trim() || 'Pelanggan Umum'
      });

      // Sound & Celebration
      soundService.playSuccessChime();
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });

      setCompletedTx(tx);
      clearCart();
    } catch (error) {
      console.error('Failed to complete transaction:', error);
      soundService.playErrorSound();
      alert('Gagal memproses transaksi.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Pembayaran Kasir</h3>
              <p className="text-xs text-slate-500">Pilih metode bayar &amp; hitung kembalian</p>
            </div>
          </div>
          <button
            onClick={() => setCheckoutOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        {!completedTx ? (
          <div className="p-6 space-y-5">
            
            {/* Grand Total Display Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tagihan</span>
              <div className="text-3xl font-mono font-extrabold text-emerald-600 mt-1">
                {formatRupiah(grandTotal)}
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-2 block">Metode Pembayaran</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => { setPaymentMethod('CASH'); soundService.playClickSound(); }}
                  className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                    paymentMethod === 'CASH'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-500 shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Banknote className="w-5 h-5" />
                  <span>Tunai (Cash)</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setPaymentMethod('QRIS'); soundService.playClickSound(); }}
                  className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                    paymentMethod === 'QRIS'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-500 shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <QrCode className="w-5 h-5" />
                  <span>QRIS Instant</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setPaymentMethod('DEBIT'); soundService.playClickSound(); }}
                  className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                    paymentMethod === 'DEBIT'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-500 shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  <span>Kartu Debit</span>
                </button>
              </div>
            </div>

            {/* CASH SECTION */}
            {paymentMethod === 'CASH' && (
              <div className="space-y-4">
                
                {/* Quick Cash Presets */}
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Uang Cepat</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickCash(grandTotal)}
                      className="py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-mono font-bold rounded-xl transition"
                    >
                      Uang Pas
                    </button>
                    {[10000, 20000, 50000, 100000, 200000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handleQuickCash(amt)}
                        className="py-1.5 px-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-mono font-semibold rounded-xl transition"
                      >
                        {formatRupiah(amt)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amount Input */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Nominal Uang Diterima (Rp)</label>
                  <input
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    placeholder="Masukkan nominal uang..."
                    className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-4 py-2.5 text-base font-mono font-bold text-slate-900 outline-none transition"
                  />
                </div>

                {/* Change Result */}
                <div className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                  numericPaid >= grandTotal 
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800' 
                    : 'bg-rose-50 border-rose-300 text-rose-700'
                }`}>
                  <span className="text-xs font-bold uppercase">Kembalian Uang</span>
                  <span className="text-xl font-mono font-extrabold">
                    {formatRupiah(changeAmount)}
                  </span>
                </div>

              </div>
            )}

            {/* QRIS SECTION */}
            {paymentMethod === 'QRIS' && (
              <div className="flex flex-col items-center text-center p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <div className="p-3 bg-white border border-slate-200 rounded-xl mb-2 shadow-sm">
                  {/* Dynamic QRIS Placeholder SVG */}
                  <svg className="w-36 h-36" viewBox="0 0 100 100">
                    <rect width="100" height="100" fill="white"/>
                    <path d="M10 10h30v30h-30z M15 15h20v20h-20z M60 10h30v30h-30z M65 15h20v20h-20z M10 60h30v30h-30z M15 65h20v20h-20z M50 50h10v10h-10z M70 50h20v10h-20z M50 70h15v20h-15z M75 70h15v20h-15z" fill="black"/>
                  </svg>
                </div>
                <div className="text-xs font-bold text-slate-900">QRIS Standar Nasional</div>
                <p className="text-[11px] text-slate-500 mt-0.5">Scan dengan GoPay, OVO, ShopeePay, BCA, atau Mandiri</p>
              </div>
            )}

            {/* DEBIT SECTION */}
            {paymentMethod === 'DEBIT' && (
              <div className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <ShieldCheck className="w-8 h-8 text-emerald-600 shrink-0" />
                <div className="text-xs text-slate-600">
                  Gesek atau Tap kartu EDC Bank pada mesin terminal kasir. Total bayar pas: <span className="font-mono font-bold text-emerald-700">{formatRupiah(grandTotal)}</span>
                </div>
              </div>
            )}

            {/* Process Button */}
            <button
              onClick={handleCompleteTransaction}
              disabled={!isPaidSufficient || isProcessing}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-sm rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition cursor-pointer"
            >
              {isProcessing ? (
                <span>Memproses Pembayaran...</span>
              ) : (
                <>
                  <span>Selesaikan &amp; Simpan Transaksi</span>
                  <ArrowRight className="w-4 h-4 stroke-[3]" />
                </>
              )}
            </button>

          </div>
        ) : (
          /* SUCCESS CONFIRMATION & RECEIPT PREVIEW */
          <div className="p-6 text-center space-y-4 animate-in fade-in duration-300">
            <div className="w-16 h-16 bg-emerald-100 border border-emerald-300 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Pembayaran Sukses!</h3>
              <p className="text-xs text-slate-500 font-mono mt-0.5">{completedTx.transactionNo}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-left text-xs font-mono">
              <div className="flex justify-between text-slate-600">
                <span>Metode Bayar:</span>
                <span className="text-slate-900 font-bold">{completedTx.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Belanja:</span>
                <span className="text-emerald-700 font-bold">{formatRupiah(completedTx.grandTotal)}</span>
              </div>
              {completedTx.paymentMethod === 'CASH' && (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>Uang Diterima:</span>
                    <span className="text-slate-900">{formatRupiah(completedTx.amountPaid)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-bold pt-1 border-t border-slate-200">
                    <span>Kembalian:</span>
                    <span>{formatRupiah(completedTx.changeAmount)}</span>
                  </div>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => {
                  onPrintReceipt(completedTx);
                }}
                className="py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-md"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Struk (58/80mm)</span>
              </button>

              <button
                onClick={() => setCheckoutOpen(false)}
                className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer border border-slate-200"
              >
                Transaksi Baru
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
