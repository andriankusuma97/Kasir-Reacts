import React, { useEffect, useRef, useState } from 'react';
import { X, Camera, AlertCircle, RefreshCw } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { usePosStore } from '../../store/usePosStore';
import { db } from '../../db/database';

export const BarcodeScannerModal: React.FC = () => {
  const { isScannerModalOpen, setScannerModalOpen, addToCart, recordBenchmark } = usePosStore();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scanning, setScanning] = useState<boolean>(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    if (!isScannerModalOpen) return;

    let html5QrCode: Html5Qrcode | null = null;

    const startScanner = async () => {
      try {
        setErrorMsg(null);
        setScanning(true);

        html5QrCode = new Html5Qrcode('barcode-reader');
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 20,
            qrbox: { width: 280, height: 180 },
            aspectRatio: 1.5,
          },
          async (decodedText) => {
            const startTime = performance.now();
            const product = await db.getProductByBarcode(decodedText);
            const endTime = performance.now();
            const timeMs = Math.max(1, Math.round(endTime - startTime));

            if (product) {
              addToCart(product);
              recordBenchmark(decodedText, product.name, timeMs);
              setScannerModalOpen(false);
            } else {
              setErrorMsg(`Barcode "${decodedText}" tidak ditemukan di database IndexedDB.`);
            }
          },
          () => {
            // Frame scan loop error (normal when no code visible)
          }
        );
      } catch (err) {
        console.error('Camera barcode scanner error:', err);
        setErrorMsg('Kamera tidak diizinkan atau tidak ditemukan. Anda dapat menggunakan Quick Scan Simulator atau USB Barcode Gun.');
        setScanning(false);
      }
    };

    startScanner();

    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {}).finally(() => {
          scannerRef.current?.clear();
          scannerRef.current = null;
        });
      }
    };
  }, [isScannerModalOpen, addToCart, recordBenchmark, setScannerModalOpen]);

  if (!isScannerModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Scan Barcode Kamera</h3>
              <p className="text-xs text-slate-500">Arahkan barcode ke area kotak di bawah</p>
            </div>
          </div>
          <button
            onClick={() => setScannerModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Scanner Area */}
        <div className="p-5 flex flex-col items-center">
          <div 
            id="barcode-reader" 
            className="w-full h-64 bg-slate-900 border-2 border-dashed border-emerald-500 rounded-2xl overflow-hidden relative shadow-inner"
          ></div>

          {errorMsg && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-start gap-2.5 w-full">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>{errorMsg}</div>
            </div>
          )}

          {scanning && !errorMsg && (
            <div className="mt-3 flex items-center gap-2 text-xs text-emerald-700 font-mono">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Scanning live camera feed...</span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-center">
          <button
            onClick={() => setScannerModalOpen(false)}
            className="w-full py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-xs rounded-xl transition"
          >
            Tutup Scanner
          </button>
        </div>

      </div>
    </div>
  );
};
