import { create } from 'zustand';
import type { Transaction } from '../types/pos';
import { db } from '../db/database';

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
      const allTx = await db.transactions.orderBy('id').reverse().toArray();
      const unSynced = allTx.filter(t => !t.isSynced);
      set({
        transactions: allTx,
        pendingSyncCount: unSynced.length
      });
    } catch (error) {
      console.error('Failed to load transactions:', error);
    }
  },

  createTransaction: async (txData) => {
    const { isOnline } = get();
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const transactionNo = `TRX-${dateStr}-${randomSuffix}`;

    const newTx: Transaction = {
      ...txData,
      transactionNo,
      createdAt: now.toISOString(),
      isSynced: isOnline // If online, mark synced; if offline, mark un-synced for offline queue
    };

    // Save to local IndexedDB immediately
    const id = await db.transactions.add(newTx);
    newTx.id = id;

    // Deduct inventory stock from IndexedDB
    for (const item of txData.items) {
      const product = await db.products.where('barcode').equals(item.barcode).first();
      if (product && product.id) {
        const newStock = Math.max(0, product.stock - item.quantity);
        await db.products.update(product.id, { stock: newStock });
      }
    }

    await get().loadTransactions();
    return newTx;
  },

  setSelectedTransaction: (tx) => set({ selectedTransaction: tx }),

  toggleOnlineStatus: () => {
    const current = get().isOnline;
    const nextState = !current;
    set({ isOnline: nextState });

    if (nextState) {
      // Auto sync when coming back online
      get().syncOfflineQueue();
    }
  },

  syncOfflineQueue: async () => {
    const { isOnline, isSyncing } = get();
    if (!isOnline || isSyncing) return;

    set({ isSyncing: true });
    try {
      const unSynced = await db.transactions.where('isSynced').equals(0).toArray();
      
      // Simulate network sync delay
      for (const tx of unSynced) {
        if (tx.id) {
          await db.transactions.update(tx.id, { isSynced: true });
        }
      }
      
      await get().loadTransactions();
    } catch (error) {
      console.error('Failed to sync offline queue:', error);
    } finally {
      set({ isSyncing: false });
    }
  }
}));
