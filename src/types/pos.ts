export interface Product {
  id?: number;
  barcode: string;
  sku: string;
  name: string;
  category: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  unit: string; // e.g. 'pcs', 'pack', 'botol', 'kg'
  imageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  discountPercent: number; // Item level discount
  notes?: string;
}

export interface HoldCart {
  id: string;
  customerName: string;
  items: CartItem[];
  createdAt: string;
  note?: string;
}

export type PaymentMethod = 'CASH' | 'QRIS' | 'DEBIT' | 'TRANSFER';

export interface Transaction {
  id?: number;
  transactionNo: string;
  items: {
    productId?: number;
    barcode: string;
    name: string;
    sellPrice: number;
    quantity: number;
    subtotal: number;
    discountAmount: number;
  }[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  changeAmount: number;
  cashierName: string;
  customerName?: string;
  createdAt: string;
  isSynced: boolean; // For IndexedDB offline queue sync
}

export interface Category {
  id?: number;
  name: string;
  icon?: string;
}

export interface ScanBenchmark {
  barcode: string;
  productName: string;
  timeMs: number;
  timestamp: string;
}
