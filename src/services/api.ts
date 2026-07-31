import type { Product, Category, Transaction, HoldCart } from '../types/pos';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://server-express-js-phi.vercel.app';

// Helper to convert backend product DB object to Frontend Product interface
export function mapBackendProduct(raw: any): Product {
  return {
    id: raw.id,
    barcode: raw.barcode || '',
    sku: raw.sku || '',
    name: raw.name || '',
    category: raw.category || 'Umum',
    buyPrice: typeof raw.buy_price !== 'undefined' ? parseFloat(raw.buy_price) : parseFloat(raw.buyPrice || 0),
    sellPrice: typeof raw.sell_price !== 'undefined' ? parseFloat(raw.sell_price) : parseFloat(raw.sellPrice || 0),
    stock: parseInt(raw.stock ?? 0, 10),
    unit: raw.unit || 'pcs',
    imageUrl: raw.image_url || raw.imageUrl || '',
    createdAt: raw.created_at || raw.createdAt,
    updatedAt: raw.updated_at || raw.updatedAt,
  };
}

// Helper to convert frontend Product to backend body
export function mapProductToBackend(product: Partial<Product>) {
  return {
    barcode: product.barcode,
    sku: product.sku,
    name: product.name,
    category: product.category,
    buy_price: product.buyPrice,
    sell_price: product.sellPrice,
    stock: product.stock,
    unit: product.unit,
    image_url: product.imageUrl || null,
  };
}

// Helper to convert backend transaction DB object to Frontend Transaction interface
export function mapBackendTransaction(raw: any): Transaction {
  const items = Array.isArray(raw.items)
    ? raw.items.map((item: any) => ({
        productId: item.product_id || item.productId,
        barcode: item.barcode || '',
        name: item.name || '',
        sellPrice: typeof item.sell_price !== 'undefined' ? parseFloat(item.sell_price) : parseFloat(item.sellPrice || 0),
        quantity: parseInt(item.quantity || 0, 10),
        subtotal: typeof item.subtotal !== 'undefined' ? parseFloat(item.subtotal) : 0,
        discountAmount: typeof item.discount_amount !== 'undefined' ? parseFloat(item.discount_amount) : parseFloat(item.discountAmount || 0),
      }))
    : [];

  return {
    id: raw.id,
    transactionNo: raw.transaction_no || raw.transactionNo || '',
    subtotal: parseFloat(raw.subtotal || 0),
    discountTotal: parseFloat(raw.discount_total || raw.discountTotal || 0),
    taxTotal: parseFloat(raw.tax_total || raw.taxTotal || 0),
    grandTotal: parseFloat(raw.grand_total || raw.grandTotal || 0),
    paymentMethod: raw.payment_method || raw.paymentMethod || 'CASH',
    amountPaid: parseFloat(raw.amount_paid || raw.amountPaid || 0),
    changeAmount: parseFloat(raw.change_amount || raw.changeAmount || 0),
    cashierName: raw.cashier_name || raw.cashierName || 'Kasir',
    customerName: raw.customer_name || raw.customerName || undefined,
    createdAt: raw.created_at || raw.createdAt || new Date().toISOString(),
    isSynced: true,
    items,
  };
}

// Helper to convert backend hold cart DB object to Frontend HoldCart interface
export function mapBackendHoldCart(raw: any): HoldCart {
  let items = raw.items;
  if (typeof items === 'string') {
    try {
      items = JSON.parse(items);
    } catch {
      items = [];
    }
  }

  return {
    id: String(raw.id),
    customerName: raw.customer_name || raw.customerName || 'Pelanggan Umum',
    items: Array.isArray(items) ? items : [],
    createdAt: raw.created_at ? new Date(raw.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    note: raw.note || undefined,
  };
}

export const api = {
  // PRODUCTS
  async fetchProducts(search?: string, category?: string): Promise<Product[]> {
    const url = new URL(`${API_BASE_URL}/products`);
    if (search) url.searchParams.append('search', search);
    if (category && category !== 'Semua') url.searchParams.append('category', category);

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`HTTP ${res.status}: Gagal mengambil produk`);
    const result = await res.json();
    return (result.data || []).map(mapBackendProduct);
  },

  async getProductByBarcode(barcode: string): Promise<Product | null> {
    const res = await fetch(`${API_BASE_URL}/products/barcode/${encodeURIComponent(barcode)}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}: Gagal scan barcode`);
    const result = await res.json();
    return result.data ? mapBackendProduct(result.data) : null;
  },

  async getProductById(id: number): Promise<Product | null> {
    const res = await fetch(`${API_BASE_URL}/products/${id}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const result = await res.json();
    return result.data ? mapBackendProduct(result.data) : null;
  },

  async createProduct(productData: Omit<Product, 'id'>): Promise<Product> {
    const res = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mapProductToBackend(productData)),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Gagal membuat produk');
    return mapBackendProduct(result.data);
  },

  async updateProduct(id: number, productData: Partial<Product>): Promise<Product> {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mapProductToBackend(productData)),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Gagal mengubah produk');
    return mapBackendProduct(result.data);
  },

  async deleteProduct(id: number): Promise<boolean> {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const result = await res.json();
      throw new Error(result.message || 'Gagal menghapus produk');
    }
    return true;
  },

  // CATEGORIES
  async fetchCategories(): Promise<Category[]> {
    const res = await fetch(`${API_BASE_URL}/categories`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Gagal mengambil kategori`);
    const result = await res.json();
    return result.data || [];
  },

  async createCategory(name: string, icon?: string): Promise<Category> {
    const res = await fetch(`${API_BASE_URL}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, icon: icon || null }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Gagal menambah kategori');
    return result.data;
  },

  async deleteCategory(id: number): Promise<boolean> {
    const res = await fetch(`${API_BASE_URL}/categories/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const result = await res.json();
      throw new Error(result.message || 'Gagal menghapus kategori');
    }
    return true;
  },

  // TRANSACTIONS
  async fetchTransactions(limit?: number, date?: string): Promise<Transaction[]> {
    const url = new URL(`${API_BASE_URL}/transactions`);
    if (limit) url.searchParams.append('limit', limit.toString());
    if (date) url.searchParams.append('date', date);

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`HTTP ${res.status}: Gagal mengambil transaksi`);
    const result = await res.json();
    return (result.data || []).map(mapBackendTransaction);
  },

  async getTransactionById(id: number): Promise<Transaction | null> {
    const res = await fetch(`${API_BASE_URL}/transactions/${id}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const result = await res.json();
    return result.data ? mapBackendTransaction(result.data) : null;
  },

  async createTransaction(txData: Omit<Transaction, 'id' | 'transactionNo' | 'createdAt' | 'isSynced'> & { transactionNo?: string }): Promise<Transaction> {
    const body = {
      transactionNo: txData.transactionNo,
      items: txData.items.map((item) => ({
        productId: item.productId,
        barcode: item.barcode,
        name: item.name,
        sellPrice: item.sellPrice,
        quantity: item.quantity,
        subtotal: item.subtotal,
        discountAmount: item.discountAmount || 0,
      })),
      subtotal: txData.subtotal,
      discountTotal: txData.discountTotal || 0,
      taxTotal: txData.taxTotal || 0,
      grandTotal: txData.grandTotal,
      paymentMethod: txData.paymentMethod,
      amountPaid: txData.amountPaid,
      changeAmount: txData.changeAmount,
      cashierName: txData.cashierName,
      customerName: txData.customerName,
    };

    const res = await fetch(`${API_BASE_URL}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Gagal menyimpan transaksi');
    return mapBackendTransaction(result.data);
  },

  // HOLD CARTS
  async fetchHoldCarts(): Promise<HoldCart[]> {
    const res = await fetch(`${API_BASE_URL}/hold-carts`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Gagal mengambil keranjang tahan`);
    const result = await res.json();
    return (result.data || []).map(mapBackendHoldCart);
  },

  async saveHoldCart(holdCart: HoldCart): Promise<HoldCart> {
    const body = {
      id: holdCart.id,
      customerName: holdCart.customerName,
      items: holdCart.items,
      note: holdCart.note || null,
    };

    const res = await fetch(`${API_BASE_URL}/hold-carts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Gagal menyimpan keranjang tahan');
    return mapBackendHoldCart(result.data);
  },

  async deleteHoldCart(id: string): Promise<boolean> {
    const res = await fetch(`${API_BASE_URL}/hold-carts/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const result = await res.json();
      throw new Error(result.message || 'Gagal menghapus keranjang tahan');
    }
    return true;
  },

  // REPORTS
  async fetchReportSummary() {
    const res = await fetch(`${API_BASE_URL}/reports/summary`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Gagal mengambil laporan ringkasan`);
    const result = await res.json();
    return result.data as {
      todayRevenue: number;
      todayTransactions: number;
      todayProfit: number;
      totalRevenueAllTime: number;
      totalProducts: number;
      lowStockCount: number;
    };
  },

  async fetchTopProducts() {
    const res = await fetch(`${API_BASE_URL}/reports/top-products`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Gagal mengambil produk terlaris`);
    const result = await res.json();
    return (result.data || []) as Array<{
      name: string;
      barcode: string;
      total_sold: string | number;
      total_revenue: string | number;
    }>;
  },
};
