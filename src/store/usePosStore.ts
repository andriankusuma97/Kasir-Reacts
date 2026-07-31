import { create } from 'zustand';
import type { CartItem, HoldCart, Product, ScanBenchmark } from '../types/pos';
import { soundService } from '../services/soundService';
import { api } from '../services/api';

interface PosState {
  // Active Cart
  cart: CartItem[];
  customerName: string;
  cartNote: string;
  cartDiscountPercent: number;
  
  // Hold Carts
  holdCarts: HoldCart[];
  
  // Scanner & Benchmarks
  soundEnabled: boolean;
  scanBenchmarks: ScanBenchmark[];
  isScanningCamera: boolean;
  
  // Navigation & Modals
  activeTab: 'pos' | 'products' | 'transactions' | 'analytics';
  isCheckoutOpen: boolean;
  isHoldModalOpen: boolean;
  isScannerModalOpen: boolean;
  
  // Actions
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (barcode: string, quantity: number) => void;
  updateItemDiscount: (barcode: string, discountPercent: number) => void;
  removeFromCart: (barcode: string) => void;
  clearCart: () => void;
  setCustomerName: (name: string) => void;
  setCartDiscountPercent: (percent: number) => void;
  
  // Hold Cart Actions
  loadHoldCarts: () => Promise<void>;
  holdCurrentCart: () => Promise<void>;
  resumeHoldCart: (id: string) => Promise<void>;
  deleteHoldCart: (id: string) => Promise<void>;
  
  // Sound & Settings
  toggleSound: () => void;
  recordBenchmark: (barcode: string, productName: string, timeMs: number) => void;

  // UI state
  setActiveTab: (tab: 'pos' | 'products' | 'transactions' | 'analytics') => void;
  setCheckoutOpen: (open: boolean) => void;
  setHoldModalOpen: (open: boolean) => void;
  setScannerModalOpen: (open: boolean) => void;
  
  // Calculations
  getSubtotal: () => number;
  getDiscountTotal: () => number;
  getTaxTotal: () => number;
  getGrandTotal: () => number;
}

export const usePosStore = create<PosState>((set, get) => ({
  cart: [],
  customerName: '',
  cartNote: '',
  cartDiscountPercent: 0,
  
  holdCarts: [],
  
  soundEnabled: true,
  scanBenchmarks: [],
  isScanningCamera: false,
  
  activeTab: 'pos',
  isCheckoutOpen: false,
  isHoldModalOpen: false,
  isScannerModalOpen: false,

  addToCart: (product: Product, quantity = 1) => {
    const { cart } = get();
    const existingIndex = cart.findIndex(item => item.product.barcode === product.barcode);
    
    soundService.playScanBeep();

    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += quantity;
      set({ cart: updated });
    } else {
      set({ cart: [...cart, { product, quantity, discountPercent: 0 }] });
    }
  },

  updateCartQuantity: (barcode: string, quantity: number) => {
    soundService.playClickSound();
    const { cart } = get();
    if (quantity <= 0) {
      get().removeFromCart(barcode);
      return;
    }
    const updated = cart.map(item => 
      item.product.barcode === barcode ? { ...item, quantity } : item
    );
    set({ cart: updated });
  },

  updateItemDiscount: (barcode: string, discountPercent: number) => {
    const { cart } = get();
    const updated = cart.map(item => 
      item.product.barcode === barcode ? { ...item, discountPercent: Math.max(0, Math.min(100, discountPercent)) } : item
    );
    set({ cart: updated });
  },

  removeFromCart: (barcode: string) => {
    soundService.playClickSound();
    const { cart } = get();
    set({ cart: cart.filter(item => item.product.barcode !== barcode) });
  },

  clearCart: () => {
    soundService.playClickSound();
    set({ cart: [], customerName: '', cartNote: '', cartDiscountPercent: 0 });
  },

  setCustomerName: (name: string) => set({ customerName: name }),
  setCartDiscountPercent: (percent: number) => set({ cartDiscountPercent: percent }),

  // Hold Carts API Integration
  loadHoldCarts: async () => {
    try {
      const fetched = await api.fetchHoldCarts();
      set({ holdCarts: fetched });
    } catch (error) {
      console.warn('Failed to load hold carts from API:', error);
    }
  },

  holdCurrentCart: async () => {
    const { cart, customerName, cartNote, holdCarts } = get();
    if (cart.length === 0) return;

    soundService.playClickSound();

    const newHold: HoldCart = {
      id: `HOLD-${Date.now()}`,
      customerName: customerName.trim() || `Pelanggan #${holdCarts.length + 1}`,
      items: [...cart],
      createdAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      note: cartNote
    };

    // Save to Express server API
    try {
      await api.saveHoldCart(newHold);
      await get().loadHoldCarts();
    } catch (error) {
      console.error('Failed saving hold cart to API:', error);
      // Fallback state update
      set({ holdCarts: [newHold, ...holdCarts] });
    }

    set({
      cart: [],
      customerName: '',
      cartNote: '',
      isHoldModalOpen: false
    });
  },

  resumeHoldCart: async (id: string) => {
    const { holdCarts } = get();
    const target = holdCarts.find(h => h.id === id);
    if (!target) return;

    soundService.playClickSound();

    // Remove from API
    try {
      await api.deleteHoldCart(id);
      await get().loadHoldCarts();
    } catch (error) {
      console.error('Failed deleting hold cart from API:', error);
      set({ holdCarts: holdCarts.filter(h => h.id !== id) });
    }

    set({
      cart: target.items,
      customerName: target.customerName,
      cartNote: target.note || '',
      isHoldModalOpen: false
    });
  },

  deleteHoldCart: async (id: string) => {
    const { holdCarts } = get();
    soundService.playClickSound();

    try {
      await api.deleteHoldCart(id);
      await get().loadHoldCarts();
    } catch (error) {
      console.error('Failed deleting hold cart from API:', error);
      set({ holdCarts: holdCarts.filter(h => h.id !== id) });
    }
  },

  toggleSound: () => {
    const current = get().soundEnabled;
    soundService.enabled = !current;
    set({ soundEnabled: !current });
  },

  recordBenchmark: (barcode: string, productName: string, timeMs: number) => {
    const { scanBenchmarks } = get();
    const newBenchmark: ScanBenchmark = {
      barcode,
      productName,
      timeMs,
      timestamp: new Date().toLocaleTimeString('id-ID')
    };
    set({ scanBenchmarks: [newBenchmark, ...scanBenchmarks].slice(0, 10) });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  setCheckoutOpen: (open) => set({ isCheckoutOpen: open }),
  setHoldModalOpen: (open) => set({ isHoldModalOpen: open }),
  setScannerModalOpen: (open) => set({ isScannerModalOpen: open }),

  // Calculations
  getSubtotal: () => {
    const { cart } = get();
    return cart.reduce((total, item) => {
      const itemPrice = item.product.sellPrice;
      const discount = (itemPrice * item.discountPercent) / 100;
      return total + (itemPrice - discount) * item.quantity;
    }, 0);
  },

  getDiscountTotal: () => {
    const { getSubtotal, cartDiscountPercent } = get();
    const subtotal = getSubtotal();
    return (subtotal * cartDiscountPercent) / 100;
  },

  getTaxTotal: () => {
    return 0;
  },

  getGrandTotal: () => {
    const { getSubtotal, getDiscountTotal } = get();
    return Math.max(0, getSubtotal() - getDiscountTotal());
  }
}));
