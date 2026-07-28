import React from 'react';
import { Camera, Zap, Barcode, CheckCircle2 } from 'lucide-react';
import { usePosStore } from '../../store/usePosStore';
import { db } from '../../db/database';

export const QuickSimulateScanner: React.FC = () => {
  const { addToCart, recordBenchmark, setScannerModalOpen } = usePosStore();

  const handleSimulateScan = async (barcode: string) => {
    const startTime = performance.now();
    const product = await db.getProductByBarcode(barcode);
    const endTime = performance.now();
    const duration = Math.max(1, Math.round(endTime - startTime));

    if (product) {
      addToCart(product);
      recordBenchmark(barcode, product.name, duration);

      // Visual flash pulse on active container
      const container = document.getElementById('pos-cart-panel');
      if (container) {
        container.classList.add('scan-flash-active');
        setTimeout(() => container.classList.remove('scan-flash-active'), 350);
      }
    }
  };

  const sampleBarcodes = [
    { name: 'Indomie Goreng', code: '8998866200114', tag: 'Mie' },
    { name: 'Aqua 600ml', code: '8998000000012', tag: 'Air' },
    { name: 'Teh Botol Sosro', code: '8999908123456', tag: 'Teh' },
    { name: 'Ultra Milk Cokelat', code: '8991001100223', tag: 'Susu' },
    { name: 'Silverqueen Cashew', code: '8998899001122', tag: 'Cokelat' },
    { name: 'Kopi Kapal Api', code: '8999908100112', tag: 'Kopi' },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-2.5 sm:p-3 shadow-sm mb-3 overflow-hidden">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-2.5 sm:gap-3 w-full">

        {/* Title & Hardware Status */}
        <div className="flex items-center justify-between sm:justify-start gap-2.5 w-full lg:w-auto shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 shrink-0">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] sm:text-xs font-extrabold text-slate-900 tracking-wide uppercase whitespace-nowrap">Quick Scan Simulator</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded text-emerald-700 border border-emerald-200 whitespace-nowrap">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" /> USB Ready
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-500 whitespace-nowrap">Klik item untuk simulasikan scan barcode (&lt; 10ms)</p>
            </div>
          </div>

          <button
            onClick={() => setScannerModalOpen(true)}
            className="lg:hidden px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition shrink-0 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Kamera</span>
          </button>
        </div>

        {/* Instant Scan Preset Buttons (Flex-1 min-w-0 for clean container bounds) */}
        <div className="flex items-center gap-2 overflow-x-auto w-full lg:flex-1 lg:min-w-0 py-0.5 scrollbar-none">
          {sampleBarcodes.map((item) => (
            <button
              key={item.code}
              onClick={() => handleSimulateScan(item.code)}
              className="group px-2.5 sm:px-3 py-1 sm:py-1.5 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 rounded-xl text-left transition-all shrink-0 flex items-center gap-2 cursor-pointer"
            >
              <Barcode className="w-3.5 h-3.5 text-emerald-600 group-hover:scale-110 transition-transform shrink-0" />
              <div>
                <div className="text-[11px] sm:text-xs font-bold text-slate-800 group-hover:text-emerald-700 whitespace-nowrap">
                  {item.name}
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono text-slate-400">
                  {item.code}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Open Camera Scanner Button (Desktop) */}
        <button
          onClick={() => setScannerModalOpen(true)}
          className="hidden lg:flex px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition shrink-0 cursor-pointer whitespace-nowrap"
        >
          <Camera className="w-4 h-4" />
          <span>Buka Kamera Scan</span>
        </button>

      </div>
    </div>
  );
};
