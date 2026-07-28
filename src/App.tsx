import React, { useState } from 'react';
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
import { useBarcodeScanner } from './hooks/useBarcodeScanner';
import { db } from './db/database';
import type { Transaction } from './types/pos';

export const App: React.FC = () => {
  const { activeTab, addToCart, recordBenchmark } = usePosStore();
  const [activeReceiptTx, setActiveReceiptTx] = useState<Transaction | null>(null);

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

        // Flash visual indication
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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      
      {/* Header Navbar */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 p-3 md:p-5 max-w-[1920px] mx-auto w-full">
        {activeTab === 'pos' && (
          <div className="flex flex-col h-[calc(100vh-100px)]">
            
            {/* Quick Test Barcode Bar */}
            <QuickSimulateScanner />

            {/* Main Cashier POS Layout */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
              
              {/* Left Column: Product Grid (7 Cols) */}
              <div className="lg:col-span-7 xl:col-span-8 h-full min-h-0">
                <ProductGrid />
              </div>

              {/* Right Column: Cart Panel (5 Cols) */}
              <div className="lg:col-span-5 xl:col-span-4 h-full min-h-0">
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
