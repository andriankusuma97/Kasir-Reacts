import Dexie, { type Table } from 'dexie';
import type { Product, Transaction, Category } from '../types/pos';

export class PosDatabase extends Dexie {
  products!: Table<Product, number>;
  transactions!: Table<Transaction, number>;
  categories!: Table<Category, number>;

  constructor() {
    super('KasirKilatDB');
    this.version(1).stores({
      products: '++id, &barcode, &sku, name, category, sellPrice, stock',
      transactions: '++id, &transactionNo, createdAt, paymentMethod, isSynced',
      categories: '++id, &name'
    });
  }

  // Fast barcode lookup (< 5ms response time)
  async getProductByBarcode(barcode: string): Promise<Product | undefined> {
    const cleanBarcode = barcode.trim();
    if (!cleanBarcode) return undefined;
    
    // First try exact index match on barcode
    let product = await this.products.where('barcode').equals(cleanBarcode).first();
    if (product) return product;

    // Fallback search SKU
    product = await this.products.where('sku').equals(cleanBarcode).first();
    return product;
  }

  // Fast text search
  async searchProducts(query: string, category?: string): Promise<Product[]> {
    let collection = this.products.toCollection();

    if (category && category !== 'Semua') {
      collection = this.products.where('category').equals(category);
    }

    const all = await collection.toArray();
    if (!query.trim()) return all;

    const lowerQuery = query.toLowerCase().trim();
    return all.filter(p => 
      p.name.toLowerCase().includes(lowerQuery) || 
      p.barcode.includes(lowerQuery) || 
      p.sku.toLowerCase().includes(lowerQuery)
    );
  }
}

export const db = new PosDatabase();
