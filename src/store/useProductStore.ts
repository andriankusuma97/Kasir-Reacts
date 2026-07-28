import { create } from 'zustand';
import type { Product } from '../types/pos';
import { db } from '../db/database';
import { seedInitialData, INITIAL_CATEGORIES } from '../db/seedData';

interface ProductState {
  products: Product[];
  categories: string[];
  selectedCategory: string;
  searchQuery: string;
  isLoading: boolean;
  
  // Actions
  loadProducts: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: number, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  resetSeedData: () => Promise<void>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  categories: INITIAL_CATEGORIES,
  selectedCategory: 'Semua',
  searchQuery: '',
  isLoading: false,

  loadProducts: async () => {
    set({ isLoading: true });
    try {
      await seedInitialData();
      const { searchQuery, selectedCategory } = get();
      const results = await db.searchProducts(searchQuery, selectedCategory);
      set({ products: results, isLoading: false });
    } catch (error) {
      console.error('Failed to load products from IndexedDB:', error);
      set({ isLoading: false });
    }
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
    get().loadProducts();
  },

  setSelectedCategory: (category: string) => {
    set({ selectedCategory: category });
    get().loadProducts();
  },

  addProduct: async (newProd) => {
    try {
      const now = new Date().toISOString();
      await db.products.add({
        ...newProd,
        createdAt: now,
        updatedAt: now,
      });
      await get().loadProducts();
    } catch (error) {
      console.error('Failed to add product:', error);
      throw error;
    }
  },

  updateProduct: async (id: number, updatedFields) => {
    try {
      await db.products.update(id, {
        ...updatedFields,
        updatedAt: new Date().toISOString(),
      });
      await get().loadProducts();
    } catch (error) {
      console.error('Failed to update product:', error);
      throw error;
    }
  },

  deleteProduct: async (id: number) => {
    try {
      await db.products.delete(id);
      await get().loadProducts();
    } catch (error) {
      console.error('Failed to delete product:', error);
      throw error;
    }
  },

  resetSeedData: async () => {
    set({ isLoading: true });
    await db.products.clear();
    await db.categories.clear();
    await seedInitialData();
    await get().loadProducts();
  }
}));
