import { create } from 'zustand';
import type { Product } from '../types/pos';
import { db } from '../db/database';
import { api } from '../services/api';
import { INITIAL_CATEGORIES } from '../db/seedData';

interface ProductState {
  products: Product[];
  categories: string[];
  selectedCategory: string;
  searchQuery: string;
  isLoading: boolean;
  
  // Actions
  loadProducts: () => Promise<void>;
  loadCategories: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: number, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  addCategory: (name: string) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
  resetSeedData: () => Promise<void>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  categories: INITIAL_CATEGORIES,
  selectedCategory: 'Semua',
  searchQuery: '',
  isLoading: false,

  loadCategories: async () => {
    try {
      const catsFromApi = await api.fetchCategories();
      const catNames = Array.from(new Set(catsFromApi.map(c => c.name)));
      const combined = ['Semua', ...catNames];
      set({ categories: combined });
    } catch (error) {
      console.warn('Failed to load categories from API, using default/IndexedDB:', error);
    }
  },

  loadProducts: async () => {
    set({ isLoading: true });
    const { searchQuery, selectedCategory } = get();

    try {
      // 1. Fetch from Express API
      const apiProducts = await api.fetchProducts(searchQuery, selectedCategory);
      
      // Update state immediately from API
      set({ products: apiProducts, isLoading: false });

      // Sync local Dexie cache for ultra-fast barcode lookup (<10ms)
      try {
        await db.products.clear();
        await db.products.bulkPut(apiProducts);
      } catch (dbErr) {
        console.warn('Failed updating Dexie cache:', dbErr);
      }

      // Also refresh categories list
      get().loadCategories();
    } catch (error) {
      console.error('Failed to load products from Express API, falling back to IndexedDB:', error);
      
      // Fallback to IndexedDB offline search
      try {
        const results = await db.searchProducts(searchQuery, selectedCategory);
        set({ products: results, isLoading: false });
      } catch (idbErr) {
        console.error('Failed IndexedDB fallback:', idbErr);
        set({ isLoading: false });
      }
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
      const created = await api.createProduct(newProd);
      // Update local cache as well
      await db.products.put(created);
      await get().loadProducts();
    } catch (error) {
      console.error('Failed to add product via API:', error);
      throw error;
    }
  },

  updateProduct: async (id: number, updatedFields) => {
    try {
      const updated = await api.updateProduct(id, updatedFields);
      await db.products.put(updated);
      await get().loadProducts();
    } catch (error) {
      console.error('Failed to update product via API:', error);
      throw error;
    }
  },

  deleteProduct: async (id: number) => {
    try {
      await api.deleteProduct(id);
      await db.products.delete(id);
      await get().loadProducts();
    } catch (error) {
      console.error('Failed to delete product via API:', error);
      throw error;
    }
  },

  addCategory: async (name: string) => {
    try {
      await api.createCategory(name);
      await get().loadCategories();
    } catch (error) {
      console.error('Failed to add category:', error);
      throw error;
    }
  },

  deleteCategory: async (id: number) => {
    try {
      await api.deleteCategory(id);
      await get().loadCategories();
    } catch (error) {
      console.error('Failed to delete category:', error);
      throw error;
    }
  },

  resetSeedData: async () => {
    set({ isLoading: true });
    await get().loadProducts();
  }
}));
