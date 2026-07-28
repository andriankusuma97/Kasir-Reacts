import { useEffect, useRef } from 'react';

interface UseBarcodeScannerProps {
  onScan: (barcode: string, timeMs: number) => void;
  enabled?: boolean;
}

export function useBarcodeScanner({ onScan, enabled = true }: UseBarcodeScannerProps) {
  const bufferRef = useRef<string>('');
  const lastKeyTimeRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore functional hotkeys like F1, F2, Escape, Tab, etc.
      if (['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'Escape', 'Tab'].includes(event.key)) {
        return;
      }

      // Check if user is typing inside an explicit input/textarea field
      const activeElement = document.activeElement;
      const isInput = activeElement && (
        activeElement.tagName === 'INPUT' || 
        activeElement.tagName === 'TEXTAREA' || 
        activeElement.getAttribute('contenteditable') === 'true'
      );

      // If typing in input, only hijack if typing speed is extremely fast (< 35ms per character typical of barcode scanners)
      const now = performance.now();
      const timeDiff = now - lastKeyTimeRef.current;
      lastKeyTimeRef.current = now;

      if (timeDiff > 100 && !isInput) {
        // Slow keypress -> Reset buffer
        bufferRef.current = '';
        startTimeRef.current = now;
      }

      if (event.key === 'Enter') {
        const barcode = bufferRef.current.trim();
        if (barcode.length >= 3) {
          const totalScanTime = Math.max(1, Math.round(now - startTimeRef.current));
          onScan(barcode, totalScanTime);
          bufferRef.current = '';
          
          if (!isInput) {
            event.preventDefault();
          }
        }
      } else if (event.key.length === 1) {
        if (bufferRef.current.length === 0) {
          startTimeRef.current = now;
        }
        bufferRef.current += event.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onScan, enabled]);
}
