import { create } from 'zustand';
import type { Transaction } from '../types/pos';
import { db } from '../db/database';
import { api } from '../services/api';
import { useProductStore } from './useProductStore';

interface TransactionState {
  transactions: Transaction[];
  pendingSyncCount: number;
  isOnline: boolean;
  isSyncing: boolean;
  selectedTransaction: Transaction | null;

  // Actions
  loadTransactions: () => Promise<void>;
  createTransaction: (txData: Omit<Transaction, 'id' | 'transactionNo' | 'createdAt' | 'isSynced'>) => Promise<Transaction>;
  setSelectedTransaction: (tx: Transaction | null) => void;
  toggleOnlineStatus: () => void;
  syncOfflineQueue: () => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  pendingSyncCount: 0,
  isOnline: true,
  isSyncing: false,
  selectedTransaction: null,

  loadTransactions: async () => {
    try {
      // 1. Try to fetch from Express API
      const apiTxList = await api.fetchTransactions();
      
      // Update store state
      set({
        transactions: apiTxList,
        pendingSyncCount: 0
      });

      // Cache to Dexie
      try {
        await db.transactions.clear();
        await db.transactions.bulkPut(apiTxList);
      } catch (dbErr) {
        console.warn('Failed to cache transactions in Dexie:', dbErr);
      }
    } catch (error) {
      console.warn('Failed to load transactions from API, falling back to IndexedDB:', error);
      try {
        const allTx = await db.transactions.orderBy('id').reverse().toArray();
        const unSynced = allTx.filter(t => !t.isSynced);
        set({
          transactions: allTx,
          pendingSyncCount: unSynced.length
        });
      } catch (idbErr) {
        console.error('Failed IndexedDB transaction load:', idbErr);
      }
    }
  },

  createTransaction: async (txData) => {
    const { isOnline } = get();
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const generatedTxNo = `TRX-${dateStr}-${randomSuffix}`;

    if (isOnline) {
      try {
        // Send to Express API (server updates DB and deducts stock)
        const createdTx = await api.createTransaction({
          ...txData,
          transactionNo: generatedTxNo,
        });

        // Save to Dexie cache
        try {
          await db.transactions.put(createdTx);
        } catch (err) {
          console.warn('Dexie put error:', err);
        }

        // Refresh products stock from API
        useProductStore.getState().loadProducts();
        await get().loadTransactions();

        return createdTx;
      } catch (apiErr) {
        console.error('API createTransaction failed, saving offline:', apiErr);
      }
    }

    // Fallback: Save offline to Dexie
    const offlineTx: Transaction = {
      ...txData,
      transactionNo: generatedTxNo,
      createdAt: now.toISOString(),
      isSynced: false
    };

    const id = await db.transactions.add(offlineTx);
    offlineTx.id = id;

    // Deduct stock in local Dexie database
    for (const item of txData.items) {
      const product = await db.products.where('barcode').equals(item.barcode).first();
      if (product && product.id) {
        const newStock = Math.max(0, product.stock - item.quantity);
        await db.products.update(product.id, { stock: newStock });
      }
    }

    await get().loadTransactions();
    return offlineTx;
  },

  setSelectedTransaction: (tx) => set({ selectedTransaction: tx }),

  toggleOnlineStatus: () => {
    const current = get().isOnline;
    const nextState = !current;
    set({ isOnline: nextState });

    if (nextState) {
      get().syncOfflineQueue();
    }
  },

  syncOfflineQueue: async () => {
    const { isOnline, isSyncing } = get();
    if (!isOnline || isSyncing) return;

    set({ isSyncing: true });
    try {
      const unSynced = await db.transactions.where('isSynced').equals(0).toArray();
      
      for (const tx of unSynced) {
        try {
          await api.createTransaction(tx);
          if (tx.id) {
            await db.transactions.update(tx.id, { isSynced: true });
          }
        } catch (err) {
          console.error(`Failed to sync transaction ${tx.transactionNo}:`, err);
        }
      }
      
      await get().loadTransactions();
      useProductStore.getState().loadProducts();
    } catch (error) {
      console.error('Failed to sync offline queue:', error);
    } finally {
      set({ isSyncing: false });
    }
  }
}));
