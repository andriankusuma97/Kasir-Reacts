import React, { useState } from 'react';
import { ShoppingBag, LayoutGrid } from 'lucide-react';
import { Navbar } from './components/layout/Navbar';
import { QuickSimulateScanner } from './components/pos/QuickSimulateScanner';
import { ProductGrid } from './components/pos/ProductGrid';
import { CartPanel } from './components/pos/CartPanel';
import { BarcodeScannerModal } from './components/pos/BarcodeScannerModal';
import { CheckoutModal } from './components/pos/CheckoutModal';
import { HoldCartModal } from './components/pos/HoldCartModal';
import { ThermalReceipt } from './components/receipt/ThermalReceipt';
import { ProductManagement } from './components/inventory/ProductManagement';
import { TransactionHistory } from './components/history/TransactionHistory';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';

import { usePosStore } from './store/usePosStore';
import { useProductStore } from './store/useProductStore';
import { useTransactionStore } from './store/useTransactionStore';
import { useBarcodeScanner } from './hooks/useBarcodeScanner';
import { db } from './db/database';
import type { Transaction, CartItem } from './types/pos';

export const App: React.FC = () => {
  const { activeTab, cart, addToCart, recordBenchmark, loadHoldCarts } = usePosStore();
  const { loadProducts } = useProductStore();
  const { loadTransactions } = useTransactionStore();
  const [activeReceiptTx, setActiveReceiptTx] = useState<Transaction | null>(null);
  const [mobilePosTab, setMobilePosTab] = useState<'grid' | 'cart'>('grid');

  React.useEffect(() => {
    loadProducts();
    loadTransactions();
    loadHoldCarts();
  }, [loadProducts, loadTransactions, loadHoldCarts]);

  const totalCartCount = cart.reduce((sum: number, item: CartItem) => sum + item.quantity, 0);

  // Hardware USB/Bluetooth Barcode Scanner listener (< 1 sec execution)
  useBarcodeScanner({
    onScan: async (barcode, _timeMs) => {
      const startTime = performance.now();
      const product = await db.getProductByBarcode(barcode);
      const endTime = performance.now();
      const dbLookupTime = Math.max(1, Math.round(endTime - startTime));

      if (product) {
        addToCart(product);
        recordBenchmark(barcode, product.name, dbLookupTime);

        // Switch to cart on mobile scan if desired
        const cartPanel = document.getElementById('pos-cart-panel');
        if (cartPanel) {
          cartPanel.classList.add('scan-flash-active');
          setTimeout(() => cartPanel.classList.remove('scan-flash-active'), 350);
        }
      }
    },
    enabled: true,
  });

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white relative overflow-x-hidden">
      {/* Background Decorative Gradient Spheres for Light Theme */}
      <div className="fixed -top-40 -left-40 w-96 h-96 bg-emerald-200/40 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed -bottom-40 -right-40 w-96 h-96 bg-teal-200/40 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Header Navbar */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 p-2 sm:p-4 md:p-5 max-w-[1920px] mx-auto w-full">
        {activeTab === 'pos' && (
          <div className="flex flex-col lg:h-[calc(100vh-85px)]">
            
            {/* Quick Test Barcode Bar */}
            <QuickSimulateScanner />

            {/* Mobile Tab Switcher (Katalog vs Keranjang) */}
            <div className="flex lg:hidden items-center bg-white p-1 rounded-2xl border border-slate-200 shadow-sm mb-3">
              <button
                onClick={() => setMobilePosTab('grid')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  mobilePosTab === 'grid'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                <span>Katalog Produk</span>
              </button>

              <button
                onClick={() => setMobilePosTab('cart')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all relative ${
                  mobilePosTab === 'cart'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Keranjang</span>
                {totalCartCount > 0 && (
                  <span className={`px-1.5 py-0.5 text-[10px] font-extrabold rounded-full ${
                    mobilePosTab === 'cart'
                      ? 'bg-white text-emerald-700'
                      : 'bg-emerald-600 text-white animate-bounce'
                  }`}>
                    {totalCartCount}
                  </span>
                )}
              </button>
            </div>

            {/* Main Cashier POS Layout */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
              
              {/* Left Column: Product Grid (7 Cols) */}
              <div className={`lg:col-span-7 xl:col-span-8 lg:h-full min-h-0 ${
                mobilePosTab === 'grid' ? 'block' : 'hidden lg:block'
              }`}>
                <ProductGrid />
              </div>

              {/* Right Column: Cart Panel (5 Cols) */}
              <div className={`lg:col-span-5 xl:col-span-4 lg:h-full min-h-0 ${
                mobilePosTab === 'cart' ? 'block' : 'hidden lg:block'
              }`}>
                <CartPanel />
              </div>

            </div>

          </div>
        )}

        {activeTab === 'products' && <ProductManagement />}
        
        {activeTab === 'transactions' && (
          <TransactionHistory 
            onReprintReceipt={(tx) => setActiveReceiptTx(tx)} 
          />
        )}

        {activeTab === 'analytics' && <AnalyticsDashboard />}
      </main>

      {/* Global Modals */}
      <BarcodeScannerModal />
      <CheckoutModal onPrintReceipt={(tx) => setActiveReceiptTx(tx)} />
      <HoldCartModal />
      
      {/* Printable Thermal Receipt Modal */}
      <ThermalReceipt 
        transaction={activeReceiptTx} 
        onClose={() => setActiveReceiptTx(null)} 
      />

    </div>
  );
};

export default App;
