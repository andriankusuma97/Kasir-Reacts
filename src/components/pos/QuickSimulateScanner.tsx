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
    <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm mb-4">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
        
        {/* Title & Hardware Status */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-slate-900 tracking-wide uppercase">Quick Scan Simulator</span>
              <span className="flex items-center gap-1 text-[10px] font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> USB Barcode Ready
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Klik item untuk uji kecepatan scan barcode IndexedDB (&lt; 10ms)</p>
          </div>
        </div>

        {/* Instant Scan Preset Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto w-full lg:w-auto py-1 scrollbar-none">
          {sampleBarcodes.map((item) => (
            <button
              key={item.code}
              onClick={() => handleSimulateScan(item.code)}
              className="group px-3 py-1.5 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 rounded-xl text-left transition-all shrink-0 flex items-center gap-2 cursor-pointer"
            >
              <Barcode className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
              <div>
                <div className="text-xs font-bold text-slate-800 group-hover:text-emerald-700">
                  {item.name}
                </div>
                <div className="text-[10px] font-mono text-slate-500">
                  {item.code}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Open Camera Scanner Button */}
        <button
          onClick={() => setScannerModalOpen(true)}
          className="w-full lg:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition shrink-0 cursor-pointer"
        >
          <Camera className="w-4 h-4" />
          <span>Buka Kamera Scan</span>
        </button>

      </div>
    </div>
  );
};
