import type { Product } from '../types/pos';
import { db } from './database';

export const INITIAL_CATEGORIES = [
  'Semua',
  'Makanan & Mie',
  'Minuman',
  'Kopi & Teh',
  'Susu & Olahan',
  'Camilan & Biskuit',
  'Kebutuhan Rumah',
  'Perawatan Diri',
  'Rokok & Korek'
];

export const INITIAL_PRODUCTS: Product[] = [
  // Makanan & Mie
  {
    barcode: '8998866200114',
    sku: 'MIE-IND-GRG',
    name: 'Indomie Goreng Original 85g',
    category: 'Makanan & Mie',
    buyPrice: 2800,
    sellPrice: 3500,
    stock: 120,
    unit: 'pcs',
    imageUrl: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=300&q=80'
  },
  {
    barcode: '8998866200220',
    sku: 'MIE-IND-ABW',
    name: 'Indomie Kuah Rasa Ayam Bawang 75g',
    category: 'Makanan & Mie',
    buyPrice: 2700,
    sellPrice: 3300,
    stock: 95,
    unit: 'pcs',
    imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=300&q=80'
  },
  {
    barcode: '8998866200336',
    sku: 'MIE-IND-SOT',
    name: 'Indomie Kuah Rasa Soto Mie 75g',
    category: 'Makanan & Mie',
    buyPrice: 2700,
    sellPrice: 3300,
    stock: 110,
    unit: 'pcs',
    imageUrl: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=300&q=80'
  },
  {
    barcode: '8998866200442',
    sku: 'MIE-SED-GRG',
    name: 'Mie Sedaap Goreng Original 90g',
    category: 'Makanan & Mie',
    buyPrice: 2750,
    sellPrice: 3400,
    stock: 80,
    unit: 'pcs'
  },
  {
    barcode: '8998866200558',
    sku: 'MIE-SED-KOR',
    name: 'Mie Sedaap Selection Korean Spicy Chicken',
    category: 'Makanan & Mie',
    buyPrice: 3100,
    sellPrice: 3800,
    stock: 65,
    unit: 'pcs'
  },
  {
    barcode: '8998866200664',
    sku: 'MIE-POP-GRG',
    name: 'Pop Mie Goreng Spesial Cup 75g',
    category: 'Makanan & Mie',
    buyPrice: 4500,
    sellPrice: 5500,
    stock: 40,
    unit: 'cup'
  },

  // Minuman
  {
    barcode: '8998000000012',
    sku: 'MIN-AQU-600',
    name: 'Aqua Air Mineral 600ml Botol',
    category: 'Minuman',
    buyPrice: 2500,
    sellPrice: 3500,
    stock: 200,
    unit: 'botol',
    imageUrl: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=300&q=80'
  },
  {
    barcode: '8998000000029',
    sku: 'MIN-AQU-1500',
    name: 'Aqua Air Mineral 1500ml Botol Besar',
    category: 'Minuman',
    buyPrice: 5200,
    sellPrice: 7000,
    stock: 85,
    unit: 'botol'
  },
  {
    barcode: '8999908123456',
    sku: 'MIN-TEH-SOS',
    name: 'Teh Botol Sosro Original 450ml',
    category: 'Minuman',
    buyPrice: 4000,
    sellPrice: 5500,
    stock: 75,
    unit: 'botol',
    imageUrl: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=300&q=80'
  },
  {
    barcode: '8999908123777',
    sku: 'MIN-TEH-PUC',
    name: 'Teh Pucuk Harum Jasmine 350ml',
    category: 'Minuman',
    buyPrice: 2800,
    sellPrice: 4000,
    stock: 150,
    unit: 'botol'
  },
  {
    barcode: '8999908123888',
    sku: 'MIN-LEM-MIN',
    name: 'Le Minerale Air Mineral 600ml',
    category: 'Minuman',
    buyPrice: 2400,
    sellPrice: 3500,
    stock: 140,
    unit: 'botol'
  },
  {
    barcode: '8999908123999',
    sku: 'MIN-POC-SWE',
    name: 'Pocari Sweat Isotonik Botol 500ml',
    category: 'Minuman',
    buyPrice: 6500,
    sellPrice: 8500,
    stock: 60,
    unit: 'botol'
  },
  {
    barcode: '8999908124000',
    sku: 'MIN-FLA-ORA',
    name: 'Floridina Orange Juice 350ml',
    category: 'Minuman',
    buyPrice: 2500,
    sellPrice: 3500,
    stock: 90,
    unit: 'botol'
  },

  // Kopi & Teh
  {
    barcode: '8999908100112',
    sku: 'KOP-KAP-API',
    name: 'Kopi Kapal Api Spesial Mix 10x25g',
    category: 'Kopi & Teh',
    buyPrice: 12500,
    sellPrice: 15000,
    stock: 50,
    unit: 'renteng'
  },
  {
    barcode: '8999908100221',
    sku: 'KOP-GOO-DAY',
    name: 'Good Day Mocacinno Sachet 10x20g',
    category: 'Kopi & Teh',
    buyPrice: 11000,
    sellPrice: 13500,
    stock: 45,
    unit: 'renteng'
  },
  {
    barcode: '8999908100330',
    sku: 'KOP-NES-CLA',
    name: 'Nescafe Classic Kopi Murni Jar 100g',
    category: 'Kopi & Teh',
    buyPrice: 24000,
    sellPrice: 28500,
    stock: 25,
    unit: 'pcs'
  },
  {
    barcode: '8999908100447',
    sku: 'TEH-CEL-SAR',
    name: 'Teh Celup SariWangi 25 sachet',
    category: 'Kopi & Teh',
    buyPrice: 5500,
    sellPrice: 7000,
    stock: 60,
    unit: 'box'
  },

  // Susu & Olahan
  {
    barcode: '8991001100223',
    sku: 'SUS-ULT-CHO',
    name: 'Ultra Milk Susu UHT Cokelat 250ml',
    category: 'Susu & Olahan',
    buyPrice: 5800,
    sellPrice: 7000,
    stock: 120,
    unit: 'tp',
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=300&q=80'
  },
  {
    barcode: '8991001100330',
    sku: 'SUS-ULT-FUL',
    name: 'Ultra Milk Full Cream Plain 1 Liter',
    category: 'Susu & Olahan',
    buyPrice: 17500,
    sellPrice: 20500,
    stock: 40,
    unit: 'tp'
  },
  {
    barcode: '8991001100447',
    sku: 'SUS-BEA-BRA',
    name: 'Bear Brand Susu Steril 189ml',
    category: 'Susu & Olahan',
    buyPrice: 9200,
    sellPrice: 11000,
    stock: 85,
    unit: 'kaleng'
  },
  {
    barcode: '8991001100554',
    sku: 'SUS-IND-KNT',
    name: 'Indomilk Kental Manis Putih Pouch 545g',
    category: 'Susu & Olahan',
    buyPrice: 14500,
    sellPrice: 17000,
    stock: 30,
    unit: 'pouch'
  },

  // Camilan & Biskuit
  {
    barcode: '8998899001122',
    sku: 'CAM-SIL-MIL',
    name: 'Silverqueen Milk Chocolate Cashew 58g',
    category: 'Camilan & Biskuit',
    buyPrice: 12500,
    sellPrice: 16000,
    stock: 70,
    unit: 'pcs',
    imageUrl: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=300&q=80'
  },
  {
    barcode: '8991001223344',
    sku: 'CAM-CHT-BBQ',
    name: 'Chitato Keripik Kentang Sapi Panggang 68g',
    category: 'Camilan & Biskuit',
    buyPrice: 8900,
    sellPrice: 11500,
    stock: 55,
    unit: 'pack'
  },
  {
    barcode: '8991001223355',
    sku: 'CAM-LAY-SEA',
    name: 'Lays Rumput Laut Snack 55g',
    category: 'Camilan & Biskuit',
    buyPrice: 8500,
    sellPrice: 11000,
    stock: 50,
    unit: 'pack'
  },
  {
    barcode: '8991001223366',
    sku: 'CAM-ORE-VAN',
    name: 'Oreo Biskuit Vanilla Roll 133g',
    category: 'Camilan & Biskuit',
    buyPrice: 7800,
    sellPrice: 10000,
    stock: 90,
    unit: 'pack'
  },
  {
    barcode: '8991001223377',
    sku: 'CAM-KHA-BIS',
    name: 'Khong Guan Assorted Biscuits 650g Can',
    category: 'Camilan & Biskuit',
    buyPrice: 48000,
    sellPrice: 56000,
    stock: 20,
    unit: 'kaleng'
  },

  // Kebutuhan Rumah
  {
    barcode: '8999999000011',
    sku: 'RUM-RIN-ANT',
    name: 'Rinso Anti Noda Deterjen Bubuk 770g',
    category: 'Kebutuhan Rumah',
    buyPrice: 19500,
    sellPrice: 23000,
    stock: 35,
    unit: 'pack'
  },
  {
    barcode: '8999999000022',
    sku: 'RUM-SUN-LIM',
    name: 'Sunlight Sabun Cuci Piring Jeruk Nipis 755ml',
    category: 'Kebutuhan Rumah',
    buyPrice: 13500,
    sellPrice: 16500,
    stock: 40,
    unit: 'pouch'
  },
  {
    barcode: '8999999000033',
    sku: 'RUM-SGM-TIS',
    name: 'Tessa Tissue Facial 250 Sheets',
    category: 'Kebutuhan Rumah',
    buyPrice: 11000,
    sellPrice: 14000,
    stock: 60,
    unit: 'pack'
  },

  // Perawatan Diri
  {
    barcode: '8999999111011',
    sku: 'DIR-PEP-190',
    name: 'Pepsodent Pasta Gigi Cavity Protection 190g',
    category: 'Perawatan Diri',
    buyPrice: 10500,
    sellPrice: 13500,
    stock: 65,
    unit: 'pcs'
  },
  {
    barcode: '8999999111022',
    sku: 'DIR-LIF-RED',
    name: 'Lifebuoy Sabun Batang Total 10 110g',
    category: 'Perawatan Diri',
    buyPrice: 3200,
    sellPrice: 4500,
    stock: 100,
    unit: 'pcs'
  },
  {
    barcode: '8999999111033',
    sku: 'DIR-SUN-BLA',
    name: 'Sunsilk Shampoo Black Shine 160ml',
    category: 'Perawatan Diri',
    buyPrice: 18000,
    sellPrice: 22000,
    stock: 30,
    unit: 'botol'
  },

  // Rokok & Korek
  {
    barcode: '8999999222011',
    sku: 'ROK-SAM-MLD',
    name: 'Sampoerna A Mild 16 Batang',
    category: 'Rokok & Korek',
    buyPrice: 29500,
    sellPrice: 33000,
    stock: 80,
    unit: 'bungkus'
  },
  {
    barcode: '8999999222022',
    sku: 'ROK-GUD-GRA',
    name: 'Garam Gudang Garam International 12',
    category: 'Rokok & Korek',
    buyPrice: 21000,
    sellPrice: 24000,
    stock: 75,
    unit: 'bungkus'
  },
  {
    barcode: '8999999222033',
    sku: 'ROK-TOK-GAS',
    name: 'Korek Gas Tokai Original High Quality',
    category: 'Rokok & Korek',
    buyPrice: 2200,
    sellPrice: 3500,
    stock: 150,
    unit: 'pcs'
  }
];

export async function seedInitialData() {
  const count = await db.products.count();
  if (count === 0) {
    console.log('Seeding initial products data into IndexedDB...');
    await db.products.bulkAdd(INITIAL_PRODUCTS);
    
    // Seed categories
    const catObjects = INITIAL_CATEGORIES.filter(c => c !== 'Semua').map(name => ({ name }));
    await db.categories.bulkAdd(catObjects);
    console.log('IndexedDB seed complete with 30+ products.');
  }
}
