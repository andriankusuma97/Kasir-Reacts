# ⚡ KasirKilat v2.0 - Ultra-Fast Scan & Offline-First POS System
  **Link Website** : https://kasir-reacts.vercel.app/
**KasirKilat** adalah sistem Kasir Point of Sale (POS) berbasis Web modern yang dirancang untuk toko retail offline dengan fokus utama pada **kecepatan scan barcode (< 10ms)**, **arsitektur Offline-First**, dan **pengalaman pengguna (UX) yang sangat responsif di Desktop & Mobile**.

![KasirKilat POS](https://img.shields.io/badge/Version-2.0%20POS-emerald?style=for-the-badge)
![Offline First](https://img.shields.io/badge/Database-IndexedDB%20Local-blue?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Tech-React%2019%20%7C%20TypeScript%20%7C%20Vite-teal?style=for-the-badge)

---

## 🌟 Fitur Unggulan

### 1. 🚀 Ultra-Fast Scan & Support Multidevice Barcode
- **Hardware USB/Bluetooth Scanner**: Menerima input dari alat *barcode gun* fisik secara langsung dengan eksekusi pembacaan data sub-detik (< 10ms).
- **Quick Scan Simulator**: Menyediakan preset tombol instan untuk menguji kecepatan lookup database lokal secara langsung.
- **Kamera Scan Barcode**: Pemindaian barcode EAN-13 menggunakan kamera HP atau Webcam via *html5-qrcode*.
- **Benchmark Latensi Live**: Indikator performa kecepatan pembacaan barcode yang dicatat secara *real-time*.

### 2. 📶 Offline-First Architecture (Dexie.js + IndexedDB)
- **Operasional Tanpa Koneksi Internet**: Seluruh katalog produk, transaksi, dan stok tersimpan di *browser storage IndexedDB*. Kasir tetap bisa melakukan transaksi meskipun jaringan mati total.
- **Antrean Sinkronisasi (Offline Queue)**: Transaksi offline ditandai sebagai *Pending Sync* dan akan disinkronkan otomatis ke server saat koneksi internet kembali *ONLINE*.

### 3. 🛒 Kasir POS & Manajemen Transaksi
- **Pencarian Cepat & Shortcut Keyboard**:
  - `F2` : Fokus otomatis ke input pencarian produk
  - `F4` : Tunda transaksi (*Hold Cart*)
  - `F8` : Langsung ke layar Pembayaran (*Checkout*)
  - `Esc`: Kosongkan keranjang
- **Diskon Fleksibel**: Diskon persen per-item barang dan Diskon Nota keseluruhan.
- **Tunda Transaksi (Hold Cart)**: Fitur menyimpan transaksi pelanggan saat ini untuk melayani pelanggan lain terlebih dahulu, dan dapat dipanggil kembali (*Resume*) kapan saja.

### 4. 💳 Pembayaran & Cetak Struk Thermal
- **Metode Pembayaran Lengkap**:
  - **Tunai (Cash)**: Dilengkapi tombol nominal uang cepat (*Quick Cash*) dan kalkulator uang kembalian otomatis.
  - **QRIS Standar Nasional**: Tampilan kode QRIS dinamis untuk pembayaran e-wallet.
  - **Kartu Debit / EDC**: Dukungan transaksi kartu EDC Bank.
- **Preview & Cetak Struk Thermal**: Generasi struk thermal format **58mm** dan **80mm** siap cetak (*window.print()*).

### 5. 📱 Tampilan Responsive Mobile & Light Theme Modern
- **Tampilan Terang Modern (*Light Mode*)**: Desain profesional dengan HSL Tailored Gradients, kartu berlekuk lembut, dan kontras tinggi.
- **Mobile POS Switcher**: Navigasi khusus layar ponsel untuk beralih secara mulus antara `Katalog Produk` dan `Keranjang Transaksi` beserta *counter badge* item.

### 6. 📦 Inventaris Barang & Laporan Penjualan (Analytics)
- **Katalog & Stok Barang**: CRUD lengkap produk, kode unik Barcode EAN-13 & SKU, harga beli, harga jual, serta penyesuaian stok.
- **Riwayat Transaksi**: Detail riwayat penjualan, cetak ulang struk (*reprint*), dan status *sync cloud*.
- **Laporan Sales**: Dashboard analitik total omset, keuntungan kotor (*gross profit*), grafik tren penjualan, peringkat produk terlaris, dan rasio metode pembayaran.

---

## 🛠️ Teknologi yang Digunakan

- **Frontend**: React 19, TypeScript, Vite 8
- **State Management**: Zustand
- **Database Lokal**: Dexie.js (Wrapper untuk IndexedDB)
- **Styling**: TailwindCSS v4
- **Komponen & Ikon**: Lucide React, Canvas Confetti
- **Barcode Camera Scanner**: Html5-Qrcode

---

## 💻 Panduan Memulai (Getting Started)

### Prasyarat
- **Node.js**: v18.0.0 atau yang lebih baru
- **npm** atau **yarn**

### Langkah Instalasi

1. **Clone Repository**
   ```bash
   git clone https://github.com/andriankusuma97/Kasir-Reacts.git
   cd Kasir-Reacts
   ```

2. **Install Dependensi**
   ```bash
   npm install
   ```

3. **Jalankan Server Development**
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan secara lokal di `http://localhost:5173/` (atau port berikutnya).

4. **Build untuk Produksi**
   ```bash
   npm run build
   ```

---

## 📁 Struktur Direktori Project

```text
Kasir-Reacts/
├── src/
│   ├── assets/              # Asset gambar & ikon
│   ├── components/
│   │   ├── analytics/       # Komponen Dashboard Laporan Sales
│   │   ├── history/         # Komponen Riwayat Transaksi & Sync
│   │   ├── inventory/       # Komponen Manajemen Katalog & Stok Produk
│   │   ├── layout/          # Navbar Header & Responsive Controls
│   │   ├── pos/             # Core Kasir (ProductGrid, CartPanel, QuickScanner, Modals)
│   │   └── receipt/         # Template Struk Thermal Print (58mm/80mm)
│   ├── db/                  # Skema & Inisialisasi IndexedDB (database.ts)
│   ├── hooks/               # Custom Hooks (useBarcodeScanner listener)
│   ├── services/            # Sound Service Audio Effects
│   ├── store/               # Zustand Global State (usePosStore, useTransactionStore, useProductStore)
│   ├── types/               # Type Definitions TypeScript (pos.ts)
│   ├── App.tsx              # Main Application Container & Responsive Switcher
│   ├── index.css            # Custom Scrollbars, CSS Utilities & Styling Base
│   └── main.tsx             # React Root Entry Point
├── package.json
└── README.md
```

---

## 📝 Lisensi

Proyek ini dibuat untuk keperluan aplikasi kasir retail independen dan dikembangkan di bawah lisensi MIT.
