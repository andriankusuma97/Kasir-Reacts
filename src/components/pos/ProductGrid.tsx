import React, { useEffect, useRef } from 'react';
import { Search, Plus, Package, Barcode } from 'lucide-react';
import { useProductStore } from '../../store/useProductStore';
import { usePosStore } from '../../store/usePosStore';
import type { Product } from '../../types/pos';

export const ProductGrid: React.FC = () => {
  const { 
    products, 
    categories, 
    selectedCategory, 
    setSelectedCategory, 
    searchQuery, 
    setSearchQuery,
    loadProducts,
    isLoading 
  } = useProductStore();

  const { addToCart } = usePosStore();
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Global hotkey F2 to focus product search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-3xl p-4 shadow-sm overflow-hidden">
      
      {/* Top Search Bar & Shortcuts */}
      <div className="flex flex-col sm:flex-row items-center gap-3 mb-4">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama produk, barcode EAN-13, atau SKU (F2)..."
            className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl pl-10 pr-12 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none transition"
          />
          <kbd className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 text-[10px] font-mono text-slate-500 bg-white border border-slate-200 rounded shadow-sm">
            F2
          </kbd>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-3 scrollbar-thin scrollbar-thumb-slate-300 shrink-0">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-slate-100 text-slate-600 border border-slate-200 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Products Grid */}
      <div className="flex-1 overflow-y-auto pr-1">
        {isLoading ? (
          <div className="flex items-center justify-center h-64 text-xs text-slate-500">
            Memuat produk dari IndexedDB...
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <Package className="w-10 h-10 text-slate-400 mb-2" />
            <p className="text-xs text-slate-600 font-medium">Tidak ada barang yang cocok dengan pencarian.</p>
            <p className="text-[11px] text-slate-400 mt-1">Coba ketik keyword lain atau scan barcode produk.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {products.map((item: Product) => (
              <div
                key={item.barcode}
                onClick={() => addToCart(item)}
                className="group bg-slate-50 hover:bg-emerald-50/40 border border-slate-200 hover:border-emerald-400 rounded-2xl p-3 flex flex-col justify-between transition-all duration-150 cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5"
              >
                <div>
                  {/* Category & Stock Pill */}
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="text-[10px] font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-full truncate">
                      {item.category}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.stock > 20 
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                        : item.stock > 0 
                        ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                        : 'bg-rose-100 text-rose-800 border border-rose-200'
                    }`}>
                      Stok: {item.stock} {item.unit}
                    </span>
                  </div>

                  {/* Product Title */}
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 line-clamp-2 mb-1.5 leading-snug">
                    {item.name}
                  </h4>

                  {/* Barcode & SKU */}
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 mb-3">
                    <Barcode className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{item.barcode}</span>
                  </div>
                </div>

                {/* Price & Quick Add Button */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <div className="text-xs font-mono font-extrabold text-emerald-700">
                    {formatRupiah(item.sellPrice)}
                  </div>
                  <button 
                    className="p-1.5 bg-emerald-100 group-hover:bg-emerald-600 text-emerald-700 group-hover:text-white rounded-lg transition"
                    title="Tambah ke Keranjang"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
