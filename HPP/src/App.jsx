import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  LayoutDashboard, ShoppingCart, Calculator, History, Package, BookOpen,
  AlertTriangle, Truck, Users, Wallet, UserCheck, BarChart3, ShieldCheck,
  Cloud, Settings, Menu, X, Moon, Sun, Globe, LogOut, RefreshCw, Search,
  Plus, Minus, Trash2, Edit3, Printer, Download, Upload, CheckCircle2,
  XCircle, Clock, Mic, Scale, Maximize2, Minimize2, PauseCircle, PlayCircle,
  CreditCard, QrCode, Building2, Banknote, Split, Eye, Tag, Layers,
  FileSpreadsheet, Wrench, Sparkles, ArrowUpRight, ArrowDownRight, Filter,
  ChevronLeft, ChevronRight, Lock, KeyRound, Check, Copy, Share2, Database
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

// ============================================================================
// 1. CONSTANTS, I18N & HELPERS
// ============================================================================
const DB_NAME = 'AladinPay_POS_DB';
const DB_VERSION = 7;

const DEFAULT_SETTINGS = {
  storeName: 'Hidayat Store',
  storePhone: '0857-5920-5123',
  storeAddress: 'Kp. Gandaria RT 023/RW 08 | Nagrak | Darangdan | Purwakarta',
  storeFooter: 'Terima Kasih Atas Kunjungan Anda!',
  receiptPaper: 'auto_58mm',
  autoPaperSize: true,
  paperFeedMargin: 8,
  taxEnabled: false,
  taxName: 'PPN',
  taxRate: 11,
  taxMode: 'exclusive',
  lowStockThreshold: 5,
  bank1Name: 'Bank BRI',
  bank1Account: '4123-01-023456-53-8',
  bank2Name: 'Bank BCA',
  bank2Account: '7410987654',
  qrisStatic: '',
  showBarcode: true,
  showCashier: true,
  showENotaQr: true,
  language: 'id',
  autoCloseMidnight: false,
};

const DEFAULT_CLOUD_CFG = {
  enabled: false,
  provider: 'firebase_rtdb',
  storeId: 'hidayat-store-01',
  endpoint: '',
  apiKey: '',
  intervalSec: 60,
  conflictPolicy: 'smart_merge',
  lastSyncAt: null,
  lastStatus: 'Offline-First (Lokal)',
};

const I18N = {
  id: {
    dashboard: 'Dashboard', pos: 'Kasir (POS)', tutupKasir: 'Tutup Kasir',
    riwayat: 'Riwayat', produk: 'Produk / Stok', katalog: 'Katalog Barang',
    expired: 'Expired Monitor', pembelian: 'Pembelian (PO)', supplier: 'Supplier',
    hutang: 'Hutang / Piutang', pelanggan: 'Pelanggan', laporan: 'Laporan',
    users: 'User & Akses', cloudSync: 'Cloud Auto-Sync', pengaturan: 'Pengaturan',
    totalTagihan: 'TOTAL TAGIHAN', bayar: 'Bayar (F10)', hold: 'Pending (F8)',
    void: 'Batal (F9)', cari: 'Cari (F1)', eceran: 'Eceran', grosir: 'Grosir',
  },
  en: {
    dashboard: 'Dashboard', pos: 'POS Cashier', tutupKasir: 'Close Shift',
    riwayat: 'History', produk: 'Products / Stock', katalog: 'Catalog',
    expired: 'Expiry Monitor', pembelian: 'Purchase (PO)', supplier: 'Suppliers',
    hutang: 'Debts & Credit', pelanggan: 'Customers', laporan: 'Reports',
    users: 'Users & Access', cloudSync: 'Cloud Auto-Sync', pengaturan: 'Settings',
    totalTagihan: 'TOTAL DUE', bayar: 'Pay (F10)', hold: 'Hold (F8)',
    void: 'Void (F9)', cari: 'Search (F1)', eceran: 'Retail', grosir: 'Wholesale',
  },
  ar: {
    dashboard: 'لوحة التحكم', pos: 'نقطة البيع', tutupKasir: 'إغلاق الوردية',
    riwayat: 'السجل', produk: 'المنتجات والمخزون', katalog: 'الكتالوج',
    expired: 'انتهاء الصلاحية', pembelian: 'المشتريات', supplier: 'الموردون',
    hutang: 'الديون', pelanggan: 'العملاء', laporan: 'التقارير',
    users: 'المستخدمون', cloudSync: 'المزامنة السحابية', pengaturan: 'الإعدادات',
    totalTagihan: 'إجمالي الفاتورة', bayar: 'دفع (F10)', hold: 'تعليق (F8)',
    void: 'إلغاء (F9)', cari: 'بحث (F1)', eceran: 'تجزئة', grosir: 'جملة',
  },
  ja: {
    dashboard: 'ダッシュボード', pos: 'レジ (POS)', tutupKasir: 'レジ締め',
    riwayat: '取引履歴', produk: '商品・在庫', katalog: 'カタログ',
    expired: '賞味期限管理', pembelian: '仕入れ (PO)', supplier: '仕入先',
    hutang: '売掛・買掛', pelanggan: '顧客', laporan: 'レポート',
    users: 'ユーザー管理', cloudSync: 'クラウド同期', pengaturan: '設定',
    totalTagihan: '合計金額', bayar: '会計 (F10)', hold: '保留 (F8)',
    void: '取消 (F9)', cari: '検索 (F1)', eceran: '小売', grosir: '卸売',
  },
  de: {
    dashboard: 'Dashboard', pos: 'Kasse (POS)', tutupKasir: 'Kassenabschluss',
    riwayat: 'Verlauf', produk: 'Produkte / Bestand', katalog: 'Katalog',
    expired: 'MHD-Monitor', pembelian: 'Einkauf (PO)', supplier: 'Lieferanten',
    hutang: 'Forderungen', pelanggan: 'Kunden', laporan: 'Berichte',
    users: 'Benutzer', cloudSync: 'Cloud-Sync', pengaturan: 'Einstellungen',
    totalTagihan: 'GESAMTBETRAG', bayar: 'Zahlen (F10)', hold: 'Parken (F8)',
    void: 'Storno (F9)', cari: 'Suchen (F1)', eceran: 'Einzelhandel', grosir: 'Großhandel',
  },
};

const SAMPLE_PRODUCTS = [
  {
    id: 101, sku: '8992761139018', name: 'Indomie Goreng Original 85g', category: 'Mie Instan',
    rack: 'A1', stock: 120, costPrice: 2800, sellPrice: 3500, wholesalePrice: 3100,
    unit: 'Pcs', expiryDate: '2027-06-15',
    units: [
      { name: 'Pcs', qty: 1, sellPrice: 3500, wholesalePrice: 3100, costPrice: 2800 },
      { name: 'Dus', qty: 40, sellPrice: 122000, wholesalePrice: 118000, costPrice: 112000 },
    ],
  },
  {
    id: 102, sku: '8991002101125', name: 'Kopi Kapal Api Special 165g', category: 'Minuman',
    rack: 'A2', stock: 45, costPrice: 14500, sellPrice: 17500, wholesalePrice: 16000,
    unit: 'Pcs', expiryDate: '2027-03-20',
    units: [
      { name: 'Pcs', qty: 1, sellPrice: 17500, wholesalePrice: 16000, costPrice: 14500 },
      { name: 'Renceng', qty: 10, sellPrice: 165000, wholesalePrice: 155000, costPrice: 145000 },
    ],
  },
  {
    id: 103, sku: '8993175530112', name: 'Minyak Goreng Bimoli 1L Pouch', category: 'Sembako',
    rack: 'B1', stock: 32, costPrice: 17500, sellPrice: 20000, wholesalePrice: 18800,
    unit: 'Pouch', expiryDate: '2027-01-10',
    units: [
      { name: 'Pouch', qty: 1, sellPrice: 20000, wholesalePrice: 18800, costPrice: 17500 },
      { name: 'Dus', qty: 12, sellPrice: 228000, wholesalePrice: 222000, costPrice: 210000 },
    ],
  },
  {
    id: 104, sku: '8998866200011', name: 'Beras Pandan Wangi Premium 5kg', category: 'Sembako',
    rack: 'B2', stock: 18, costPrice: 72000, sellPrice: 82000, wholesalePrice: 78000,
    unit: 'Karung', expiryDate: '2027-08-01',
    units: [
      { name: 'Karung', qty: 1, sellPrice: 82000, wholesalePrice: 78000, costPrice: 72000 },
    ],
  },
  {
    id: 105, sku: '8992775210017', name: 'Gula Pasir Gulaku Kuning 1kg', category: 'Sembako',
    rack: 'B1', stock: 4, costPrice: 15500, sellPrice: 18000, wholesalePrice: 17000,
    unit: 'Bks', expiryDate: '2026-12-20',
    units: [
      { name: 'Bks', qty: 1, sellPrice: 18000, wholesalePrice: 17000, costPrice: 15500 },
      { name: 'Dus', qty: 24, sellPrice: 410000, wholesalePrice: 398000, costPrice: 372000 },
    ],
  },
  {
    id: 106, sku: '8996001300119', name: 'Telur Ayam Negeri Curah (Kg)', category: 'Sembako',
    rack: 'C1', stock: 25.5, costPrice: 26000, sellPrice: 29500, wholesalePrice: 28000,
    unit: 'Kg', expiryDate: '2026-12-10',
    units: [
      { name: 'Kg', qty: 1, sellPrice: 29500, wholesalePrice: 28000, costPrice: 26000 },
      { name: 'Peti', qty: 15, sellPrice: 420000, wholesalePrice: 408000, costPrice: 390000 },
    ],
  },
  {
    id: 107, sku: '8992741956017', name: 'Sabun Cuci Piring Sunlight 650ml', category: 'Kebersihan',
    rack: 'D1', stock: 22, costPrice: 11500, sellPrice: 14500, wholesalePrice: 13200,
    unit: 'Pouch', expiryDate: '2028-02-01',
    units: [
      { name: 'Pouch', qty: 1, sellPrice: 14500, wholesalePrice: 13200, costPrice: 11500 },
    ],
  },
  {
    id: 108, sku: '8999999036614', name: 'Teh Celup Sariwangi Isi 25', category: 'Minuman',
    rack: 'A2', stock: 38, costPrice: 5500, sellPrice: 7000, wholesalePrice: 6400,
    unit: 'Kotak', expiryDate: '2027-04-30',
    units: [
      { name: 'Kotak', qty: 1, sellPrice: 7000, wholesalePrice: 6400, costPrice: 5500 },
    ],
  },
];

const safeLSGet = (key, fallback = null) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const safeLSSet = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Fallback silently in restricted sandboxes
  }
};

const formatRp = (num) => {
  const n = Number(num) || 0;
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
};

const formatDateID = (iso) => {
  if (!iso) return '-';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return String(iso);
  }
};

const formatDateTimeID = (iso) => {
  if (!iso) return '-';
  try {
    const d = new Date(iso);
    return d.toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  } catch {
    return String(iso);
  }
};

const todayISO = () => new Date().toISOString().slice(0, 10);

const angkaKeTerbilang = (nilai) => {
  const n = Math.floor(Math.abs(Number(nilai) || 0));
  if (n === 0) return 'Nol Rupiah';
  const huruf = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
  const conv = (x) => {
    if (x < 12) return huruf[x];
    if (x < 20) return conv(x - 10) + ' Belas';
    if (x < 100) return conv(Math.floor(x / 10)) + ' Puluh' + (x % 10 ? ' ' + conv(x % 10) : '');
    if (x < 200) return 'Seratus' + (x - 100 ? ' ' + conv(x - 100) : '');
    if (x < 1000) return conv(Math.floor(x / 100)) + ' Ratus' + (x % 100 ? ' ' + conv(x % 100) : '');
    if (x < 2000) return 'Seribu' + (x - 1000 ? ' ' + conv(x - 1000) : '');
    if (x < 1000000) return conv(Math.floor(x / 1000)) + ' Ribu' + (x % 1000 ? ' ' + conv(x % 1000) : '');
    if (x < 1000000000) return conv(Math.floor(x / 1000000)) + ' Juta' + (x % 1000000 ? ' ' + conv(x % 1000000) : '');
    return conv(Math.floor(x / 1000000000)) + ' Miliar' + (x % 1000000000 ? ' ' + conv(x % 1000000000) : '');
  };
  return (conv(n).trim() + ' Rupiah').replace(/\s+/g, ' ');
};

async function hashCredential(raw) {
  const input = 'hpos-cred-v1:' + String(raw || '');
  try {
    if (window.crypto && window.crypto.subtle) {
      const enc = new TextEncoder().encode(input);
      const buf = await window.crypto.subtle.digest('SHA-256', enc);
      return 'sha256:' + Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback deterministic hash if SubtleCrypto unavailable
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'sha256:fb_' + (h >>> 0).toString(16);
}

// Offline Astronomical Prayer Times for Purwakarta (-6.5569, 107.4433, UTC+7, Kemenag RI)
function computePurwakartaPrayerTimes(date = new Date()) {
  const lat = -6.5569;
  const lng = 107.4433;
  const tz = 7;
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date - start) / 86400000);
  const D = (2 * Math.PI / 365) * (dayOfYear - 81);
  const eqTime = 9.87 * Math.sin(2 * D) - 7.53 * Math.cos(D) - 1.5 * Math.sin(D);
  const decl = 23.45 * Math.sin((2 * Math.PI / 365) * (284 + dayOfYear));
  const rad = (deg) => (deg * Math.PI) / 180;
  const deg = (r) => (r * 180) / Math.PI;
  const dhuhr = 12 + tz - lng / 15 - eqTime / 60 + 2 / 60;
  const hourAngle = (angle) => {
    const num = Math.sin(rad(angle)) - Math.sin(rad(lat)) * Math.sin(rad(decl));
    const den = Math.cos(rad(lat)) * Math.cos(rad(decl));
    const v = Math.max(-1, Math.min(1, num / den));
    return deg(Math.acos(v)) / 15;
  };
  const subuh = dhuhr - hourAngle(-20);
  const terbit = dhuhr - hourAngle(-0.833);
  const asrAngle = deg(Math.atan(1 / (1 + Math.tan(Math.abs(rad(lat - decl))))));
  const ashar = dhuhr + hourAngle(asrAngle);
  const maghrib = dhuhr + hourAngle(-0.833) + 2 / 60;
  const isya = dhuhr + hourAngle(-18);
  const fmt = (h) => {
    const totalMin = Math.round(((h + 24) % 24) * 60);
    const hh = String(Math.floor(totalMin / 60) % 24).padStart(2, '0');
    const mm = String(totalMin % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  };
  return [
    { name: 'Subuh', time: fmt(subuh) },
    { name: 'Terbit', time: fmt(terbit) },
    { name: 'Dzuhur', time: fmt(dhuhr) },
    { name: 'Ashar', time: fmt(ashar) },
    { name: 'Maghrib', time: fmt(maghrib) },
    { name: 'Isya', time: fmt(isya) },
  ];
}

// EMVCo CRC16-CCITT for dynamic QRIS payload
function crc16ccitt(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function buildDynamicQrisPayload(staticQris, amount, invoice) {
  const amt = Math.max(0, Math.round(Number(amount) || 0));
  if (staticQris && staticQris.length > 20) {
    const clean = staticQris.replace(/6304[0-9A-Fa-f]{4}$/, '');
    const amtStr = String(amt);
    const tag54 = `54${String(amtStr.length).padStart(2, '0')}${amtStr}`;
    const body = `${clean}${tag54}6304`;
    return body + crc16ccitt(body);
  }
  const base = `00020101021226300014ID.HIDAYATPOS0112${invoice.slice(-10)}52045411530336054${String(String(amt).length).padStart(2, '0')}${amt}5802ID5913Hidayat Store6010Purwakarta6304`;
  return base + crc16ccitt(base);
}

function isValidHttpsCloudUrl(url) {
  try {
    const u = new URL(String(url || '').trim());
    if (u.protocol !== 'https:') return false;
    const h = u.hostname.toLowerCase();
    if (h === 'localhost' || h === '127.0.0.1' || h === '::1' || h.startsWith('192.168.') || h.startsWith('10.')) return false;
    return h.includes('.');
  } catch {
    return false;
  }
}

// ============================================================================
// 2. INDEXEDDB ADAPTER (Compatible with AladinPay_POS_DB v7)
// ============================================================================
const STORES = [
  'products', 'transactions', 'suppliers', 'customers', 'purchases',
  'debts', 'stock_logs', 'audit_logs', 'users', 'settings',
  'fs_handles', 'cloud_vault', 'sync_outbox', 'sync_meta'
];

function openPosDB() {
  return new Promise((resolve, reject) => {
    try {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('products')) {
          const ps = db.createObjectStore('products', { keyPath: 'id', autoIncrement: true });
          ps.createIndex('sku', 'sku', { unique: false });
        }
        ['transactions', 'suppliers', 'customers', 'purchases', 'debts', 'stock_logs', 'audit_logs', 'users'].forEach((s) => {
          if (!db.objectStoreNames.contains(s)) {
            db.createObjectStore(s, { keyPath: 'id', autoIncrement: true });
          }
        });
        ['settings', 'fs_handles', 'cloud_vault', 'sync_meta'].forEach((s) => {
          if (!db.objectStoreNames.contains(s)) {
            db.createObjectStore(s, { keyPath: 'key' });
          }
        });
        if (!db.objectStoreNames.contains('sync_outbox')) {
          db.createObjectStore('sync_outbox', { keyPath: 'opId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

async function idbGetAll(storeName) {
  try {
    const db = await openPosDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbReplaceStore(storeName, items) {
  try {
    const db = await openPosDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.clear();
      (items || []).forEach((item) => {
        try { store.put(item); } catch { /* ignore individual put error */ }
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful fallback
  }
}

// ============================================================================
// 3. SMALL VISUAL COMPONENTS (SVG Barcode, QR Matrix, Toast)
// ============================================================================
function SimpleBarcodeSVG({ code }) {
  const str = String(code || 'HPOS0001');
  const bars = [];
  let x = 4;
  for (let i = 0; i < str.length; i++) {
    const v = str.charCodeAt(i);
    for (let b = 0; b < 5; b++) {
      const bit = (v >> b) & 1;
      const w = bit ? 2.2 : 1.2;
      if (b % 2 === 0) bars.push({ x, w });
      x += w + 1;
    }
  }
  return (
    <div className="flex flex-col items-center">
      <svg width={Math.min(220, x + 6)} height="36" viewBox={`0 0 ${x + 6} 36`} className="bg-white rounded px-1">
        {bars.map((bar, idx) => (
          <rect key={idx} x={bar.x} y={2} width={bar.w} height={32} fill="#111827" />
        ))}
      </svg>
      <span className="text-[10px] font-mono tracking-widest mt-0.5 text-slate-600">{str}</span>
    </div>
  );
}

function SimpleQRCodeSVG({ payload, size = 148 }) {
  const n = 21;
  const cells = useMemo(() => {
    const grid = Array.from({ length: n }, () => Array(n).fill(false));
    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || inner;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);
    let seed = 0;
    const s = String(payload || 'HIDAYAT-POS');
    for (let i = 0; i < s.length; i++) seed = (seed * 31 + s.charCodeAt(i)) >>> 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const inFinder = (r < 8 && c < 8) || (r < 8 && c > n - 9) || (r > n - 9 && c < 8);
        if (!inFinder) {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          grid[r][c] = ((seed >>> 24) & 1) === 1;
        }
      }
    }
    return grid;
  }, [payload]);

  const cellSize = size / n;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="bg-white p-2 rounded-lg border border-slate-200">
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? <rect key={`${r}-${c}`} x={c * cellSize} y={r * cellSize} width={cellSize} height={cellSize} fill="#0f172a" /> : null
        )
      )}
    </svg>
  );
}

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Navigation & UI Chrome
  const [activeTab, setActiveTab] = useState(() => safeLSGet('pos_activeTab', 'pos'));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => Boolean(safeLSGet('aladinDark', false)));
  const [now, setNow] = useState(() => new Date());
  const [toasts, setToasts] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [dbReady, setDbReady] = useState(false);

  // Core POS Data States
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [cloudCfg, setCloudCfg] = useState(() => safeLSGet('hidayat_pos_offline_cloud_sync_cfg_v1', DEFAULT_CLOUD_CFG));
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [suppliers, setSuppliers] = useState([
    { id: 1, name: 'PT Sembako Nusantara', phone: '081299001122', address: 'Kawasan Industri Bekasi' }
  ]);
  const [customers, setCustomers] = useState([
    { id: 1, name: 'Eceran', phone: '-', address: 'Umum', deposit: 0 },
    { id: 2, name: 'Warungan', phone: '-', address: 'Reseller / Warung', deposit: 0 },
    { id: 3, name: 'Ibu Hj. Siti (Langganan)', phone: '085711223344', address: 'Kp. Gandaria', deposit: 50000 },
  ]);
  const [purchases, setPurchases] = useState([]);
  const [debts, setDebts] = useState([]);
  const [stockLogs, setStockLogs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [shiftLogs, setShiftLogs] = useState([]);
  const [syncOutbox, setSyncOutbox] = useState([]);
  const [syncLogs, setSyncLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState({ id: 1, username: 'admin', name: 'Administrator', role: 'admin' });
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showPrayerModal, setShowPrayerModal] = useState(false);

  // POS Cart & Cashier State
  const [cart, setCart] = useState(() => safeLSGet('aladin_pos_cart_state', []));
  const [heldCarts, setHeldCarts] = useState(() => safeLSGet('aladin_pos_held_carts', []));
  const [priceMode, setPriceMode] = useState('eceran'); // 'eceran' | 'grosir'
  const [selectedCustomerId, setSelectedCustomerId] = useState(1);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [qtyInput, setQtyInput] = useState('1');
  const [posDiscount, setPosDiscount] = useState(0);
  const [posTaxOn, setPosTaxOn] = useState(false);
  const [posFullscreen, setPosFullscreen] = useState(false);
  const [scaleEnabled, setScaleEnabled] = useState(false);
  const [scaleWeight, setScaleWeight] = useState(0.5);
  const [isListeningVoice, setIsListeningVoice] = useState(false);

  // Modals in POS & Modules
  const [showF1Search, setShowF1Search] = useState(false);
  const [f1Query, setF1Query] = useState('');
  const [f7EditItem, setF7EditItem] = useState(null);
  const [showQuickProduct, setShowQuickProduct] = useState(false);
  const [showQuickRestock, setShowQuickRestock] = useState(false);
  const [showHeldModal, setShowHeldModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [receiptTx, setReceiptTx] = useState(null);
  const [showQuickCustomer, setShowQuickCustomer] = useState(false);

  // Refs
  const barcodeRef = useRef(null);
  const qtyRef = useRef(null);

  const lang = settings.language || 'id';
  const t = I18N[lang] || I18N.id;
  const isRTL = lang === 'ar';

  const pushToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, 3400);
  }, []);

  const addAudit = useCallback((action, detail) => {
    const entry = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      time: new Date().toISOString(),
      user: currentUser?.username || 'admin',
      role: currentUser?.role || 'admin',
      action,
      detail,
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 300));
  }, [currentUser]);

  const queueSyncOp = useCallback((entity, action, payload) => {
    const op = {
      opId: `op_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      entity,
      action,
      timestamp: new Date().toISOString(),
      status: 'pending',
      payload,
    };
    setSyncOutbox((prev) => [op, ...prev].slice(0, 500));
  }, []);

  // Clock ticker
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Hydrate from IndexedDB (AladinPay_POS_DB v7) on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [
        dbProds, dbTxs, dbSups, dbCusts, dbPurch, dbDebts,
        dbStockLogs, dbAudit, dbUsers, dbSettings, dbOutbox
      ] = await Promise.all([
        idbGetAll('products'), idbGetAll('transactions'), idbGetAll('suppliers'),
        idbGetAll('customers'), idbGetAll('purchases'), idbGetAll('debts'),
        idbGetAll('stock_logs'), idbGetAll('audit_logs'), idbGetAll('users'),
        idbGetAll('settings'), idbGetAll('sync_outbox')
      ]);

      if (!mounted) return;

      if (dbProds && dbProds.length) setProducts(dbProds);
      if (dbTxs && dbTxs.length) setTransactions(dbTxs);
      if (dbSups && dbSups.length) setSuppliers(dbSups);
      if (dbCusts && dbCusts.length) setCustomers(dbCusts);
      if (dbPurch && dbPurch.length) setPurchases(dbPurch);
      if (dbDebts && dbDebts.length) setDebts(dbDebts);
      if (dbStockLogs && dbStockLogs.length) setStockLogs(dbStockLogs);
      if (dbAudit && dbAudit.length) setAuditLogs(dbAudit);
      if (dbOutbox && dbOutbox.length) setSyncOutbox(dbOutbox);

      if (dbSettings && dbSettings.length) {
        const merged = { ...DEFAULT_SETTINGS };
        dbSettings.forEach((row) => {
          if (row && row.key) merged[row.key] = row.value;
        });
        setSettings(merged);
        setPosTaxOn(Boolean(merged.taxEnabled));
      }

      if (dbUsers && dbUsers.length) {
        setUsers(dbUsers);
      } else {
        const adminPass = await hashCredential('admin123');
        const adminPin = await hashCredential('123456');
        const kasirPass = await hashCredential('kasir123');
        const kasirPin = await hashCredential('112233');
        const seededUsers = [
          { id: 1, username: 'admin', name: 'Administrator', role: 'admin', passwordHash: adminPass, pinHash: adminPin, active: true },
          { id: 2, username: 'kasir', name: 'Kasir Utama', role: 'kasir', passwordHash: kasirPass, pinHash: kasirPin, active: true },
        ];
        if (mounted) setUsers(seededUsers);
      }

      if (mounted) setDbReady(true);
    })();
    return () => { mounted = false; };
  }, []);

  // Persist changes back to IndexedDB & localStorage
  useEffect(() => { safeLSSet('pos_activeTab', activeTab); }, [activeTab]);
  useEffect(() => { safeLSSet('aladinDark', darkMode); }, [darkMode]);
  useEffect(() => { safeLSSet('aladin_pos_cart_state', cart); }, [cart]);
  useEffect(() => { safeLSSet('aladin_pos_held_carts', heldCarts); }, [heldCarts]);
  useEffect(() => { safeLSSet('hidayat_pos_offline_cloud_sync_cfg_v1', cloudCfg); }, [cloudCfg]);

  useEffect(() => { if (dbReady) idbReplaceStore('products', products); }, [products, dbReady]);
  useEffect(() => { if (dbReady) idbReplaceStore('transactions', transactions); }, [transactions, dbReady]);
  useEffect(() => { if (dbReady) idbReplaceStore('suppliers', suppliers); }, [suppliers, dbReady]);
  useEffect(() => { if (dbReady) idbReplaceStore('customers', customers); }, [customers, dbReady]);
  useEffect(() => { if (dbReady) idbReplaceStore('purchases', purchases); }, [purchases, dbReady]);
  useEffect(() => { if (dbReady) idbReplaceStore('debts', debts); }, [debts, dbReady]);
  useEffect(() => { if (dbReady) idbReplaceStore('stock_logs', stockLogs); }, [stockLogs, dbReady]);
  useEffect(() => { if (dbReady) idbReplaceStore('audit_logs', auditLogs); }, [auditLogs, dbReady]);
  useEffect(() => { if (dbReady) idbReplaceStore('users', users); }, [users, dbReady]);
  useEffect(() => { if (dbReady) idbReplaceStore('sync_outbox', syncOutbox); }, [syncOutbox, dbReady]);
  useEffect(() => {
    if (dbReady) {
      const rows = Object.entries(settings).map(([key, value]) => ({ key, value }));
      idbReplaceStore('settings', rows);
    }
  }, [settings, dbReady]);

  // ============================================================================
  // 5. CART & POS LOGIC
  // ============================================================================
  const getProductUnits = (prod) => {
    if (prod.units && prod.units.length > 0) return prod.units;
    return [{
      name: prod.unit || 'Pcs',
      qty: 1,
      sellPrice: Number(prod.sellPrice) || 0,
      wholesalePrice: Number(prod.wholesalePrice || prod.sellPrice) || 0,
      costPrice: Number(prod.costPrice) || 0,
    }];
  };

  const addProductToCart = useCallback((prod, unitName = null, customQty = null) => {
    const units = getProductUnits(prod);
    const chosenUnit = units.find((u) => u.name === unitName) || units[0];
    const addQty = Math.max(0.01, Number(customQty ?? (scaleEnabled ? scaleWeight : Number(qtyInput) || 1)));
    const unitPrice = priceMode === 'grosir'
      ? (Number(chosenUnit.wholesalePrice) || Number(chosenUnit.sellPrice) || 0)
      : (Number(chosenUnit.sellPrice) || 0);

    setCart((prev) => {
      const idx = prev.findIndex((c) => c.productId === prod.id && c.unit === chosenUnit.name);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: Number((next[idx].qty + addQty).toFixed(3)) };
        return next;
      }
      return [
        ...prev,
        {
          uid: `${prod.id}_${chosenUnit.name}_${Date.now()}`,
          productId: prod.id,
          sku: prod.sku,
          name: prod.name,
          unit: chosenUnit.name,
          unitFactor: Number(chosenUnit.qty) || 1,
          qty: addQty,
          price: unitPrice,
          costPrice: Number(chosenUnit.costPrice) || (Number(prod.costPrice) * (Number(chosenUnit.qty) || 1)),
          discPct: 0,
          availableUnits: units,
        },
      ];
    });
    setBarcodeInput('');
    setQtyInput('1');
    pushToast(`${prod.name} (${chosenUnit.name}) ditambahkan`);
  }, [priceMode, qtyInput, scaleEnabled, scaleWeight, pushToast]);

  // Switch cart pricing when Eceran/Grosir changes
  const handlePriceModeChange = (mode) => {
    setPriceMode(mode);
    setCart((prev) => prev.map((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) return item;
      const units = getProductUnits(prod);
      const u = units.find((x) => x.name === item.unit) || units[0];
      const nextPrice = mode === 'grosir'
        ? (Number(u.wholesalePrice) || Number(u.sellPrice) || item.price)
        : (Number(u.sellPrice) || item.price);
      return { ...item, price: nextPrice };
    }));
    pushToast(`Mode harga diubah ke ${mode === 'grosir' ? 'Grosir' : 'Eceran'}`, 'info');
  };

  const cartTotals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => {
      const line = item.qty * item.price * (1 - (Number(item.discPct) || 0) / 100);
      return sum + line;
    }, 0);
    const afterDisc = Math.max(0, subtotal - (Number(posDiscount) || 0));
    const taxRate = posTaxOn ? (Number(settings.taxRate) || 0) : 0;
    const taxAmount = settings.taxMode === 'inclusive'
      ? afterDisc - afterDisc / (1 + taxRate / 100)
      : afterDisc * (taxRate / 100);
    const grandTotal = settings.taxMode === 'inclusive' ? afterDisc : afterDisc + taxAmount;
    const totalCost = cart.reduce((sum, item) => sum + item.qty * (Number(item.costPrice) || 0), 0);
    return { subtotal, afterDisc, taxAmount, grandTotal: Math.round(grandTotal), totalCost };
  }, [cart, posDiscount, posTaxOn, settings.taxRate, settings.taxMode]);

  // Keyboard shortcuts F1–F10 when in POS tab
  useEffect(() => {
    if (activeTab !== 'pos') return;
    const onKeyDown = (e) => {
      if (e.key === 'F1') { e.preventDefault(); setShowF1Search(true); }
      else if (e.key === 'F2') { e.preventDefault(); barcodeRef.current?.focus(); }
      else if (e.key === 'F5') { e.preventDefault(); qtyRef.current?.focus(); }
      else if (e.key === 'F7' && cart.length > 0) {
        e.preventDefault();
        const last = cart[cart.length - 1];
        const prod = products.find((p) => p.id === last.productId);
        if (prod) setF7EditItem({ prod, cartUid: last.uid });
      }
      else if (e.key === 'F8') { e.preventDefault(); handleHoldCart(); }
      else if (e.key === 'F9') {
        e.preventDefault();
        if (cart.length > 0) {
          setConfirmDialog({
            title: 'Batalkan Transaksi (Void)?',
            message: 'Semua item di keranjang kasir saat ini akan dikosongkan.',
            onConfirm: () => { setCart([]); setPosDiscount(0); pushToast('Keranjang dibatalkan', 'info'); },
          });
        }
      }
      else if (e.key === 'F10') {
        e.preventDefault();
        if (cart.length > 0) setShowCheckoutModal(true);
        else pushToast('Keranjang masih kosong', 'error');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleHoldCart = () => {
    if (cart.length === 0) {
      setShowHeldModal(true);
      return;
    }
    const cust = customers.find((c) => c.id === Number(selectedCustomerId));
    const entry = {
      id: `HOLD-${Date.now().toString().slice(-5)}`,
      time: new Date().toISOString(),
      customerId: selectedCustomerId,
      customerName: cust?.name || 'Eceran',
      priceMode,
      discount: posDiscount,
      items: cart,
      total: cartTotals.grandTotal,
    };
    setHeldCarts((prev) => [entry, ...prev]);
    setCart([]);
    setPosDiscount(0);
    pushToast(`Transaksi ditahan (${entry.id})`, 'info');
  };

  const handleVoiceSearch = (onResult) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      pushToast('Browser tidak mendukung Voice Recognition', 'error');
      return;
    }
    try {
      const recog = new SR();
      recog.lang = 'id-ID';
      recog.interimResults = false;
      setIsListeningVoice(true);
      recog.onresult = (ev) => {
        const text = ev.results?.[0]?.[0]?.transcript || '';
        onResult(text);
        setIsListeningVoice(false);
        pushToast(`Suara dikenali: "${text}"`, 'info');
      };
      recog.onerror = () => setIsListeningVoice(false);
      recog.onend = () => setIsListeningVoice(false);
      recog.start();
    } catch {
      setIsListeningVoice(false);
    }
  };

  const completeCheckout = ({ method, paidAmount, bankName, splitCash, splitNonCash, dueDate, note }) => {
    const cust = customers.find((c) => c.id === Number(selectedCustomerId)) || { id: 1, name: 'Eceran' };
    const inv = `INV-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${String(transactions.length + 1).padStart(4, '0')}`;
    const total = cartTotals.grandTotal;
    const change = method === 'Tunai' ? Math.max(0, paidAmount - total) : 0;

    const tx = {
      id: Date.now(),
      invoice: inv,
      date: new Date().toISOString(),
      cashier: currentUser?.name || 'Administrator',
      customerId: cust.id,
      customerName: cust.name,
      priceMode,
      items: cart.map((c) => ({ ...c, subtotal: Math.round(c.qty * c.price * (1 - (Number(c.discPct) || 0) / 100)) })),
      subtotal: Math.round(cartTotals.subtotal),
      discount: Number(posDiscount) || 0,
      taxAmount: Math.round(cartTotals.taxAmount),
      total,
      totalCost: Math.round(cartTotals.totalCost),
      profit: Math.round(total - cartTotals.totalCost),
      paymentMethod: method,
      bankName: bankName || '',
      paidAmount: Number(paidAmount) || total,
      splitCash: Number(splitCash) || 0,
      splitNonCash: Number(splitNonCash) || 0,
      change,
      note: note || '',
      status: 'completed',
    };

    // Deduct stock & create stock mutation logs
    const newLogs = [];
    setProducts((prev) => prev.map((p) => {
      const matched = cart.filter((c) => c.productId === p.id);
      if (!matched.length) return p;
      const deductBase = matched.reduce((acc, m) => acc + m.qty * (m.unitFactor || 1), 0);
      const nextStock = Number((Number(p.stock || 0) - deductBase).toFixed(3));
      newLogs.push({
        id: Date.now() + Math.floor(Math.random() * 10000),
        date: tx.date,
        productId: p.id,
        productName: p.name,
        type: 'OUT',
        qty: deductBase,
        beforeStock: p.stock,
        afterStock: nextStock,
        ref: inv,
        note: `Penjualan ${method}`,
      });
      return { ...p, stock: nextStock };
    }));
    setStockLogs((prev) => [...newLogs, ...prev].slice(0, 1000));

    // Create Piutang if paymentMethod is Piutang
    if (method === 'Piutang') {
      const dp = Math.min(total, Number(paidAmount) || 0);
      const debt = {
        id: Date.now() + 5,
        type: 'piutang',
        partyName: cust.name,
        refInvoice: inv,
        date: tx.date,
        dueDate: dueDate || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        totalAmount: total,
        paidAmount: dp,
        status: dp >= total ? 'lunas' : 'belum_lunas',
        payments: dp > 0 ? [{ date: tx.date, amount: dp, note: 'DP Kasir' }] : [],
        note: note || `Kasbon ${inv}`,
      };
      setDebts((prev) => [debt, ...prev]);
    }

    setTransactions((prev) => [tx, ...prev]);
    queueSyncOp('transactions', 'upsert', { invoice: inv, total });
    addAudit('CHECKOUT', `${inv} | ${method} | ${formatRp(total)}`);

    // Reset POS state & return to Eceran per original spec
    setCart([]);
    setPosDiscount(0);
    setPriceMode('eceran');
    setShowCheckoutModal(false);
    setReceiptTx(tx);
    pushToast(`Transaksi ${inv} berhasil!`);
  };

  const loadSampleData = () => {
    setProducts(SAMPLE_PRODUCTS);
    const today = new Date();
    const demoTxs = [
      {
        id: Date.now() - 86400000 * 2,
        invoice: 'INV-DEMO-0001',
        date: new Date(today.getTime() - 86400000 * 2).toISOString(),
        cashier: 'Administrator',
        customerId: 3,
        customerName: 'Ibu Hj. Siti (Langganan)',
        priceMode: 'grosir',
        items: [{ productId: 101, sku: '8992761139018', name: 'Indomie Goreng Original 85g', unit: 'Dus', unitFactor: 40, qty: 1, price: 118000, costPrice: 112000, discPct: 0, subtotal: 118000 }],
        subtotal: 118000, discount: 0, taxAmount: 0, total: 118000, totalCost: 112000, profit: 6000,
        paymentMethod: 'Tunai', paidAmount: 120000, change: 2000, status: 'completed',
      },
      {
        id: Date.now() - 3600000 * 3,
        invoice: 'INV-DEMO-0002',
        date: new Date(today.getTime() - 3600000 * 3).toISOString(),
        cashier: 'Administrator',
        customerId: 1,
        customerName: 'Eceran',
        priceMode: 'eceran',
        items: [
          { productId: 103, sku: '8993175530112', name: 'Minyak Goreng Bimoli 1L Pouch', unit: 'Pouch', unitFactor: 1, qty: 2, price: 20000, costPrice: 17500, discPct: 0, subtotal: 40000 },
          { productId: 104, sku: '8998866200011', name: 'Beras Pandan Wangi Premium 5kg', unit: 'Karung', unitFactor: 1, qty: 1, price: 82000, costPrice: 72000, discPct: 0, subtotal: 82000 },
        ],
        subtotal: 122000, discount: 0, taxAmount: 0, total: 122000, totalCost: 107000, profit: 15000,
        paymentMethod: 'QRIS', paidAmount: 122000, change: 0, status: 'completed',
      },
    ];
    if (transactions.length === 0) setTransactions(demoTxs);
    pushToast('8 produk sembako & transaksi contoh berhasil dimuat!');
  };

  // ============================================================================
  // 6. COMPUTED METRICS (Dashboard, Expired, Loss Audit)
  // ============================================================================
  const expiredStats = useMemo(() => {
    const nowMs = Date.now();
    let expired = 0, warning = 0, safe = 0;
    products.forEach((p) => {
      if (!p.expiryDate) { safe++; return; }
      const diffDays = Math.ceil((new Date(p.expiryDate).getTime() - nowMs) / 86400000);
      if (diffDays <= 0) expired++;
      else if (diffDays <= 30) warning++;
      else safe++;
    });
    return { expired, warning, safe };
  }, [products]);

  const prayerTimes = useMemo(() => computePurwakartaPrayerTimes(now), [now.toDateString()]);

  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'pos', label: t.pos, icon: ShoppingCart, highlight: true },
    { id: 'tutup-kasir', label: t.tutupKasir, icon: Calculator },
    { id: 'riwayat', label: t.riwayat, icon: History },
    { id: 'produk', label: t.produk, icon: Package },
    { id: 'katalog', label: t.katalog, icon: BookOpen },
    { id: 'expired', label: t.expired, icon: AlertTriangle, badge: expiredStats.expired + expiredStats.warning },
    { id: 'pembelian', label: t.pembelian, icon: Truck },
    { id: 'supplier', label: t.supplier, icon: Building2 },
    { id: 'hutang', label: t.hutang, icon: Wallet, badge: debts.filter((d) => d.status !== 'lunas').length },
    { id: 'pelanggan', label: t.pelanggan, icon: UserCheck },
    { id: 'laporan', label: t.laporan, icon: BarChart3 },
    { id: 'users', label: t.users, icon: ShieldCheck },
    { id: 'cloud-sync', label: t.cloudSync, icon: Cloud, badge: syncOutbox.length },
    { id: 'pengaturan', label: t.pengaturan, icon: Settings },
  ];

  const activeMenuTitle = menuItems.find((m) => m.id === activeTab)?.label || 'Hidayat POS';

  // Theme helper classes
  const surface = darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900';
  const card = darkMode ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const inputCls = darkMode
    ? 'bg-slate-900 border-slate-600 text-slate-100 placeholder-slate-400 focus:border-emerald-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-emerald-600';

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={`min-h-screen flex flex-col font-sans ${surface} transition-colors`}>
      {/* ===================================================================== */}
      {/* TOP HEADER BAR                                                        */}
      {/* ===================================================================== */}
      {!posFullscreen && (
        <header className={`sticky top-0 z-30 h-14 border-b px-3 lg:px-5 flex items-center justify-between gap-2 ${darkMode ? 'bg-slate-900/95 border-slate-700' : 'bg-white/95 border-slate-200'} backdrop-blur`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700"
              aria-label="Toggle Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 text-white font-bold flex items-center justify-center shadow-sm text-sm">
                HP
              </div>
              <div className="leading-tight truncate">
                <div className="font-bold text-sm tracking-tight truncate">{settings.storeName}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{activeMenuTitle} • React JS</div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Live Clock & Purwakarta Prayer Time Trigger */}
            <button
              onClick={() => setShowPrayerModal(true)}
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${darkMode ? 'border-slate-700 bg-slate-800 hover:bg-slate-700' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'}`}
              title="Jadwal Sholat Purwakarta (Kemenag RI)"
            >
              <Clock className="w-3.5 h-3.5 text-emerald-600" />
              <span className="font-mono">{now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
              <span className="text-emerald-600 font-semibold">• Sholat</span>
            </button>

            {/* Cloud Sync Status Pill */}
            <button
              onClick={() => setActiveTab('cloud-sync')}
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${
                cloudCfg.enabled
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>{cloudCfg.enabled ? 'Cloud Sync' : 'Offline-First'}</span>
              {syncOutbox.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                  {syncOutbox.length}
                </span>
              )}
            </button>

            {/* Language Selector */}
            <select
              value={lang}
              onChange={(e) => setSettings((s) => ({ ...s, language: e.target.value }))}
              className={`text-xs rounded-lg border px-2 py-1.5 font-medium ${inputCls}`}
              aria-label="Bahasa"
            >
              <option value="id">ID</option>
              <option value="en">EN</option>
              <option value="ar">AR</option>
              <option value="ja">JA</option>
              <option value="de">DE</option>
            </select>

            {/* Dark Mode */}
            <button
              onClick={() => setDarkMode((d) => !d)}
              className={`p-2 rounded-lg border ${darkMode ? 'border-slate-700 bg-slate-800 text-amber-400' : 'border-slate-200 bg-slate-50 text-slate-700'}`}
              title="Ubah Tema Gelap/Terang"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* User Switch */}
            <button
              onClick={() => setShowLoginModal(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{currentUser?.username}</span>
            </button>
          </div>
        </header>
      )}

      {/* ===================================================================== */}
      {/* SHELL BODY: SIDEBAR + MAIN VIEW                                       */}
      {/* ===================================================================== */}
      <div className="flex flex-1 min-h-0 relative">
        {/* Mobile Backdrop */}
        {sidebarOpen && !posFullscreen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          />
        )}

        {/* Sidebar */}
        {!posFullscreen && (
          <aside className={`fixed lg:static inset-y-0 ${isRTL ? 'right-0' : 'left-0'} z-40 w-60 shrink-0 border-r flex flex-col transition-transform duration-200 ${
            sidebarOpen ? 'translate-x-0' : (isRTL ? 'translate-x-full lg:translate-x-0' : '-translate-x-full lg:translate-x-0')
          } ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="p-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between lg:hidden">
              <span className="font-bold text-sm">Menu Hidayat POS</span>
              <button onClick={() => setSidebarOpen(false)} className="p-1"><X className="w-5 h-5" /></button>
            </div>
            <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {menuItems.map((m) => {
                const Icon = m.icon;
                const active = activeTab === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => { setActiveTab(m.id); setSidebarOpen(false); }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : m.highlight
                          ? (darkMode ? 'text-emerald-400 hover:bg-slate-800' : 'text-emerald-700 bg-emerald-50/60 hover:bg-emerald-100/70')
                          : (darkMode ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100')
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{m.label}</span>
                    </span>
                    {m.badge > 0 && (
                      <span className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${
                        active ? 'bg-white/20 text-white' : 'bg-rose-500 text-white'
                      }`}>
                        {m.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
              <div className="flex items-center justify-between">
                <span>IndexedDB</span>
                <span className="text-emerald-600 font-semibold">AladinPay_POS_DB</span>
              </div>
              <div className="truncate">{products.length} Produk • {transactions.length} Transaksi</div>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-3 lg:p-5 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              products={products}
              transactions={transactions}
              customers={customers}
              expiredStats={expiredStats}
              card={card}
              darkMode={darkMode}
              onGoTab={setActiveTab}
              onLoadSample={loadSampleData}
            />
          )}

          {activeTab === 'pos' && (
            <PosCashierView
              t={t}
              settings={settings}
              currentUser={currentUser}
              products={products}
              customers={customers}
              cart={cart}
              setCart={setCart}
              heldCarts={heldCarts}
              priceMode={priceMode}
              onPriceModeChange={handlePriceModeChange}
              selectedCustomerId={selectedCustomerId}
              setSelectedCustomerId={setSelectedCustomerId}
              barcodeInput={barcodeInput}
              setBarcodeInput={setBarcodeInput}
              qtyInput={qtyInput}
              setQtyInput={setQtyInput}
              barcodeRef={barcodeRef}
              qtyRef={qtyRef}
              posDiscount={posDiscount}
              setPosDiscount={setPosDiscount}
              posTaxOn={posTaxOn}
              setPosTaxOn={setPosTaxOn}
              posFullscreen={posFullscreen}
              setPosFullscreen={setPosFullscreen}
              scaleEnabled={scaleEnabled}
              setScaleEnabled={setScaleEnabled}
              scaleWeight={scaleWeight}
              setScaleWeight={setScaleWeight}
              isListeningVoice={isListeningVoice}
              onVoiceSearch={() => handleVoiceSearch((txt) => setBarcodeInput(txt))}
              cartTotals={cartTotals}
              addProductToCart={addProductToCart}
              onOpenF1={() => setShowF1Search(true)}
              onOpenF7={(item) => {
                const prod = products.find((p) => p.id === item.productId);
                if (prod) setF7EditItem({ prod, cartUid: item.uid });
              }}
              onOpenQuickProduct={() => setShowQuickProduct(true)}
              onOpenQuickRestock={() => setShowQuickRestock(true)}
              onOpenQuickCustomer={() => setShowQuickCustomer(true)}
              onHoldCart={handleHoldCart}
              onOpenHeld={() => setShowHeldModal(true)}
              onVoidCart={() => {
                if (!cart.length) return;
                setConfirmDialog({
                  title: 'Batalkan Transaksi (F9)?',
                  message: 'Seluruh item dalam keranjang saat ini akan dihapus.',
                  onConfirm: () => { setCart([]); setPosDiscount(0); pushToast('Transaksi dibatalkan', 'info'); },
                });
              }}
              onOpenCheckout={() => {
                if (!cart.length) { pushToast('Keranjang masih kosong', 'error'); return; }
                setShowCheckoutModal(true);
              }}
              onLoadSample={loadSampleData}
              card={card}
              inputCls={inputCls}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'tutup-kasir' && (
            <TutupKasirView
              transactions={transactions}
              shiftLogs={shiftLogs}
              setShiftLogs={setShiftLogs}
              settings={settings}
              setSettings={setSettings}
              currentUser={currentUser}
              pushToast={pushToast}
              addAudit={addAudit}
              card={card}
              inputCls={inputCls}
            />
          )}

          {activeTab === 'riwayat' && (
            <RiwayatView
              transactions={transactions}
              setTransactions={setTransactions}
              setProducts={setProducts}
              setDebts={setDebts}
              setStockLogs={setStockLogs}
              onPrintReceipt={setReceiptTx}
              setConfirmDialog={setConfirmDialog}
              pushToast={pushToast}
              addAudit={addAudit}
              card={card}
              inputCls={inputCls}
            />
          )}

          {activeTab === 'produk' && (
            <ProdukView
              products={products}
              setProducts={setProducts}
              stockLogs={stockLogs}
              setStockLogs={setStockLogs}
              settings={settings}
              setSettings={setSettings}
              pushToast={pushToast}
              setConfirmDialog={setConfirmDialog}
              addAudit={addAudit}
              queueSyncOp={queueSyncOp}
              onLoadSample={loadSampleData}
              card={card}
              inputCls={inputCls}
            />
          )}

          {activeTab === 'katalog' && (
            <KatalogView
              products={products}
              settings={settings}
              card={card}
              inputCls={inputCls}
              pushToast={pushToast}
            />
          )}

          {activeTab === 'expired' && (
            <ExpiredView
              products={products}
              expiredStats={expiredStats}
              card={card}
              inputCls={inputCls}
            />
          )}

          {activeTab === 'pembelian' && (
            <PembelianView
              products={products}
              setProducts={setProducts}
              suppliers={suppliers}
              purchases={purchases}
              setPurchases={setPurchases}
              setStockLogs={setStockLogs}
              pushToast={pushToast}
              addAudit={addAudit}
              card={card}
              inputCls={inputCls}
            />
          )}

          {activeTab === 'supplier' && (
            <SupplierView
              suppliers={suppliers}
              setSuppliers={setSuppliers}
              pushToast={pushToast}
              setConfirmDialog={setConfirmDialog}
              card={card}
              inputCls={inputCls}
            />
          )}

          {activeTab === 'hutang' && (
            <HutangView
              debts={debts}
              setDebts={setDebts}
              customers={customers}
              suppliers={suppliers}
              pushToast={pushToast}
              addAudit={addAudit}
              card={card}
              inputCls={inputCls}
            />
          )}

          {activeTab === 'pelanggan' && (
            <PelangganView
              customers={customers}
              setCustomers={setCustomers}
              transactions={transactions}
              pushToast={pushToast}
              setConfirmDialog={setConfirmDialog}
              card={card}
              inputCls={inputCls}
            />
          )}

          {activeTab === 'laporan' && (
            <LaporanView
              transactions={transactions}
              products={products}
              card={card}
              inputCls={inputCls}
            />
          )}

          {activeTab === 'users' && (
            <UsersView
              users={users}
              setUsers={setUsers}
              auditLogs={auditLogs}
              currentUser={currentUser}
              onSwitchUser={() => setShowLoginModal(true)}
              pushToast={pushToast}
              addAudit={addAudit}
              card={card}
              inputCls={inputCls}
            />
          )}

          {activeTab === 'cloud-sync' && (
            <CloudSyncView
              cloudCfg={cloudCfg}
              setCloudCfg={setCloudCfg}
              syncOutbox={syncOutbox}
              setSyncOutbox={setSyncOutbox}
              syncLogs={syncLogs}
              setSyncLogs={setSyncLogs}
              allData={{ settings, products, transactions, suppliers, customers, purchases, debts, stockLogs, users }}
              onRestoreSnapshot={(snap) => {
                if (snap.products) setProducts(snap.products);
                if (snap.transactions) setTransactions(snap.transactions);
                if (snap.suppliers) setSuppliers(snap.suppliers);
                if (snap.customers) setCustomers(snap.customers);
                if (snap.purchases) setPurchases(snap.purchases);
                if (snap.debts) setDebts(snap.debts);
                if (snap.settings) setSettings({ ...DEFAULT_SETTINGS, ...snap.settings });
                pushToast('Snapshot Cloud/JSON berhasil dipulihkan!');
              }}
              pushToast={pushToast}
              card={card}
              inputCls={inputCls}
            />
          )}

          {activeTab === 'pengaturan' && (
            <PengaturanView
              settings={settings}
              setSettings={setSettings}
              darkMode={darkMode}
              setDarkMode={setDarkMode}
              allData={{ settings, products, transactions, suppliers, customers, purchases, debts, stockLogs }}
              onRestoreAll={(data) => {
                if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
                if (data.products) setProducts(data.products);
                if (data.transactions) setTransactions(data.transactions);
                if (data.suppliers) setSuppliers(data.suppliers);
                if (data.customers) setCustomers(data.customers);
                if (data.purchases) setPurchases(data.purchases);
                if (data.debts) setDebts(data.debts);
                pushToast('Backup JSON berhasil dipulihkan!');
              }}
              pushToast={pushToast}
              card={card}
              inputCls={inputCls}
            />
          )}
        </main>
      </div>

      {/* ===================================================================== */}
      {/* GLOBAL MODALS                                                         */}
      {/* ===================================================================== */}
      {showF1Search && (
        <F1SearchModal
          products={products}
          query={f1Query}
          setQuery={setF1Query}
          priceMode={priceMode}
          onPick={(p, unitName) => { addProductToCart(p, unitName); setShowF1Search(false); }}
          onClose={() => setShowF1Search(false)}
          card={card}
          inputCls={inputCls}
        />
      )}

      {f7EditItem && (
        <F7PriceModal
          prod={f7EditItem.prod}
          onSave={(updatedUnits) => {
            setProducts((prev) => prev.map((p) => {
              if (p.id !== f7EditItem.prod.id) return p;
              const base = updatedUnits[0] || {};
              return {
                ...p,
                units: updatedUnits,
                sellPrice: Number(base.sellPrice) || p.sellPrice,
                wholesalePrice: Number(base.wholesalePrice) || p.wholesalePrice,
                costPrice: Number(base.costPrice) || p.costPrice,
              };
            }));
            setCart((prev) => prev.map((c) => {
              if (c.productId !== f7EditItem.prod.id) return c;
              const u = updatedUnits.find((x) => x.name === c.unit) || updatedUnits[0];
              const newPrice = priceMode === 'grosir' ? Number(u.wholesalePrice) : Number(u.sellPrice);
              return { ...c, price: newPrice, costPrice: Number(u.costPrice) || c.costPrice, availableUnits: updatedUnits };
            }));
            addAudit('EDIT_HARGA_F7', `Update harga multisatuan ${f7EditItem.prod.name}`);
            pushToast('Harga multisatuan diperbarui');
            setF7EditItem(null);
          }}
          onClose={() => setF7EditItem(null)}
          card={card}
          inputCls={inputCls}
        />
      )}

      {showQuickProduct && (
        <QuickProductModal
          onSave={(prod) => {
            const newProd = { ...prod, id: Date.now() };
            setProducts((prev) => [newProd, ...prev]);
            addProductToCart(newProd, newProd.unit, 1);
            setShowQuickProduct(false);
          }}
          onClose={() => setShowQuickProduct(false)}
          card={card}
          inputCls={inputCls}
        />
      )}

      {showQuickRestock && (
        <QuickRestockModal
          products={products}
          onSave={(productId, addQty, newCost) => {
            setProducts((prev) => prev.map((p) => {
              if (p.id !== Number(productId)) return p;
              const nextStock = Number((Number(p.stock || 0) + Number(addQty)).toFixed(3));
              setStockLogs((logs) => [{
                id: Date.now(), date: new Date().toISOString(), productId: p.id, productName: p.name,
                type: 'IN', qty: Number(addQty), beforeStock: p.stock, afterStock: nextStock,
                ref: 'QUICK-RESTOCK', note: 'Tambah stok cepat dari Kasir',
              }, ...logs]);
              return { ...p, stock: nextStock, costPrice: newCost > 0 ? newCost : p.costPrice };
            }));
            pushToast('Stok barang berhasil ditambahkan');
            setShowQuickRestock(false);
          }}
          onClose={() => setShowQuickRestock(false)}
          card={card}
          inputCls={inputCls}
        />
      )}

      {showQuickCustomer && (
        <QuickCustomerModal
          onSave={(c) => {
            const created = { ...c, id: Date.now(), deposit: 0 };
            setCustomers((prev) => [...prev, created]);
            setSelectedCustomerId(created.id);
            pushToast(`Pelanggan ${created.name} ditambahkan`);
            setShowQuickCustomer(false);
          }}
          onClose={() => setShowQuickCustomer(false)}
          card={card}
          inputCls={inputCls}
        />
      )}

      {showHeldModal && (
        <ModalShell title={`Antrean Transaksi Tertahan (${heldCarts.length})`} onClose={() => setShowHeldModal(false)} card={card}>
          {heldCarts.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">Belum ada transaksi tertahan.</p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {heldCarts.map((h) => (
                <div key={h.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm">{h.id} • {h.customerName}</div>
                    <div className="text-xs text-slate-500">{formatDateTimeID(h.time)} • {h.items.length} item • {formatRp(h.total)}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => {
                        setCart(h.items);
                        setSelectedCustomerId(h.customerId);
                        setPriceMode(h.priceMode || 'eceran');
                        setPosDiscount(h.discount || 0);
                        setHeldCarts((prev) => prev.filter((x) => x.id !== h.id));
                        setShowHeldModal(false);
                        pushToast(`Antrean ${h.id} dipanggil kembali`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                    >
                      Panggil
                    </button>
                    <button
                      onClick={() => setHeldCarts((prev) => prev.filter((x) => x.id !== h.id))}
                      className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ModalShell>
      )}

      {showCheckoutModal && (
        <CheckoutModal
          total={cartTotals.grandTotal}
          settings={settings}
          onConfirm={completeCheckout}
          onClose={() => setShowCheckoutModal(false)}
          card={card}
          inputCls={inputCls}
        />
      )}

      {receiptTx && (
        <ReceiptModal
          tx={receiptTx}
          settings={settings}
          onClose={() => setReceiptTx(null)}
          pushToast={pushToast}
          card={card}
        />
      )}

      {showLoginModal && (
        <SwitchUserModal
          users={users}
          currentUser={currentUser}
          onLogin={(u) => {
            setCurrentUser(u);
            setShowLoginModal(false);
            addAudit('LOGIN', `Ganti kasir ke ${u.username} (${u.role})`);
            pushToast(`Login sebagai ${u.name} (${u.role})`);
          }}
          onClose={() => setShowLoginModal(false)}
          card={card}
          inputCls={inputCls}
        />
      )}

      {showPrayerModal && (
        <ModalShell title="Jadwal Sholat Purwakarta (Kemenag RI)" onClose={() => setShowPrayerModal(false)} card={card}>
          <p className="text-xs text-slate-500 mb-3">
            Perhitungan astronomis offline untuk Kp. Gandaria, Darangdan, Purwakarta ({now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}).
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {prayerTimes.map((pt) => (
              <div key={pt.name} className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-center">
                <div className="text-xs text-slate-500 font-medium">{pt.name}</div>
                <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">{pt.time}</div>
              </div>
            ))}
          </div>
        </ModalShell>
      )}

      {confirmDialog && (
        <ModalShell title={confirmDialog.title} onClose={() => setConfirmDialog(null)} card={card}>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{confirmDialog.message}</p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setConfirmDialog(null)} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm font-medium">
              Batal
            </button>
            <button
              onClick={() => { confirmDialog.onConfirm?.(); setConfirmDialog(null); }}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
            >
              Ya, Lanjutkan
            </button>
          </div>
        </ModalShell>
      )}

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((tst) => (
          <div
            key={tst.id}
            className={`px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium text-white flex items-center gap-2 pointer-events-auto ${
              tst.type === 'error' ? 'bg-rose-600' : tst.type === 'info' ? 'bg-slate-800' : 'bg-emerald-600'
            }`}
          >
            {tst.type === 'error' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{tst.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 7. REUSABLE MODAL SHELL
// ============================================================================
function ModalShell({ title, onClose, children, card, wide = false }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3">
      <div className={`w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} rounded-2xl border shadow-2xl overflow-hidden ${card}`}>
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h3 className="font-bold text-base">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 max-h-[82vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

// ============================================================================
// 8. MODULE 1: DASHBOARD
// ============================================================================
function DashboardView({ products, transactions, customers, expiredStats, card, darkMode, onGoTab, onLoadSample }) {
  const todayStr = todayISO();
  const validTxs = useMemo(() => transactions.filter((t) => t.status !== 'void'), [transactions]);

  const metrics = useMemo(() => {
    const nowMs = Date.now();
    const last30 = validTxs.filter((t) => nowMs - new Date(t.date).getTime() <= 30 * 86400000);
    const todayTxs = validTxs.filter((t) => (t.date || '').slice(0, 10) === todayStr);
    const sales30 = last30.reduce((s, t) => s + (t.total || 0), 0);
    const revToday = todayTxs.reduce((s, t) => s + (t.total || 0), 0);
    const profitToday = todayTxs.reduce((s, t) => s + (t.profit ?? ((t.total || 0) - (t.totalCost || 0))), 0);
    return { sales30, revToday, profitToday, countToday: todayTxs.length };
  }, [validTxs, todayStr]);

  const chartData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const dayTxs = validTxs.filter((t) => (t.date || '').slice(0, 10) === iso);
      days.push({
        label: d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }),
        omset: dayTxs.reduce((s, t) => s + (t.total || 0), 0),
        laba: dayTxs.reduce((s, t) => s + (t.profit || 0), 0),
      });
    }
    return days;
  }, [validTxs]);

  const topProducts = useMemo(() => {
    const map = {};
    validTxs.forEach((tx) => {
      (tx.items || []).forEach((it) => {
        if (!map[it.name]) map[it.name] = { name: it.name, qty: 0, total: 0 };
        map[it.name].qty += Number(it.qty) || 0;
        map[it.name].total += Number(it.subtotal) || 0;
      });
    });
    return Object.values(map).sort((a, b) => b.total - a.total).slice(0, 5);
  }, [validTxs]);

  const topCustomers = useMemo(() => {
    const map = {};
    validTxs.forEach((tx) => {
      const n = tx.customerName || 'Eceran';
      if (!map[n]) map[n] = { name: n, count: 0, total: 0 };
      map[n].count += 1;
      map[n].total += Number(tx.total) || 0;
    });
    return Object.values(map).sort((a, b) => b.total - a.total).slice(0, 5);
  }, [validTxs]);

  return (
    <div className="space-y-4">
      {products.length === 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div>
            <div className="font-bold text-base">Selamat Datang di Hidayat POS (React JS)</div>
            <div className="text-xs text-emerald-100">Database produk masih kosong. Muat data contoh sembako untuk mencoba kasir, katalog, dan laporan seketika.</div>
          </div>
          <button
            onClick={onLoadSample}
            className="px-4 py-2 rounded-xl bg-white text-emerald-700 font-bold text-xs flex items-center gap-1.5 shadow hover:bg-emerald-50"
          >
            <Sparkles className="w-4 h-4" /> Muat Data Contoh Sembako
          </button>
        </div>
      )}

      {(expiredStats.expired > 0 || expiredStats.warning > 0) && (
        <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Perhatian Expired: <b>{expiredStats.expired}</b> produk sudah expired & <b>{expiredStats.warning}</b> mendekati &lt;30 hari.</span>
          </div>
          <button onClick={() => onGoTab('expired')} className="text-xs font-bold underline text-amber-700 dark:text-amber-300">
            Cek Monitor →
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard title="Omset Hari Ini" value={formatRp(metrics.revToday)} sub={`${metrics.countToday} transaksi`} color="emerald" card={card} />
        <KpiCard title="Laba Kotor Hari Ini" value={formatRp(metrics.profitToday)} sub="Omset - HPP" color="teal" card={card} />
        <KpiCard title="Penjualan 30 Hari" value={formatRp(metrics.sales30)} sub={`${validTxs.length} total nota`} color="blue" card={card} />
        <KpiCard title="Total Produk Aktif" value={String(products.length)} sub={`${customers.length} pelanggan terdaftar`} color="violet" card={card} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className={`lg:col-span-2 p-4 rounded-2xl border ${card}`}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-sm">Grafik Penjualan 7 Hari Terakhir</h2>
            <button onClick={() => onGoTab('pos')} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1">
              <ShoppingCart className="w-3.5 h-3.5" /> Buka Kasir
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#334155' : '#e2e8f0'} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: darkMode ? '#cbd5e1' : '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: darkMode ? '#cbd5e1' : '#475569' }} />
                <Tooltip formatter={(val) => formatRp(val)} />
                <Bar dataKey="omset" name="Omset" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="laba" name="Laba Kotor" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4">
          <div className={`p-4 rounded-2xl border ${card}`}>
            <h2 className="font-bold text-sm mb-2.5">Produk Terlaris</h2>
            {topProducts.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">Belum ada data penjualan.</p>
            ) : (
              <div className="space-y-2">
                {topProducts.map((p, idx) => (
                  <div key={p.name} className="flex items-center justify-between text-xs">
                    <span className="truncate pr-2"><b className="text-emerald-600">#{idx + 1}</b> {p.name}</span>
                    <span className="font-bold shrink-0">{formatRp(p.total)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={`p-4 rounded-2xl border ${card}`}>
            <h2 className="font-bold text-sm mb-2.5">Pelanggan Teratas</h2>
            {topCustomers.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">Belum ada transaksi pelanggan.</p>
            ) : (
              <div className="space-y-2">
                {topCustomers.map((c, idx) => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <span className="truncate pr-2"><b>#{idx + 1}</b> {c.name} ({c.count}x)</span>
                    <span className="font-bold text-emerald-600 shrink-0">{formatRp(c.total)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ title, value, sub, color, card }) {
  const accent = {
    emerald: 'text-emerald-600 dark:text-emerald-400',
    teal: 'text-teal-600 dark:text-teal-400',
    blue: 'text-blue-600 dark:text-blue-400',
    violet: 'text-violet-600 dark:text-violet-400',
    rose: 'text-rose-600 dark:text-rose-400',
    amber: 'text-amber-600 dark:text-amber-400',
  }[color] || 'text-emerald-600';
  return (
    <div className={`p-4 rounded-2xl border shadow-xs ${card}`}>
      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{title}</div>
      <div className={`text-xl font-extrabold mt-1 ${accent}`}>{value}</div>
      {sub && <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
}

// ============================================================================
// 9. MODULE 2: KASIR (POS)
// ============================================================================
function PosCashierView({
  t, settings, currentUser, products, customers, cart, setCart, heldCarts,
  priceMode, onPriceModeChange, selectedCustomerId, setSelectedCustomerId,
  barcodeInput, setBarcodeInput, qtyInput, setQtyInput, barcodeRef, qtyRef,
  posDiscount, setPosDiscount, posTaxOn, setPosTaxOn, posFullscreen, setPosFullscreen,
  scaleEnabled, setScaleEnabled, scaleWeight, setScaleWeight, isListeningVoice,
  onVoiceSearch, cartTotals, addProductToCart, onOpenF1, onOpenF7,
  onOpenQuickProduct, onOpenQuickRestock, onOpenQuickCustomer, onHoldCart,
  onOpenHeld, onVoidCart, onOpenCheckout, onLoadSample, card, inputCls
}) {
  const suggestions = useMemo(() => {
    const q = barcodeInput.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) =>
      (p.name || '').toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q)
    ).slice(0, 6);
  }, [barcodeInput, products]);

  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    const q = barcodeInput.trim().toLowerCase();
    if (!q) return;
    const exact = products.find((p) => (p.sku || '').toLowerCase() === q) || suggestions[0];
    if (exact) {
      addProductToCart(exact);
    } else {
      onOpenF1();
    }
  };

  return (
    <div className="space-y-3">
      {/* Dark Cashier Header Bar */}
      <div className="rounded-2xl bg-slate-900 text-white p-3 flex flex-wrap items-center justify-between gap-2 shadow">
        <div className="flex flex-wrap items-center gap-3">
          <div className="font-black tracking-wide text-emerald-400 text-sm">HIDAYAT POS</div>
          <span className="text-xs text-slate-300">Kasir: <b>{currentUser?.name}</b></span>
          <span className="text-xs text-slate-400 hidden sm:inline">• {todayISO()} • Nota: AUTO</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Customer Selector */}
          <div className="flex items-center gap-1">
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(Number(e.target.value))}
              className="bg-slate-800 border border-slate-700 text-white text-xs rounded-lg px-2 py-1.5"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <button onClick={onOpenQuickCustomer} className="px-2 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold">
              + Baru
            </button>
          </div>

          {/* Eceran / Grosir Toggle */}
          <div className="flex rounded-lg overflow-hidden border border-slate-700 text-xs font-bold">
            <button
              onClick={() => onPriceModeChange('eceran')}
              className={`px-2.5 py-1.5 ${priceMode === 'eceran' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}
            >
              {t.eceran}
            </button>
            <button
              onClick={() => onPriceModeChange('grosir')}
              className={`px-2.5 py-1.5 ${priceMode === 'grosir' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`}
            >
              {t.grosir}
            </button>
          </div>

          <button
            onClick={() => setPosFullscreen((v) => !v)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
            title="Mode Layar Penuh Kasir"
          >
            {posFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Top Row: Barcode Input + Red-Bordered Total Display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className={`lg:col-span-7 p-3.5 rounded-2xl border space-y-2.5 ${card}`}>
          <form onSubmit={handleBarcodeSubmit} className="relative flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <input
                ref={barcodeRef}
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder="Scan Barcode / Ketik Nama Barang (F2)..."
                className={`w-full px-3 py-2.5 rounded-xl border text-sm font-medium ${inputCls}`}
              />
              {suggestions.length > 0 && (
                <div className={`absolute left-0 right-0 top-full mt-1 z-20 rounded-xl border shadow-xl overflow-hidden ${card}`}>
                  {suggestions.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => addProductToCart(p)}
                      className="w-full px-3 py-2 text-left text-xs hover:bg-emerald-500/10 flex items-center justify-between border-b last:border-b-0 border-slate-200 dark:border-slate-700"
                    >
                      <div>
                        <div className="font-bold">{p.name}</div>
                        <div className="text-[11px] text-slate-500">{p.sku} • Stok: {p.stock} {p.unit}</div>
                      </div>
                      <span className="font-bold text-emerald-600">
                        {formatRp(priceMode === 'grosir' ? (p.wholesalePrice || p.sellPrice) : p.sellPrice)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <input
              ref={qtyRef}
              type="number"
              step="0.01"
              min="0.01"
              value={scaleEnabled ? scaleWeight : qtyInput}
              onChange={(e) => scaleEnabled ? setScaleWeight(Number(e.target.value)) : setQtyInput(e.target.value)}
              className={`w-20 px-2.5 py-2.5 rounded-xl border text-sm font-bold text-center ${inputCls}`}
              title="Qty (F5)"
            />

            <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-1">
              <Plus className="w-4 h-4" /> Tambah
            </button>
          </form>

          {/* Action Toolbar */}
          <div className="flex flex-wrap gap-1.5">
            <button onClick={onOpenF1} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1">
              <Search className="w-3.5 h-3.5" /> {t.cari}
            </button>
            <button
              onClick={onVoiceSearch}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 ${isListeningVoice ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-200 dark:bg-slate-700'}`}
            >
              <Mic className="w-3.5 h-3.5" /> Suara
            </button>
            <button
              onClick={() => setScaleEnabled((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 ${scaleEnabled ? 'bg-amber-500 text-slate-950' : 'bg-slate-200 dark:bg-slate-700'}`}
            >
              <Scale className="w-3.5 h-3.5" /> Timbangan {scaleEnabled ? `${scaleWeight} kg` : ''}
            </button>
            <button onClick={onOpenQuickProduct} className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              + Barang Baru
            </button>
            <button onClick={onOpenQuickRestock} className="px-3 py-1.5 rounded-lg bg-teal-500/15 text-teal-700 dark:text-teal-300 text-xs font-semibold">
              + Tambah Stok
            </button>
            {products.length === 0 && (
              <button onClick={onLoadSample} className="px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Muat Contoh
              </button>
            )}
          </div>
        </div>

        {/* Red-Bordered Total Tagihan Display */}
        <div className="lg:col-span-5 p-3.5 rounded-2xl border-2 border-rose-500 bg-rose-50/70 dark:bg-rose-950/30 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold tracking-wider text-rose-600 dark:text-rose-400">{t.totalTagihan}</span>
            <span className="text-xs font-semibold text-slate-500">{cart.length} item</span>
          </div>
          <div className="text-3xl sm:text-4xl font-black text-rose-600 dark:text-rose-400 font-mono tracking-tight my-1">
            {formatRp(cartTotals.grandTotal)}
          </div>
          <div className="text-[11px] italic text-slate-600 dark:text-slate-300 line-clamp-1">
            Terbilang: {angkaKeTerbilang(cartTotals.grandTotal)}
          </div>
        </div>
      </div>

      {/* Transaction Table (Red Header) */}
      <div className={`rounded-2xl border overflow-hidden ${card}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-rose-600 text-white">
              <tr>
                <th className="p-2.5 text-center w-9">No</th>
                <th className="p-2.5 text-left">Kode / Nama Item</th>
                <th className="p-2.5 text-center w-28">Qty</th>
                <th className="p-2.5 text-left w-28">Satuan</th>
                <th className="p-2.5 text-right w-32">Harga (F7)</th>
                <th className="p-2.5 text-center w-20">Disc %</th>
                <th className="p-2.5 text-right w-32">Subtotal</th>
                <th className="p-2.5 text-center w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {cart.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-slate-400">
                    Keranjang kosong. Scan barcode, ketik nama barang, atau tekan <b>F1</b> untuk membuka daftar barang.
                  </td>
                </tr>
              ) : (
                cart.map((item, idx) => {
                  const sub = Math.round(item.qty * item.price * (1 - (Number(item.discPct) || 0) / 100));
                  return (
                    <tr key={item.uid} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                      <td className="p-2 text-center font-semibold">{idx + 1}</td>
                      <td className="p-2">
                        <div className="font-bold text-sm">{item.name}</div>
                        <div className="text-[10px] font-mono text-slate-500">{item.sku}</div>
                      </td>
                      <td className="p-2">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setCart((prev) => prev.map((c) => c.uid === item.uid ? { ...c, qty: Math.max(0.1, Number((c.qty - 1).toFixed(3))) } : c))}
                            className="p-1 rounded bg-slate-200 dark:bg-slate-700"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <input
                            type="number"
                            step="0.1"
                            min="0.01"
                            value={item.qty}
                            onChange={(e) => setCart((prev) => prev.map((c) => c.uid === item.uid ? { ...c, qty: Math.max(0.01, Number(e.target.value) || 1) } : c))}
                            className={`w-12 text-center font-bold rounded border py-0.5 ${inputCls}`}
                          />
                          <button
                            onClick={() => setCart((prev) => prev.map((c) => c.uid === item.uid ? { ...c, qty: Number((c.qty + 1).toFixed(3)) } : c))}
                            className="p-1 rounded bg-slate-200 dark:bg-slate-700"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                      <td className="p-2">
                        <select
                          value={item.unit}
                          onChange={(e) => {
                            const nextU = (item.availableUnits || []).find((u) => u.name === e.target.value);
                            if (!nextU) return;
                            const nextP = priceMode === 'grosir' ? Number(nextU.wholesalePrice || nextU.sellPrice) : Number(nextU.sellPrice);
                            setCart((prev) => prev.map((c) => c.uid === item.uid ? { ...c, unit: nextU.name, unitFactor: Number(nextU.qty) || 1, price: nextP, costPrice: Number(nextU.costPrice) || c.costPrice } : c));
                          }}
                          className={`w-full rounded border px-1.5 py-1 text-xs ${inputCls}`}
                        >
                          {(item.availableUnits || [{ name: item.unit }]).map((u) => (
                            <option key={u.name} value={u.name}>{u.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2 text-right">
                        <button
                          onClick={() => onOpenF7(item)}
                          className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
                          title="Klik untuk edit harga multisatuan (F7)"
                        >
                          {formatRp(item.price)}
                        </button>
                      </td>
                      <td className="p-2 text-center">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={item.discPct}
                          onChange={(e) => setCart((prev) => prev.map((c) => c.uid === item.uid ? { ...c, discPct: Math.min(100, Math.max(0, Number(e.target.value) || 0)) } : c))}
                          className={`w-14 text-center rounded border py-0.5 ${inputCls}`}
                        />
                      </td>
                      <td className="p-2 text-right font-extrabold">{formatRp(sub)}</td>
                      <td className="p-2 text-center">
                        <button onClick={() => setCart((prev) => prev.filter((c) => c.uid !== item.uid))} className="text-rose-500 hover:text-rose-700 p-1">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Controls: Discount, Tax, Hold, Void, Pay */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-1.5">
              <span className="font-semibold">Diskon (Rp):</span>
              <input
                type="number"
                min="0"
                value={posDiscount}
                onChange={(e) => setPosDiscount(Math.max(0, Number(e.target.value) || 0))}
                className={`w-28 rounded-lg border px-2 py-1 font-bold ${inputCls}`}
              />
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={posTaxOn} onChange={(e) => setPosTaxOn(e.target.checked)} className="rounded" />
              <span className="font-semibold">{settings.taxName} {settings.taxRate}%</span>
              {posTaxOn && <span className="text-slate-500">({formatRp(cartTotals.taxAmount)})</span>}
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button onClick={onHoldCart} className="px-3 py-2 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-1">
              <PauseCircle className="w-4 h-4" /> {t.hold}
            </button>
            <button onClick={onOpenHeld} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-bold flex items-center gap-1">
              <PlayCircle className="w-4 h-4" /> Antrean ({heldCarts.length})
            </button>
            <button onClick={onVoidCart} className="px-3 py-2 rounded-xl bg-rose-500/15 text-rose-600 text-xs font-bold">
              {t.void}
            </button>
            <button onClick={onOpenCheckout} className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold shadow-md flex items-center gap-1.5">
              <CreditCard className="w-4 h-4" /> {t.bayar}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 10. MODULE 3: TUTUP KASIR
// ============================================================================
function TutupKasirView({ transactions, shiftLogs, setShiftLogs, settings, setSettings, currentUser, pushToast, addAudit, card, inputCls }) {
  const [openingCash, setOpeningCash] = useState(500000);
  const [cashOut, setCashOut] = useState(0);
  const [denoms, setDenoms] = useState({ 100000: 0, 50000: 0, 20000: 0, 10000: 0, 5000: 0, 2000: 0, 1000: 0, 500: 0, 200: 0 });
  const [note, setNote] = useState('');

  const todayTxs = useMemo(() => transactions.filter((t) => t.status !== 'void' && (t.date || '').slice(0, 10) === todayISO()), [transactions]);
  const cashSales = todayTxs.filter((t) => t.paymentMethod === 'Tunai').reduce((s, t) => s + t.total, 0)
    + todayTxs.filter((t) => t.paymentMethod === 'Split').reduce((s, t) => s + (t.splitCash || 0), 0);
  const nonCashSales = todayTxs.filter((t) => t.paymentMethod !== 'Tunai').reduce((s, t) => s + (t.paymentMethod === 'Split' ? (t.splitNonCash || 0) : t.total), 0);
  const expectedCash = openingCash + cashSales - cashOut;
  const physicalCash = Object.entries(denoms).reduce((s, [k, v]) => s + Number(k) * (Number(v) || 0), 0);
  const diff = physicalCash - expectedCash;

  const handleCloseShift = () => {
    const record = {
      id: Date.now(),
      date: new Date().toISOString(),
      cashier: currentUser?.name || 'Admin',
      openingCash, cashSales, nonCashSales, cashOut, expectedCash, physicalCash, diff, note,
    };
    setShiftLogs((prev) => [record, ...prev]);
    addAudit('TUTUP_KASIR', `Fisik ${formatRp(physicalCash)} | Selisih ${formatRp(diff)}`);
    pushToast('Shift kasir berhasil ditutup & dicatat!');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard title="Penjualan Tunai Hari Ini" value={formatRp(cashSales)} color="emerald" card={card} />
        <KpiCard title="Non-Tunai (QRIS/Transfer/Piutang)" value={formatRp(nonCashSales)} color="blue" card={card} />
        <KpiCard title="Kas Seharusnya di Laci" value={formatRp(expectedCash)} color="teal" card={card} />
        <KpiCard title="Selisih Kas Fisik" value={formatRp(diff)} sub={diff === 0 ? 'Cocok / Balance' : diff > 0 ? 'Lebih' : 'Kurang'} color={diff === 0 ? 'emerald' : 'rose'} card={card} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className={`p-4 rounded-2xl border space-y-3 ${card}`}>
          <h3 className="font-bold text-sm">Hitung Pecahan Uang Fisik</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.keys(denoms).sort((a, b) => Number(b) - Number(a)).map((d) => (
              <label key={d} className="text-xs space-y-1">
                <span className="font-semibold">{formatRp(d)}</span>
                <input
                  type="number"
                  min="0"
                  value={denoms[d]}
                  onChange={(e) => setDenoms((prev) => ({ ...prev, [d]: Math.max(0, Number(e.target.value) || 0) }))}
                  className={`w-full rounded-lg border px-2 py-1.5 ${inputCls}`}
                />
              </label>
            ))}
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 flex justify-between font-bold text-sm">
            <span>Total Uang Fisik:</span>
            <span className="text-emerald-600">{formatRp(physicalCash)}</span>
          </div>
        </div>

        <div className={`p-4 rounded-2xl border space-y-3 ${card}`}>
          <h3 className="font-bold text-sm">Rekonsiliasi Shift</h3>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label className="space-y-1">
              <span className="font-semibold">Modal Awal Laci</span>
              <input type="number" value={openingCash} onChange={(e) => setOpeningCash(Number(e.target.value) || 0)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Kas Keluar (Biaya)</span>
              <input type="number" value={cashOut} onChange={(e) => setCashOut(Number(e.target.value) || 0)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} />
            </label>
          </div>
          <label className="block text-xs space-y-1">
            <span className="font-semibold">Catatan Shift</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Contoh: Setor ke brankas..." className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} />
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(settings.autoCloseMidnight)}
              onChange={(e) => setSettings((s) => ({ ...s, autoCloseMidnight: e.target.checked }))}
            />
            <span>Aktifkan Auto-Tutup Shift otomatis lewat pukul 00:00</span>
          </label>
          <button onClick={handleCloseShift} className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
            Simpan & Tutup Shift Kasir
          </button>
        </div>
      </div>

      {shiftLogs.length > 0 && (
        <div className={`p-4 rounded-2xl border ${card}`}>
          <h3 className="font-bold text-sm mb-2">Riwayat Tutup Kasir</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                <tr><th className="p-2 text-left">Waktu</th><th className="p-2 text-left">Kasir</th><th className="p-2 text-right">Tunai</th><th className="p-2 text-right">Fisik</th><th className="p-2 text-right">Selisih</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {shiftLogs.map((s) => (
                  <tr key={s.id}>
                    <td className="p-2">{formatDateTimeID(s.date)}</td>
                    <td className="p-2">{s.cashier}</td>
                    <td className="p-2 text-right">{formatRp(s.cashSales)}</td>
                    <td className="p-2 text-right font-bold">{formatRp(s.physicalCash)}</td>
                    <td className={`p-2 text-right font-bold ${s.diff === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatRp(s.diff)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 11. MODULE 4: RIWAYAT TRANSAKSI
// ============================================================================
function RiwayatView({ transactions, setTransactions, setProducts, setDebts, setStockLogs, onPrintReceipt, setConfirmDialog, pushToast, addAudit, card, inputCls }) {
  const [period, setPeriod] = useState('all');
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const nowD = new Date();
    return transactions.filter((t) => {
      if (q && !(t.invoice || '').toLowerCase().includes(q.toLowerCase()) && !(t.customerName || '').toLowerCase().includes(q.toLowerCase())) return false;
      const d = new Date(t.date);
      if (period === 'today') return (t.date || '').slice(0, 10) === todayISO();
      if (period === 'month') return d.getMonth() === nowD.getMonth() && d.getFullYear() === nowD.getFullYear();
      if (period === 'year') return d.getFullYear() === nowD.getFullYear();
      return true;
    });
  }, [transactions, period, q]);

  const handleVoidTx = (tx) => {
    setConfirmDialog({
      title: `Void / Retur Nota ${tx.invoice}?`,
      message: 'Stok barang akan dikembalikan otomatis dan piutang terkait (jika ada) akan dibersihkan.',
      onConfirm: () => {
        setTransactions((prev) => prev.map((x) => x.id === tx.id ? { ...x, status: 'void' } : x));
        setProducts((prev) => prev.map((p) => {
          const matched = (tx.items || []).filter((it) => it.productId === p.id);
          if (!matched.length) return p;
          const back = matched.reduce((s, m) => s + m.qty * (m.unitFactor || 1), 0);
          return { ...p, stock: Number((Number(p.stock || 0) + back).toFixed(3)) };
        }));
        setDebts((prev) => prev.filter((d) => d.refInvoice !== tx.invoice));
        setStockLogs((prev) => [{
          id: Date.now(), date: new Date().toISOString(), productId: 0, productName: `Void ${tx.invoice}`,
          type: 'IN', qty: tx.items?.length || 0, beforeStock: 0, afterStock: 0, ref: tx.invoice, note: 'Retur / Void Transaksi',
        }, ...prev]);
        addAudit('VOID_TX', `Void nota ${tx.invoice} senilai ${formatRp(tx.total)}`);
        pushToast(`Nota ${tx.invoice} di-void & stok dikembalikan`, 'info');
      },
    });
  };

  return (
    <div className="space-y-3">
      <div className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-2 ${card}`}>
        <div className="flex flex-wrap gap-1.5">
          {[['today', 'Hari Ini'], ['month', 'Bulan Ini'], ['year', 'Tahun Ini'], ['all', 'Semua']].map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => setPeriod(k)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${period === k ? 'bg-emerald-600 text-white' : 'bg-slate-200/70 dark:bg-slate-700'}`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari invoice / pelanggan..." className={`px-3 py-1.5 rounded-lg border text-xs w-56 ${inputCls}`} />
      </div>

      <div className={`rounded-2xl border overflow-hidden ${card}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="p-2.5 text-left">Invoice</th>
                <th className="p-2.5 text-left">Waktu</th>
                <th className="p-2.5 text-left">Pelanggan</th>
                <th className="p-2.5 text-left">Metode</th>
                <th className="p-2.5 text-right">Total</th>
                <th className="p-2.5 text-center">Status</th>
                <th className="p-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-slate-500">Belum ada riwayat transaksi.</td></tr>
              ) : (
                filtered.map((tx) => (
                  <tr key={tx.id}>
                    <td className="p-2.5 font-mono font-bold">{tx.invoice}</td>
                    <td className="p-2.5">{formatDateTimeID(tx.date)}</td>
                    <td className="p-2.5">{tx.customerName}</td>
                    <td className="p-2.5">{tx.paymentMethod}</td>
                    <td className="p-2.5 text-right font-bold">{formatRp(tx.total)}</td>
                    <td className="p-2.5 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${tx.status === 'void' ? 'bg-rose-500/15 text-rose-600' : 'bg-emerald-500/15 text-emerald-600'}`}>
                        {tx.status === 'void' ? 'VOID' : 'SELESAI'}
                      </span>
                    </td>
                    <td className="p-2.5 text-right space-x-1.5">
                      <button onClick={() => onPrintReceipt(tx)} className="px-2 py-1 rounded bg-blue-600 text-white text-[11px] font-semibold">
                        Struk / E-Nota
                      </button>
                      {tx.status !== 'void' && (
                        <button onClick={() => handleVoidTx(tx)} className="px-2 py-1 rounded bg-rose-500/15 text-rose-600 text-[11px] font-semibold">
                          Void
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 12. MODULE 5: PRODUK / STOK (Table/Grid, Kartu Stok, Cek Kerugian, Isi Stok)
// ============================================================================
function ProdukView({ products, setProducts, stockLogs, setStockLogs, settings, pushToast, setConfirmDialog, addAudit, queueSyncOp, onLoadSample, card, inputCls }) {
  const [subTab, setSubTab] = useState('list'); // list | kartu | kerugian
  const [viewMode, setViewMode] = useState('table');
  const [q, setQ] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [editProd, setEditProd] = useState(null);
  const [showBulkStock, setShowBulkStock] = useState(false);

  const categories = useMemo(() => ['all', ...Array.from(new Set(products.map((p) => p.category || 'Umum')))], [products]);

  const filtered = useMemo(() => products.filter((p) => {
    if (catFilter !== 'all' && (p.category || 'Umum') !== catFilter) return false;
    if (q && !(p.name || '').toLowerCase().includes(q.toLowerCase()) && !(p.sku || '').toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  }), [products, catFilter, q]);

  const financials = useMemo(() => {
    let aset = 0, labaEcer = 0, labaGrosir = 0;
    products.forEach((p) => {
      const st = Math.max(0, Number(p.stock) || 0);
      aset += st * (Number(p.costPrice) || 0);
      labaEcer += st * ((Number(p.sellPrice) || 0) - (Number(p.costPrice) || 0));
      labaGrosir += st * ((Number(p.wholesalePrice || p.sellPrice) || 0) - (Number(p.costPrice) || 0));
    });
    return { aset, labaEcer, labaGrosir };
  }, [products]);

  const lossItems = useMemo(() => products.filter((p) =>
    (Number(p.sellPrice) || 0) <= (Number(p.costPrice) || 0) ||
    (Number(p.wholesalePrice || p.sellPrice) || 0) < (Number(p.costPrice) || 0)
  ), [products]);

  const autoFixLoss = () => {
    setProducts((prev) => prev.map((p) => {
      const c = Number(p.costPrice) || 0;
      if ((Number(p.sellPrice) || 0) <= c || (Number(p.wholesalePrice || p.sellPrice) || 0) < c) {
        return { ...p, sellPrice: Math.ceil((c * 1.15) / 100) * 100, wholesalePrice: Math.ceil((c * 1.07) / 100) * 100 };
      }
      return p;
    }));
    addAudit('AUTO_FIX_LOSS', 'Auto-perbaiki margin produk yang rugi (+15% ecer, +7% grosir)');
    pushToast('Margin produk rugi diperbaiki otomatis!');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <KpiCard title="Total Aset (HPP)" value={formatRp(financials.aset)} color="blue" card={card} />
        <KpiCard title="Est. Laba Eceran" value={formatRp(financials.labaEcer)} color="emerald" card={card} />
        <KpiCard title="Est. Laba Grosiran" value={formatRp(financials.labaGrosir)} color="teal" card={card} />
      </div>

      <div className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-2 ${card}`}>
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setSubTab('list')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${subTab === 'list' ? 'bg-emerald-600 text-white' : 'bg-slate-200/70 dark:bg-slate-700'}`}>
            Daftar Produk ({products.length})
          </button>
          <button onClick={() => setSubTab('kartu')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${subTab === 'kartu' ? 'bg-emerald-600 text-white' : 'bg-slate-200/70 dark:bg-slate-700'}`}>
            Kartu Stok & Mutasi ({stockLogs.length})
          </button>
          <button onClick={() => setSubTab('kerugian')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${subTab === 'kerugian' ? 'bg-rose-600 text-white' : 'bg-rose-500/15 text-rose-600'}`}>
            Cek Kerugian ({lossItems.length})
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {products.length === 0 && (
            <button onClick={onLoadSample} className="px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-bold">
              Muat Contoh
            </button>
          )}
          <button onClick={() => setShowBulkStock(true)} className="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold">
            Isi Stok Massal
          </button>
          <button
            onClick={() => setEditProd({ sku: `BRG${Date.now().toString().slice(-6)}`, name: '', category: 'Sembako', rack: 'A1', stock: 10, costPrice: 0, sellPrice: 0, wholesalePrice: 0, unit: 'Pcs', expiryDate: '' })}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Produk
          </button>
        </div>
      </div>

      {subTab === 'list' && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama / barcode..." className={`flex-1 min-w-[200px] px-3 py-2 rounded-xl border text-xs ${inputCls}`} />
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className={`px-3 py-2 rounded-xl border text-xs ${inputCls}`}>
              {categories.map((c) => <option key={c} value={c}>{c === 'all' ? 'Semua Kategori' : c}</option>)}
            </select>
            <button onClick={() => setViewMode((v) => v === 'table' ? 'grid' : 'table')} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-bold">
              {viewMode === 'table' ? 'Tampilan Grid' : 'Tampilan Tabel'}
            </button>
          </div>

          {viewMode === 'table' ? (
            <div className={`rounded-2xl border overflow-hidden ${card}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-2.5 text-left">Produk</th>
                      <th className="p-2.5 text-left">Kategori / Rak</th>
                      <th className="p-2.5 text-center">Stok</th>
                      <th className="p-2.5 text-right">HPP</th>
                      <th className="p-2.5 text-right">Eceran</th>
                      <th className="p-2.5 text-right">Grosir</th>
                      <th className="p-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {filtered.map((p) => {
                      const low = Number(p.stock) <= Number(settings.lowStockThreshold || 5);
                      return (
                        <tr key={p.id}>
                          <td className="p-2.5">
                            <div className="font-bold">{p.name}</div>
                            <div className="text-[10px] font-mono text-slate-500">{p.sku}</div>
                          </td>
                          <td className="p-2.5">{p.category} • Rak {p.rack || '-'}</td>
                          <td className="p-2.5 text-center">
                            <span className={`px-2 py-0.5 rounded-full font-bold ${low ? 'bg-rose-500/15 text-rose-600' : 'bg-emerald-500/15 text-emerald-600'}`}>
                              {p.stock} {p.unit}
                            </span>
                          </td>
                          <td className="p-2.5 text-right">{formatRp(p.costPrice)}</td>
                          <td className="p-2.5 text-right font-bold">{formatRp(p.sellPrice)}</td>
                          <td className="p-2.5 text-right text-amber-600 font-semibold">{formatRp(p.wholesalePrice || p.sellPrice)}</td>
                          <td className="p-2.5 text-right space-x-1">
                            <button onClick={() => setEditProd(p)} className="p-1.5 rounded bg-blue-500/15 text-blue-600"><Edit3 className="w-3.5 h-3.5" /></button>
                            <button
                              onClick={() => setConfirmDialog({
                                title: `Hapus ${p.name}?`,
                                message: 'Produk akan dihapus permanen dari katalog.',
                                onConfirm: () => { setProducts((prev) => prev.filter((x) => x.id !== p.id)); pushToast('Produk dihapus', 'info'); },
                              })}
                              className="p-1.5 rounded bg-rose-500/15 text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.map((p) => (
                <div key={p.id} className={`p-3.5 rounded-2xl border space-y-2 ${card}`}>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <div className="font-bold text-sm">{p.name}</div>
                      <div className="text-[11px] font-mono text-slate-500">{p.sku} • Rak {p.rack || '-'}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 text-xs font-bold">{p.stock} {p.unit}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 text-[11px] pt-1 border-t border-slate-200 dark:border-slate-700">
                    <div>HPP<div className="font-bold">{formatRp(p.costPrice)}</div></div>
                    <div>Ecer<div className="font-bold text-emerald-600">{formatRp(p.sellPrice)}</div></div>
                    <div>Grosir<div className="font-bold text-amber-600">{formatRp(p.wholesalePrice || p.sellPrice)}</div></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {subTab === 'kartu' && (
        <div className={`rounded-2xl border overflow-hidden ${card}`}>
          <table className="w-full text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
              <tr><th className="p-2.5 text-left">Waktu</th><th className="p-2.5 text-left">Produk</th><th className="p-2.5 text-center">Tipe</th><th className="p-2.5 text-right">Qty</th><th className="p-2.5 text-left">Referensi</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {stockLogs.length === 0 ? (
                <tr><td colSpan={5} className="p-6 text-center text-slate-500">Belum ada mutasi stok.</td></tr>
              ) : stockLogs.slice(0, 100).map((l) => (
                <tr key={l.id}>
                  <td className="p-2">{formatDateTimeID(l.date)}</td>
                  <td className="p-2 font-semibold">{l.productName}</td>
                  <td className="p-2 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${l.type === 'IN' ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-600'}`}>{l.type}</span>
                  </td>
                  <td className="p-2 text-right font-bold">{l.qty}</td>
                  <td className="p-2 text-slate-500">{l.ref} • {l.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'kerugian' && (
        <div className={`p-4 rounded-2xl border space-y-3 ${card}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm">Audit Margin & Cek Kerugian</h3>
              <p className="text-xs text-slate-500">Mendeteksi produk dengan harga jual eceran atau grosir di bawah HPP.</p>
            </div>
            {lossItems.length > 0 && (
              <button onClick={autoFixLoss} className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                Auto-Perbaiki Semua
              </button>
            )}
          </div>
          {lossItems.length === 0 ? (
            <div className="p-6 text-center text-emerald-600 font-semibold text-sm">Semua produk memiliki margin sehat!</div>
          ) : (
            <div className="space-y-2">
              {lossItems.map((p) => (
                <div key={p.id} className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold">{p.name}</div>
                    <div>HPP: {formatRp(p.costPrice)} | Ecer: {formatRp(p.sellPrice)} | Grosir: {formatRp(p.wholesalePrice)}</div>
                  </div>
                  <button onClick={() => setEditProd(p)} className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold">Perbaiki</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {editProd && (
        <ProductFormModal
          initial={editProd}
          onSave={(saved) => {
            if (saved.id) {
              setProducts((prev) => prev.map((x) => x.id === saved.id ? saved : x));
              pushToast('Produk diperbarui');
            } else {
              setProducts((prev) => [{ ...saved, id: Date.now() }, ...prev]);
              pushToast('Produk baru ditambahkan');
            }
            queueSyncOp('products', 'upsert', { sku: saved.sku, name: saved.name });
            setEditProd(null);
          }}
          onClose={() => setEditProd(null)}
          card={card}
          inputCls={inputCls}
        />
      )}

      {showBulkStock && (
        <ModalShell title="Isi Stok Massal (Semua Produk)" onClose={() => setShowBulkStock(false)} card={card}>
          <p className="text-xs text-slate-500 mb-3">Tambahkan stok secara instan ke seluruh produk yang stoknya di bawah batas aman.</p>
          <div className="flex gap-2">
            {[10, 25, 50].map((amt) => (
              <button
                key={amt}
                onClick={() => {
                  setProducts((prev) => prev.map((p) => ({ ...p, stock: Number(p.stock || 0) + amt })));
                  setStockLogs((prev) => [{ id: Date.now(), date: new Date().toISOString(), productId: 0, productName: 'Semua Produk', type: 'IN', qty: amt, ref: 'BULK', note: `Isi stok massal +${amt}` }, ...prev]);
                  pushToast(`+${amt} stok ditambahkan ke semua produk`);
                  setShowBulkStock(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm"
              >
                +{amt} Semua
              </button>
            ))}
          </div>
        </ModalShell>
      )}
    </div>
  );
}

function ProductFormModal({ initial, onSave, onClose, card, inputCls }) {
  const [form, setForm] = useState(initial);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  return (
    <ModalShell title={initial.id ? 'Edit Produk' : 'Tambah Produk Baru'} onClose={onClose} card={card}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.name.trim()) return;
          const units = form.units?.length ? form.units : [{
            name: form.unit || 'Pcs', qty: 1,
            sellPrice: Number(form.sellPrice) || 0,
            wholesalePrice: Number(form.wholesalePrice || form.sellPrice) || 0,
            costPrice: Number(form.costPrice) || 0,
          }];
          onSave({
            ...form,
            stock: Number(form.stock) || 0,
            costPrice: Number(form.costPrice) || 0,
            sellPrice: Number(form.sellPrice) || 0,
            wholesalePrice: Number(form.wholesalePrice || form.sellPrice) || 0,
            units,
          });
        }}
        className="space-y-3 text-xs"
      >
        <div className="grid grid-cols-2 gap-2.5">
          <label className="space-y-1"><span className="font-semibold">Barcode / SKU</span><input value={form.sku} onChange={(e) => set('sku', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">Nama Produk *</span><input required value={form.name} onChange={(e) => set('name', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">Kategori</span><input value={form.category} onChange={(e) => set('category', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">Rak / Lokasi</span><input value={form.rack || ''} onChange={(e) => set('rack', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">Satuan Dasar</span><input value={form.unit || 'Pcs'} onChange={(e) => set('unit', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">Stok</span><input type="number" step="0.01" value={form.stock} onChange={(e) => set('stock', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">Harga Modal (HPP)</span><input type="number" value={form.costPrice} onChange={(e) => set('costPrice', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">Harga Eceran</span><input type="number" value={form.sellPrice} onChange={(e) => set('sellPrice', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">Harga Grosir</span><input type="number" value={form.wholesalePrice} onChange={(e) => set('wholesalePrice', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">Tgl Expired</span><input type="date" value={form.expiryDate || ''} onChange={(e) => set('expiryDate', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600">Batal</button>
          <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-bold">Simpan Produk</button>
        </div>
      </form>
    </ModalShell>
  );
}

// ============================================================================
// 13. MODULES 6–15 (Katalog, Expired, Pembelian, Supplier, Hutang, Pelanggan, Laporan, Users, Cloud Sync, Pengaturan)
// ============================================================================
function KatalogView({ products, settings, card, inputCls, pushToast }) {
  const [mode, setMode] = useState('eceran');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [q, setQ] = useState('');

  const items = products.filter((p) => {
    if (inStockOnly && Number(p.stock) <= 0) return false;
    if (q && !(p.name || '').toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-2 ${card}`}>
        <div className="flex flex-wrap gap-1.5">
          {[['eceran', 'Katalog Eceran'], ['grosir', 'Katalog Grosir'], ['modal', 'Harga Modal/Beli']].map(([k, lbl]) => (
            <button key={k} onClick={() => setMode(k)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${mode === k ? 'bg-emerald-600 text-white' : 'bg-slate-200/70 dark:bg-slate-700'}`}>
              {lbl}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter katalog..." className={`px-3 py-1.5 rounded-lg border text-xs ${inputCls}`} />
          <label className="text-xs flex items-center gap-1"><input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} /> Stok Tersedia</label>
          <button onClick={() => { window.print(); pushToast('Membuka dialog cetak katalog'); }} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center gap-1">
            <Printer className="w-3.5 h-3.5" /> Cetak
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((p) => {
          const price = mode === 'modal' ? p.costPrice : mode === 'grosir' ? (p.wholesalePrice || p.sellPrice) : p.sellPrice;
          return (
            <div key={p.id} className={`p-4 rounded-2xl border flex flex-col justify-between gap-2 ${card}`}>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-emerald-600 font-bold">{p.category} • {settings.storeName}</div>
                <div className="font-bold text-sm mt-0.5">{p.name}</div>
                <div className="text-[11px] text-slate-500 font-mono">{p.sku}</div>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-end justify-between">
                <div>
                  <div className="text-[10px] text-slate-500">Harga {mode} / {p.unit}</div>
                  <div className="text-lg font-black text-emerald-600">{formatRp(price)}</div>
                </div>
                <span className="text-xs font-semibold text-slate-500">Stok: {p.stock}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ExpiredView({ products, expiredStats, card, inputCls }) {
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const nowMs = Date.now();

  const rows = products.map((p) => {
    const days = p.expiryDate ? Math.ceil((new Date(p.expiryDate).getTime() - nowMs) / 86400000) : 9999;
    const status = days <= 0 ? 'expired' : days <= 30 ? 'warning' : 'safe';
    return { ...p, days, status };
  }).filter((p) => (filter === 'all' || p.status === filter) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <KpiCard title="Sudah Expired" value={String(expiredStats.expired)} color="rose" card={card} />
        <KpiCard title="Mendekati (<30 Hari)" value={String(expiredStats.warning)} color="amber" card={card} />
        <KpiCard title="Kondisi Aman" value={String(expiredStats.safe)} color="emerald" card={card} />
      </div>
      <div className={`p-3 rounded-2xl border flex flex-wrap justify-between gap-2 ${card}`}>
        <div className="flex gap-1.5">
          {[['all', 'Semua'], ['expired', 'Expired'], ['warning', '<30 Hari'], ['safe', 'Aman']].map(([k, l]) => (
            <button key={k} onClick={() => setFilter(k)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${filter === k ? 'bg-emerald-600 text-white' : 'bg-slate-200/70 dark:bg-slate-700'}`}>{l}</button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari produk..." className={`px-3 py-1.5 rounded-lg border text-xs ${inputCls}`} />
      </div>
      <div className={`rounded-2xl border overflow-hidden ${card}`}>
        <table className="w-full text-xs">
          <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
            <tr><th className="p-2.5 text-left">Produk</th><th className="p-2.5 text-left">Tgl Expired</th><th className="p-2.5 text-center">Sisa Hari</th><th className="p-2.5 text-center">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {rows.map((p) => (
              <tr key={p.id}>
                <td className="p-2.5 font-bold">{p.name}</td>
                <td className="p-2.5">{p.expiryDate || '-'}</td>
                <td className="p-2.5 text-center font-mono">{p.expiryDate ? `${p.days} hari` : '-'}</td>
                <td className="p-2.5 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'expired' ? 'bg-rose-500/15 text-rose-600' : p.status === 'warning' ? 'bg-amber-500/15 text-amber-600' : 'bg-emerald-500/15 text-emerald-600'}`}>
                    {p.status.toUpperCase()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PembelianView({ products, setProducts, suppliers, purchases, setPurchases, setStockLogs, pushToast, addAudit, card, inputCls }) {
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id || 1);
  const [productId, setProductId] = useState(products[0]?.id || '');
  const [qty, setQty] = useState(10);
  const [cost, setCost] = useState(0);
  const [expiry, setExpiry] = useState('');

  const handlePO = (e) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === Number(productId));
    const sup = suppliers.find((s) => s.id === Number(supplierId));
    if (!prod) { pushToast('Pilih produk terlebih dahulu', 'error'); return; }
    const po = {
      id: Date.now(), date: new Date().toISOString(), supplierName: sup?.name || 'Supplier',
      productName: prod.name, qty: Number(qty), costPrice: Number(cost) || prod.costPrice,
      total: Number(qty) * (Number(cost) || prod.costPrice), expiryDate: expiry || prod.expiryDate,
    };
    setPurchases((prev) => [po, ...prev]);
    setProducts((prev) => prev.map((p) => p.id === prod.id ? { ...p, stock: Number(p.stock || 0) + Number(qty), costPrice: Number(cost) || p.costPrice, expiryDate: expiry || p.expiryDate } : p));
    setStockLogs((prev) => [{ id: Date.now(), date: po.date, productId: prod.id, productName: prod.name, type: 'IN', qty: Number(qty), ref: `PO-${po.id.toString().slice(-4)}`, note: `Pembelian dari ${po.supplierName}` }, ...prev]);
    addAudit('PURCHASE_PO', `Restock ${prod.name} +${qty} dari ${po.supplierName}`);
    pushToast('Pembelian (PO) dicatat & stok bertambah!');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handlePO} className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs ${card}`}>
        <select value={supplierId} onChange={(e) => setSupplierId(Number(e.target.value))} className={`rounded-lg border px-2.5 py-2 ${inputCls}`}>
          {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={productId} onChange={(e) => { setProductId(e.target.value); const p = products.find((x) => x.id === Number(e.target.value)); if (p) setCost(p.costPrice); }} className={`rounded-lg border px-2.5 py-2 lg:col-span-2 ${inputCls}`}>
          <option value="">-- Pilih Produk --</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name} (Stok: {p.stock})</option>)}
        </select>
        <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Qty" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="Harga Beli" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        <button type="submit" className="rounded-lg bg-emerald-600 text-white font-bold px-3 py-2">+ Catat PO</button>
      </form>

      <div className={`rounded-2xl border overflow-hidden ${card}`}>
        <table className="w-full text-xs">
          <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
            <tr><th className="p-2.5 text-left">Tanggal</th><th className="p-2.5 text-left">Supplier</th><th className="p-2.5 text-left">Produk</th><th className="p-2.5 text-center">Qty</th><th className="p-2.5 text-right">Total</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {purchases.length === 0 ? <tr><td colSpan={5} className="p-6 text-center text-slate-500">Belum ada riwayat pembelian.</td></tr> : purchases.map((po) => (
              <tr key={po.id}><td className="p-2.5">{formatDateTimeID(po.date)}</td><td className="p-2.5">{po.supplierName}</td><td className="p-2.5 font-bold">{po.productName}</td><td className="p-2.5 text-center">{po.qty}</td><td className="p-2.5 text-right font-bold">{formatRp(po.total)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SupplierView({ suppliers, setSuppliers, pushToast, setConfirmDialog, card, inputCls }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const addSup = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSuppliers((prev) => [...prev, { id: Date.now(), name, phone, address }]);
    setName(''); setPhone(''); setAddress('');
    pushToast('Supplier ditambahkan');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={addSup} className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs ${card}`}>
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Supplier" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="No HP / WA" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Alamat" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        <button type="submit" className="rounded-lg bg-emerald-600 text-white font-bold px-3 py-2">+ Tambah Supplier</button>
      </form>
      <div className={`rounded-2xl border overflow-hidden ${card}`}>
        <table className="w-full text-xs">
          <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
            <tr><th className="p-2.5 text-left">Nama</th><th className="p-2.5 text-left">Telepon / WA</th><th className="p-2.5 text-left">Alamat</th><th className="p-2.5 text-right">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {suppliers.map((s) => (
              <tr key={s.id}>
                <td className="p-2.5 font-bold">{s.name}</td><td className="p-2.5">{s.phone}</td><td className="p-2.5">{s.address}</td>
                <td className="p-2.5 text-right">
                  <button onClick={() => setConfirmDialog({ title: `Hapus ${s.name}?`, message: 'Data supplier akan dihapus.', onConfirm: () => setSuppliers((p) => p.filter((x) => x.id !== s.id)) })} className="text-rose-600 p-1"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function HutangView({ debts, setDebts, pushToast, addAudit, card, inputCls }) {
  const [tab, setTab] = useState('all');
  const [payDebt, setPayDebt] = useState(null);
  const [payAmt, setPayAmt] = useState(0);
  const [newForm, setNewForm] = useState({ type: 'piutang', partyName: '', totalAmount: '', dueDate: todayISO(), note: '' });

  const sisaPiutang = debts.filter((d) => d.type === 'piutang').reduce((s, d) => s + Math.max(0, d.totalAmount - d.paidAmount), 0);
  const sisaHutang = debts.filter((d) => d.type === 'hutang').reduce((s, d) => s + Math.max(0, d.totalAmount - d.paidAmount), 0);
  const filtered = debts.filter((d) => tab === 'all' || d.type === tab);

  const addDebt = (e) => {
    e.preventDefault();
    if (!newForm.partyName || !Number(newForm.totalAmount)) return;
    setDebts((prev) => [{
      id: Date.now(), type: newForm.type, partyName: newForm.partyName, refInvoice: `MANUAL-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString(), dueDate: newForm.dueDate, totalAmount: Number(newForm.totalAmount), paidAmount: 0,
      status: 'belum_lunas', payments: [], note: newForm.note,
    }, ...prev]);
    setNewForm({ type: 'piutang', partyName: '', totalAmount: '', dueDate: todayISO(), note: '' });
    pushToast('Catatan hutang/piutang ditambahkan');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <KpiCard title="Sisa Piutang Pelanggan" value={formatRp(sisaPiutang)} color="emerald" card={card} />
        <KpiCard title="Sisa Hutang Toko" value={formatRp(sisaHutang)} color="rose" card={card} />
      </div>

      <form onSubmit={addDebt} className={`p-3 rounded-2xl border grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs ${card}`}>
        <select value={newForm.type} onChange={(e) => setNewForm((f) => ({ ...f, type: e.target.value }))} className={`rounded-lg border px-2 py-2 ${inputCls}`}>
          <option value="piutang">Piutang Pelanggan</option>
          <option value="hutang">Hutang Toko</option>
        </select>
        <input required value={newForm.partyName} onChange={(e) => setNewForm((f) => ({ ...f, partyName: e.target.value }))} placeholder="Nama Pelanggan / Supplier" className={`rounded-lg border px-2 py-2 ${inputCls}`} />
        <input required type="number" value={newForm.totalAmount} onChange={(e) => setNewForm((f) => ({ ...f, totalAmount: e.target.value }))} placeholder="Nominal (Rp)" className={`rounded-lg border px-2 py-2 ${inputCls}`} />
        <input type="date" value={newForm.dueDate} onChange={(e) => setNewForm((f) => ({ ...f, dueDate: e.target.value }))} className={`rounded-lg border px-2 py-2 ${inputCls}`} />
        <button type="submit" className="rounded-lg bg-emerald-600 text-white font-bold px-3 py-2">+ Catat</button>
      </form>

      <div className="flex gap-1.5">
        {[['all', 'Semua'], ['piutang', 'Piutang Pelanggan'], ['hutang', 'Hutang Toko']].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${tab === k ? 'bg-emerald-600 text-white' : 'bg-slate-200/70 dark:bg-slate-700'}`}>{l}</button>
        ))}
      </div>

      <div className={`rounded-2xl border overflow-hidden ${card}`}>
        <table className="w-full text-xs">
          <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
            <tr><th className="p-2.5 text-left">Pihak</th><th className="p-2.5 text-left">Tipe</th><th className="p-2.5 text-left">Jatuh Tempo</th><th className="p-2.5 text-right">Total</th><th className="p-2.5 text-right">Sisa</th><th className="p-2.5 text-right">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {filtered.length === 0 ? <tr><td colSpan={6} className="p-6 text-center text-slate-500">Belum ada data hutang/piutang.</td></tr> : filtered.map((d) => {
              const sisa = Math.max(0, d.totalAmount - d.paidAmount);
              return (
                <tr key={d.id}>
                  <td className="p-2.5 font-bold">{d.partyName}<div className="text-[10px] font-mono text-slate-500">{d.refInvoice}</div></td>
                  <td className="p-2.5 uppercase">{d.type}</td>
                  <td className="p-2.5">{d.dueDate}</td>
                  <td className="p-2.5 text-right">{formatRp(d.totalAmount)}</td>
                  <td className={`p-2.5 text-right font-bold ${sisa > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{sisa > 0 ? formatRp(sisa) : 'LUNAS'}</td>
                  <td className="p-2.5 text-right">
                    {sisa > 0 && (
                      <button onClick={() => { setPayDebt(d); setPayAmt(sisa); }} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold text-[11px]">
                        Bayar Cicilan
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {payDebt && (
        <ModalShell title={`Bayar Cicilan: ${payDebt.partyName}`} onClose={() => setPayDebt(null)} card={card}>
          <div className="space-y-3 text-xs">
            <div>Sisa tagihan: <b>{formatRp(payDebt.totalAmount - payDebt.paidAmount)}</b></div>
            <input type="number" value={payAmt} onChange={(e) => setPayAmt(Number(e.target.value) || 0)} className={`w-full rounded-lg border px-3 py-2 text-sm font-bold ${inputCls}`} />
            <button
              onClick={() => {
                const amt = Math.max(1, payAmt);
                setDebts((prev) => prev.map((x) => {
                  if (x.id !== payDebt.id) return x;
                  const nextPaid = Math.min(x.totalAmount, x.paidAmount + amt);
                  return {
                    ...x, paidAmount: nextPaid, status: nextPaid >= x.totalAmount ? 'lunas' : 'belum_lunas',
                    payments: [...(x.payments || []), { date: new Date().toISOString(), amount: amt }],
                  };
                }));
                addAudit('BAYAR_CICILAN', `${payDebt.partyName} bayar ${formatRp(amt)}`);
                pushToast('Pembayaran cicilan dicatat!');
                setPayDebt(null);
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm"
            >
              Konfirmasi Pembayaran
            </button>
          </div>
        </ModalShell>
      )}
    </div>
  );
}

function PelangganView({ customers, setCustomers, transactions, pushToast, setConfirmDialog, card, inputCls }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [deposit, setDeposit] = useState(0);

  const enriched = useMemo(() => customers.map((c) => {
    const txs = transactions.filter((t) => t.status !== 'void' && t.customerName === c.name);
    return { ...c, txCount: txs.length, totalSpend: txs.reduce((s, t) => s + t.total, 0) };
  }).sort((a, b) => b.totalSpend - a.totalSpend), [customers, transactions]);

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          setCustomers((prev) => [...prev, { id: Date.now(), name, phone, address: '-', deposit: Number(deposit) || 0 }]);
          setName(''); setPhone(''); setDeposit(0);
          pushToast('Pelanggan ditambahkan');
        }}
        className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs ${card}`}
      >
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Pelanggan" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="No WA / HP" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        <input type="number" value={deposit} onChange={(e) => setDeposit(e.target.value)} placeholder="Saldo Deposit (Rp)" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        <button type="submit" className="rounded-lg bg-emerald-600 text-white font-bold px-3 py-2">+ Tambah Pelanggan</button>
      </form>
      <div className={`rounded-2xl border overflow-hidden ${card}`}>
        <table className="w-full text-xs">
          <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
            <tr><th className="p-2.5 text-left">Peringkat & Nama</th><th className="p-2.5 text-left">Kontak</th><th className="p-2.5 text-right">Deposit</th><th className="p-2.5 text-right">Total Belanja</th><th className="p-2.5 text-right">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {enriched.map((c, idx) => (
              <tr key={c.id}>
                <td className="p-2.5 font-bold">#{idx + 1} {c.name}</td>
                <td className="p-2.5">{c.phone}</td>
                <td className="p-2.5 text-right">{formatRp(c.deposit)}</td>
                <td className="p-2.5 text-right font-bold text-emerald-600">{formatRp(c.totalSpend)} ({c.txCount}x)</td>
                <td className="p-2.5 text-right">
                  {c.id > 2 && (
                    <button onClick={() => setConfirmDialog({ title: `Hapus ${c.name}?`, message: 'Pelanggan akan dihapus.', onConfirm: () => setCustomers((p) => p.filter((x) => x.id !== c.id)) })} className="text-rose-600 p-1"><Trash2 className="w-4 h-4" /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LaporanView({ transactions, card }) {
  const [range, setRange] = useState('month');
  const valid = transactions.filter((t) => t.status !== 'void');
  const filtered = useMemo(() => {
    const nowMs = Date.now();
    return valid.filter((t) => {
      const diff = (nowMs - new Date(t.date).getTime()) / 86400000;
      if (range === 'today') return (t.date || '').slice(0, 10) === todayISO();
      if (range === '7d') return diff <= 7;
      if (range === 'month') return diff <= 30;
      if (range === 'year') return diff <= 365;
      return true;
    });
  }, [valid, range]);

  const omset = filtered.reduce((s, t) => s + t.total, 0);
  const hpp = filtered.reduce((s, t) => s + (t.totalCost || 0), 0);
  const laba = omset - hpp;

  return (
    <div className="space-y-4">
      <div className={`p-3 rounded-2xl border flex flex-wrap justify-between items-center gap-2 ${card}`}>
        <div className="flex flex-wrap gap-1.5">
          {[['today', 'Hari Ini'], ['7d', '7 Hari'], ['month', 'Bulan Ini'], ['year', 'Tahun Ini'], ['all', 'Semua']].map(([k, l]) => (
            <button key={k} onClick={() => setRange(k)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${range === k ? 'bg-emerald-600 text-white' : 'bg-slate-200/70 dark:bg-slate-700'}`}>{l}</button>
          ))}
        </div>
        <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center gap-1">
          <Printer className="w-3.5 h-3.5" /> Cetak Laporan
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <KpiCard title="Total Omset" value={formatRp(omset)} sub={`${filtered.length} transaksi`} color="blue" card={card} />
        <KpiCard title="Total HPP (Modal)" value={formatRp(hpp)} color="amber" card={card} />
        <KpiCard title="Laba Kotor" value={formatRp(laba)} sub={omset > 0 ? `Margin ${((laba / omset) * 100).toFixed(1)}%` : '0%'} color="emerald" card={card} />
      </div>
      <div className={`rounded-2xl border overflow-hidden ${card}`}>
        <table className="w-full text-xs">
          <thead className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
            <tr><th className="p-2.5 text-left">Invoice</th><th className="p-2.5 text-left">Tanggal</th><th className="p-2.5 text-right">Omset</th><th className="p-2.5 text-right">HPP</th><th className="p-2.5 text-right">Laba</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {filtered.map((t) => (
              <tr key={t.id}><td className="p-2.5 font-mono font-bold">{t.invoice}</td><td className="p-2.5">{formatDateTimeID(t.date)}</td><td className="p-2.5 text-right">{formatRp(t.total)}</td><td className="p-2.5 text-right">{formatRp(t.totalCost)}</td><td className="p-2.5 text-right font-bold text-emerald-600">{formatRp(t.total - (t.totalCost || 0))}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersView({ users, setUsers, auditLogs, currentUser, onSwitchUser, pushToast, addAudit, card, inputCls }) {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('kasir');

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    const passwordHash = await hashCredential(password);
    const pinHash = await hashCredential('123456');
    setUsers((prev) => [...prev, { id: Date.now(), username: username.trim().toLowerCase(), name: name || username, role, passwordHash, pinHash, active: true }]);
    addAudit('ADD_USER', `Tambah user ${username} (${role})`);
    setUsername(''); setName(''); setPassword('');
    pushToast('User baru ditambahkan (SHA-256 hashed)');
  };

  return (
    <div className="space-y-4">
      <div className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-2 ${card}`}>
        <div className="text-xs">Aktif saat ini: <b className="text-emerald-600">{currentUser?.name}</b> ({currentUser?.role})</div>
        <button onClick={onSwitchUser} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">Ganti Akun / Switch User</button>
      </div>
      <form onSubmit={handleAddUser} className={`p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs ${card}`}>
        <input required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Lengkap" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        <select value={role} onChange={(e) => setRole(e.target.value)} className={`rounded-lg border px-2.5 py-2 ${inputCls}`}>
          <option value="kasir">Kasir</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit" className="rounded-lg bg-emerald-600 text-white font-bold px-3 py-2">+ Tambah User</button>
      </form>
      <div className={`p-4 rounded-2xl border ${card}`}>
        <h3 className="font-bold text-sm mb-2">Log Audit Anti-Fraud ({auditLogs.length})</h3>
        <div className="max-h-64 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-700 text-xs">
          {auditLogs.slice(0, 50).map((a) => (
            <div key={a.id} className="py-1.5 flex justify-between gap-2">
              <span><b className="text-emerald-600">{a.action}</b> • {a.detail}</span>
              <span className="text-slate-500 shrink-0">{a.user} • {formatDateTimeID(a.time)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CloudSyncView({ cloudCfg, setCloudCfg, syncOutbox, setSyncOutbox, syncLogs, setSyncLogs, allData, onRestoreSnapshot, pushToast, card, inputCls }) {
  const [busy, setBusy] = useState(false);

  const runSync = async (mode) => {
    if (!isValidHttpsCloudUrl(cloudCfg.endpoint)) {
      pushToast('Endpoint harus HTTPS publik yang valid (contoh: https://...firebaseio.com/...)', 'error');
      return;
    }
    setBusy(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (cloudCfg.apiKey) headers['Authorization'] = `Bearer ${cloudCfg.apiKey}`;
      if (mode === 'push') {
        const res = await fetch(cloudCfg.endpoint, { method: 'PUT', headers, body: JSON.stringify({ storeId: cloudCfg.storeId, updatedAt: new Date().toISOString(), data: allData }) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setSyncOutbox([]);
        setCloudCfg((c) => ({ ...c, lastSyncAt: new Date().toISOString(), lastStatus: 'Tersinkron (Push OK)' }));
        setSyncLogs((prev) => [{ id: Date.now(), time: new Date().toISOString(), msg: 'Push snapshot ke Cloud sukses' }, ...prev]);
        pushToast('Sinkronisasi Push ke Cloud berhasil!');
      } else {
        const res = await fetch(cloudCfg.endpoint, { headers });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (json?.data) onRestoreSnapshot(json.data);
        setCloudCfg((c) => ({ ...c, lastSyncAt: new Date().toISOString(), lastStatus: 'Tersinkron (Pull OK)' }));
        setSyncLogs((prev) => [{ id: Date.now(), time: new Date().toISOString(), msg: 'Pull snapshot dari Cloud sukses' }, ...prev]);
      }
    } catch (err) {
      setSyncLogs((prev) => [{ id: Date.now(), time: new Date().toISOString(), msg: `Gagal: ${err.message}` }, ...prev]);
      pushToast(`Cloud Sync gagal: ${err.message}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  const exportSnapshot = () => {
    const blob = new Blob([JSON.stringify({ app: 'HidayatPOS_React', exportedAt: new Date().toISOString(), data: allData }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hidayat_pos_snapshot_${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Snapshot JSON berhasil diunduh');
  };

  return (
    <div className="space-y-4">
      <div className={`p-4 rounded-2xl border space-y-3 text-xs ${card}`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm">Offline-First & Cloud Auto-Sync</h3>
            <p className="text-slate-500">Status: <b>{cloudCfg.lastStatus}</b> • Antrean Outbox: <b>{syncOutbox.length}</b></p>
          </div>
          <label className="flex items-center gap-1.5 font-bold cursor-pointer">
            <input type="checkbox" checked={cloudCfg.enabled} onChange={(e) => setCloudCfg((c) => ({ ...c, enabled: e.target.checked }))} />
            Aktifkan Auto-Sync
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="space-y-1">
            <span className="font-semibold">Provider Cloud</span>
            <select value={cloudCfg.provider} onChange={(e) => setCloudCfg((c) => ({ ...c, provider: e.target.value }))} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`}>
              <option value="firebase_rtdb">Firebase Realtime DB</option>
              <option value="supabase">Supabase REST</option>
              <option value="cloudflare_worker">Cloudflare Worker</option>
              <option value="custom_rest">Custom HTTPS REST</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-semibold">Store ID</span>
            <input value={cloudCfg.storeId} onChange={(e) => setCloudCfg((c) => ({ ...c, storeId: e.target.value }))} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-semibold">Endpoint HTTPS Cloud</span>
            <input value={cloudCfg.endpoint} onChange={(e) => setCloudCfg((c) => ({ ...c, endpoint: e.target.value }))} placeholder="https://project-id.firebaseio.com/hidayat_pos/snapshot.json" className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} />
          </label>
          <label className="space-y-1">
            <span className="font-semibold">API Key / Token (Opsional)</span>
            <input type="password" value={cloudCfg.apiKey} onChange={(e) => setCloudCfg((c) => ({ ...c, apiKey: e.target.value }))} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} />
          </label>
          <label className="space-y-1">
            <span className="font-semibold">Kebijakan Konflik</span>
            <select value={cloudCfg.conflictPolicy} onChange={(e) => setCloudCfg((c) => ({ ...c, conflictPolicy: e.target.value }))} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`}>
              <option value="smart_merge">Smart Merge (Gabung Cerdas)</option>
              <option value="cloud_mirror">Cloud Mirror</option>
              <option value="last_write_wins">Last Write Wins</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button disabled={busy} onClick={() => runSync('push')} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1.5">
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} /> Push ke Cloud
          </button>
          <button disabled={busy} onClick={() => runSync('pull')} className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold">
            Pull dari Cloud
          </button>
          <button onClick={exportSnapshot} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 font-bold flex items-center gap-1">
            <Download className="w-3.5 h-3.5" /> Ekspor JSON Snapshot
          </button>
        </div>
      </div>

      {syncLogs.length > 0 && (
        <div className={`p-4 rounded-2xl border text-xs ${card}`}>
          <h4 className="font-bold mb-2">Log Aktivitas Sync</h4>
          {syncLogs.slice(0, 15).map((l) => (
            <div key={l.id} className="py-1 border-b border-slate-200 dark:border-slate-700 flex justify-between">
              <span>{l.msg}</span><span className="text-slate-500">{formatDateTimeID(l.time)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PengaturanView({ settings, setSettings, darkMode, setDarkMode, allData, onRestoreAll, pushToast, card, inputCls }) {
  const set = (k, v) => setSettings((s) => ({ ...s, [k]: v }));

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HidayatPOS_Backup_${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('File backup JSON berhasil diunduh');
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onRestoreAll(parsed.data || parsed);
      } catch {
        pushToast('File JSON tidak valid', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
      <div className={`p-4 rounded-2xl border space-y-3 ${card}`}>
        <h3 className="font-bold text-sm">Profil Toko & Struk</h3>
        <label className="block space-y-1"><span className="font-semibold">Nama Toko</span><input value={settings.storeName} onChange={(e) => set('storeName', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
        <label className="block space-y-1"><span className="font-semibold">Telepon / WA</span><input value={settings.storePhone} onChange={(e) => set('storePhone', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
        <label className="block space-y-1"><span className="font-semibold">Alamat Toko</span><textarea rows={2} value={settings.storeAddress} onChange={(e) => set('storeAddress', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
        <label className="block space-y-1"><span className="font-semibold">Footer Struk</span><input value={settings.storeFooter} onChange={(e) => set('storeFooter', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="font-semibold">Ukuran Kertas Struk</span>
            <select value={settings.receiptPaper} onChange={(e) => set('receiptPaper', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`}>
              <option value="auto_58mm">Auto 58mm Thermal</option>
              <option value="auto_80mm">Auto 80mm Thermal</option>
              <option value="58mm">58mm Fixed</option>
              <option value="80mm">80mm Fixed</option>
              <option value="a4">A4 Invoice</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-semibold">Batas Stok Menipis</span>
            <input type="number" value={settings.lowStockThreshold} onChange={(e) => set('lowStockThreshold', Number(e.target.value) || 5)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} />
          </label>
        </div>
      </div>

      <div className={`p-4 rounded-2xl border space-y-3 ${card}`}>
        <h3 className="font-bold text-sm">Pajak, Rekening Transfer & Backup</h3>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1"><span className="font-semibold">Bank 1</span><input value={settings.bank1Name} onChange={(e) => set('bank1Name', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">No Rekening 1</span><input value={settings.bank1Account} onChange={(e) => set('bank1Account', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">Bank 2</span><input value={settings.bank2Name} onChange={(e) => set('bank2Name', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          <label className="space-y-1"><span className="font-semibold">No Rekening 2</span><input value={settings.bank2Account} onChange={(e) => set('bank2Account', e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
        </div>
        <label className="block space-y-1">
          <span className="font-semibold">Payload QRIS Statis (EMVCo)</span>
          <input value={settings.qrisStatic || ''} onChange={(e) => set('qrisStatic', e.target.value)} placeholder="000201010211..." className={`w-full rounded-lg border px-2.5 py-2 font-mono ${inputCls}`} />
        </label>
        <div className="flex flex-wrap gap-2 pt-2">
          <button onClick={() => setDarkMode((d) => !d)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 font-bold">
            Tema: {darkMode ? 'Gelap' : 'Terang'}
          </button>
          <button onClick={handleDownloadBackup} className="px-3 py-2 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1">
            <Download className="w-3.5 h-3.5" /> Backup JSON
          </button>
          <label className="px-3 py-2 rounded-xl bg-blue-600 text-white font-bold flex items-center gap-1 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Restore JSON
            <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 14. POS MODALS (F1 Search, F7 Price, Quick Add, Restock, Checkout, Receipt, Login)
// ============================================================================
function F1SearchModal({ products, query, setQuery, priceMode, onPick, onClose, card, inputCls }) {
  const list = products.filter((p) => !query || p.name.toLowerCase().includes(query.toLowerCase()) || (p.sku || '').toLowerCase().includes(query.toLowerCase()));
  return (
    <ModalShell title="Daftar Barang Multisatuan (F1)" onClose={onClose} card={card} wide>
      <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ketik nama barang / barcode..." className={`w-full mb-3 px-3 py-2.5 rounded-xl border text-sm ${inputCls}`} />
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {list.length === 0 ? <p className="text-center text-sm text-slate-500 py-6">Tidak ada barang ditemukan.</p> : list.map((p) => {
          const units = p.units?.length ? p.units : [{ name: p.unit || 'Pcs', qty: 1, sellPrice: p.sellPrice, wholesalePrice: p.wholesalePrice || p.sellPrice }];
          return (
            <div key={p.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm">{p.name}</div>
                <div className="text-[11px] text-slate-500">{p.sku} • Stok: {p.stock} {p.unit} • Rak {p.rack || '-'}</div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {units.map((u) => {
                  const pr = priceMode === 'grosir' ? (u.wholesalePrice || u.sellPrice) : u.sellPrice;
                  return (
                    <button key={u.name} onClick={() => onPick(p, u.name)} className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
                      {u.name}: {formatRp(pr)}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
}

function F7PriceModal({ prod, onSave, onClose, card, inputCls }) {
  const [units, setUnits] = useState(() =>
    prod.units?.length ? prod.units.map((u) => ({ ...u })) : [{ name: prod.unit || 'Pcs', qty: 1, costPrice: prod.costPrice, sellPrice: prod.sellPrice, wholesalePrice: prod.wholesalePrice || prod.sellPrice }]
  );
  const update = (idx, k, v) => setUnits((prev) => prev.map((u, i) => i === idx ? { ...u, [k]: v } : u));
  return (
    <ModalShell title={`Edit Harga Multisatuan (F7): ${prod.name}`} onClose={onClose} card={card} wide>
      <div className="space-y-2 text-xs">
        {units.map((u, idx) => (
          <div key={idx} className="grid grid-cols-5 gap-2 items-end p-2 rounded-xl border border-slate-200 dark:border-slate-700">
            <label><span className="font-semibold">Satuan</span><input value={u.name} onChange={(e) => update(idx, 'name', e.target.value)} className={`w-full rounded border px-2 py-1.5 mt-0.5 ${inputCls}`} /></label>
            <label><span className="font-semibold">Isi</span><input type="number" value={u.qty} onChange={(e) => update(idx, 'qty', Number(e.target.value) || 1)} className={`w-full rounded border px-2 py-1.5 mt-0.5 ${inputCls}`} /></label>
            <label><span className="font-semibold">HPP</span><input type="number" value={u.costPrice} onChange={(e) => update(idx, 'costPrice', Number(e.target.value) || 0)} className={`w-full rounded border px-2 py-1.5 mt-0.5 ${inputCls}`} /></label>
            <label><span className="font-semibold">Eceran</span><input type="number" value={u.sellPrice} onChange={(e) => update(idx, 'sellPrice', Number(e.target.value) || 0)} className={`w-full rounded border px-2 py-1.5 mt-0.5 ${inputCls}`} /></label>
            <label><span className="font-semibold">Grosir</span><input type="number" value={u.wholesalePrice} onChange={(e) => update(idx, 'wholesalePrice', Number(e.target.value) || 0)} className={`w-full rounded border px-2 py-1.5 mt-0.5 ${inputCls}`} /></label>
          </div>
        ))}
        <div className="flex justify-between pt-2">
          <button onClick={() => setUnits((u) => [...u, { name: 'Dus', qty: 12, costPrice: prod.costPrice * 12, sellPrice: prod.sellPrice * 12, wholesalePrice: (prod.wholesalePrice || prod.sellPrice) * 12 }])} className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 font-bold">
            + Tambah Satuan
          </button>
          <button onClick={() => onSave(units)} className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-bold">Simpan Harga</button>
        </div>
      </div>
    </ModalShell>
  );
}

function QuickProductModal({ onSave, onClose, card, inputCls }) {
  const [name, setName] = useState('');
  const [sku, setSku] = useState(`BRG${Date.now().toString().slice(-6)}`);
  const [costPrice, setCostPrice] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [stock, setStock] = useState('10');
  return (
    <ModalShell title="Tambah Barang Baru Cepat" onClose={onClose} card={card}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          const sp = Number(sellPrice) || 0;
          const cp = Number(costPrice) || 0;
          onSave({
            sku, name, category: 'Sembako', rack: 'A1', stock: Number(stock) || 10,
            costPrice: cp, sellPrice: sp, wholesalePrice: sp, unit: 'Pcs',
            units: [{ name: 'Pcs', qty: 1, costPrice: cp, sellPrice: sp, wholesalePrice: sp }],
          });
        }}
        className="space-y-2.5 text-xs"
      >
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Barang *" className={`w-full rounded-lg border px-3 py-2 ${inputCls}`} />
        <input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="Barcode / SKU" className={`w-full rounded-lg border px-3 py-2 ${inputCls}`} />
        <div className="grid grid-cols-3 gap-2">
          <input type="number" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} placeholder="HPP" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
          <input required type="number" value={sellPrice} onChange={(e) => setSellPrice(e.target.value)} placeholder="Harga Jual *" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
          <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Stok" className={`rounded-lg border px-2.5 py-2 ${inputCls}`} />
        </div>
        <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm">Simpan & Masukkan Keranjang</button>
      </form>
    </ModalShell>
  );
}

function QuickRestockModal({ products, onSave, onClose, card, inputCls }) {
  const [pid, setPid] = useState(products[0]?.id || '');
  const [qty, setQty] = useState(10);
  const [cost, setCost] = useState(0);
  return (
    <ModalShell title="Tambah Stok Cepat" onClose={onClose} card={card}>
      <form onSubmit={(e) => { e.preventDefault(); if (pid) onSave(pid, qty, cost); }} className="space-y-3 text-xs">
        <select value={pid} onChange={(e) => setPid(e.target.value)} className={`w-full rounded-lg border px-3 py-2 ${inputCls}`}>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name} (Stok: {p.stock})</option>)}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <input type="number" min="1" value={qty} onChange={(e) => setQty(Number(e.target.value) || 1)} placeholder="Jumlah Tambah" className={`rounded-lg border px-3 py-2 ${inputCls}`} />
          <input type="number" value={cost} onChange={(e) => setCost(Number(e.target.value) || 0)} placeholder="HPP Baru (Opsional)" className={`rounded-lg border px-3 py-2 ${inputCls}`} />
        </div>
        <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-600 text-white font-bold text-sm">Tambah Stok Sekarang</button>
      </form>
    </ModalShell>
  );
}

function QuickCustomerModal({ onSave, onClose, card, inputCls }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  return (
    <ModalShell title="Tambah Pelanggan Cepat" onClose={onClose} card={card}>
      <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) onSave({ name, phone, address: '-' }); }} className="space-y-3 text-xs">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Pelanggan *" className={`w-full rounded-lg border px-3 py-2 ${inputCls}`} />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="No WhatsApp" className={`w-full rounded-lg border px-3 py-2 ${inputCls}`} />
        <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm">Simpan Pelanggan</button>
      </form>
    </ModalShell>
  );
}

function CheckoutModal({ total, settings, onConfirm, onClose, card, inputCls }) {
  const [method, setMethod] = useState('Tunai');
  const [paidAmount, setPaidAmount] = useState(total);
  const [bankName, setBankName] = useState(settings.bank1Name);
  const [splitCash, setSplitCash] = useState(Math.round(total / 2));
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [note, setNote] = useState('');

  const qrisPayload = useMemo(() => buildDynamicQrisPayload(settings.qrisStatic, total, `INV${Date.now()}`), [settings.qrisStatic, total]);
  const change = Math.max(0, (Number(paidAmount) || 0) - total);

  return (
    <ModalShell title="Pembayaran Kasir (F10)" onClose={onClose} card={card}>
      <div className="space-y-3">
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex justify-between items-center">
          <span className="text-xs font-bold">Total Tagihan</span>
          <span className="text-2xl font-black text-emerald-600">{formatRp(total)}</span>
        </div>

        <div className="grid grid-cols-5 gap-1.5 text-xs font-bold">
          {['Tunai', 'QRIS', 'Transfer', 'Piutang', 'Split'].map((m) => (
            <button key={m} onClick={() => { setMethod(m); setPaidAmount(m === 'Piutang' ? 0 : total); }} className={`py-2 rounded-lg border ${method === m ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-300 dark:border-slate-600'}`}>
              {m}
            </button>
          ))}
        </div>

        {method === 'Tunai' && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold">Uang Diterima (Rp)</label>
            <input type="number" value={paidAmount} onChange={(e) => setPaidAmount(Number(e.target.value) || 0)} className={`w-full rounded-xl border px-3 py-2.5 text-lg font-black ${inputCls}`} />
            <div className="grid grid-cols-4 gap-1.5 text-xs font-bold">
              {[total, 10000, 50000, 100000].map((v, i) => (
                <button key={i} type="button" onClick={() => setPaidAmount(v)} className="py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700">
                  {i === 0 ? 'Uang Pas' : formatRp(v)}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-sm font-bold pt-1">
              <span>Kembalian:</span>
              <span className="text-emerald-600">{formatRp(change)}</span>
            </div>
          </div>
        )}

        {method === 'QRIS' && (
          <div className="flex flex-col items-center gap-2 py-2">
            <SimpleQRCodeSVG payload={qrisPayload} size={160} />
            <div className="text-xs text-slate-500 text-center">Scan QRIS Dinamis ({formatRp(total)})</div>
          </div>
        )}

        {method === 'Transfer' && (
          <div className="space-y-2 text-xs">
            <select value={bankName} onChange={(e) => setBankName(e.target.value)} className={`w-full rounded-lg border px-3 py-2 ${inputCls}`}>
              <option value={settings.bank1Name}>{settings.bank1Name} — {settings.bank1Account}</option>
              <option value={settings.bank2Name}>{settings.bank2Name} — {settings.bank2Account}</option>
            </select>
          </div>
        )}

        {method === 'Piutang' && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="space-y-1"><span className="font-semibold">DP / Bayar Awal (Rp)</span><input type="number" value={paidAmount} onChange={(e) => setPaidAmount(Number(e.target.value) || 0)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
            <label className="space-y-1"><span className="font-semibold">Jatuh Tempo</span><input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
          </div>
        )}

        {method === 'Split' && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="space-y-1"><span className="font-semibold">Tunai (Rp)</span><input type="number" value={splitCash} onChange={(e) => setSplitCash(Number(e.target.value) || 0)} className={`w-full rounded-lg border px-2.5 py-2 ${inputCls}`} /></label>
            <label className="space-y-1"><span className="font-semibold">Non-Tunai (Rp)</span><input readOnly value={Math.max(0, total - splitCash)} className={`w-full rounded-lg border px-2.5 py-2 opacity-80 ${inputCls}`} /></label>
          </div>
        )}

        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan nota (opsional)..." className={`w-full rounded-lg border px-3 py-2 text-xs ${inputCls}`} />

        <button
          disabled={method === 'Tunai' && paidAmount < total}
          onClick={() => onConfirm({ method, paidAmount, bankName, splitCash, splitNonCash: Math.max(0, total - splitCash), dueDate, note })}
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-extrabold text-sm"
        >
          Selesaikan & Cetak Struk
        </button>
      </div>
    </ModalShell>
  );
}

function ReceiptModal({ tx, settings, onClose, pushToast, card }) {
  const shareWA = () => {
    const lines = [
      `*${settings.storeName}*`,
      `${tx.invoice} | ${formatDateTimeID(tx.date)}`,
      ...tx.items.map((i) => `- ${i.name} (${i.qty} ${i.unit}) = ${formatRp(i.subtotal)}`),
      `*TOTAL: ${formatRp(tx.total)}* (${tx.paymentMethod})`,
      settings.storeFooter,
    ].join('\n');
    try {
      navigator.clipboard?.writeText(lines);
      pushToast('Teks E-Nota disalin untuk WhatsApp!');
    } catch {
      pushToast('E-Nota siap dibagikan', 'info');
    }
  };

  return (
    <ModalShell title={`Struk & E-Nota • ${tx.invoice}`} onClose={onClose} card={card}>
      <div className="bg-white text-slate-900 p-4 rounded-xl border border-dashed border-slate-400 font-mono text-xs space-y-2 max-w-xs mx-auto">
        <div className="text-center border-b border-dashed border-slate-400 pb-2">
          <div className="font-black text-sm">{settings.storeName}</div>
          <div className="text-[10px]">{settings.storeAddress}</div>
          <div className="text-[10px]">Telp/WA: {settings.storePhone}</div>
        </div>
        <div className="text-[10px] space-y-0.5">
          <div>No: {tx.invoice}</div>
          <div>Tgl: {formatDateTimeID(tx.date)}</div>
          <div>Kasir: {tx.cashier} | Plg: {tx.customerName}</div>
        </div>
        <div className="border-y border-dashed border-slate-400 py-2 space-y-1">
          {tx.items.map((it, idx) => (
            <div key={idx}>
              <div className="font-bold">{it.name}</div>
              <div className="flex justify-between">
                <span>{it.qty} {it.unit} x {formatRp(it.price)}</span>
                <span>{formatRp(it.subtotal)}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-0.5 text-[11px]">
          {tx.discount > 0 && <div className="flex justify-between"><span>Diskon</span><span>-{formatRp(tx.discount)}</span></div>}
          {tx.taxAmount > 0 && <div className="flex justify-between"><span>{settings.taxName}</span><span>{formatRp(tx.taxAmount)}</span></div>}
          <div className="flex justify-between font-black text-sm"><span>TOTAL</span><span>{formatRp(tx.total)}</span></div>
          <div className="flex justify-between"><span>Bayar ({tx.paymentMethod})</span><span>{formatRp(tx.paidAmount)}</span></div>
          {tx.change > 0 && <div className="flex justify-between"><span>Kembali</span><span>{formatRp(tx.change)}</span></div>}
        </div>
        {settings.showBarcode && <div className="pt-2"><SimpleBarcodeSVG code={tx.invoice} /></div>}
        <div className="text-center text-[10px] pt-1">{settings.storeFooter}</div>
      </div>

      <div className="flex justify-center gap-2 mt-4">
        <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1">
          <Printer className="w-4 h-4" /> Cetak Struk
        </button>
        <button onClick={shareWA} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1">
          <Share2 className="w-4 h-4" /> Salin E-Nota WA
        </button>
      </div>
    </ModalShell>
  );
}

function SwitchUserModal({ users, currentUser, onLogin, onClose, card, inputCls }) {
  const [username, setUsername] = useState(currentUser?.username || 'admin');
  const [secret, setSecret] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const u = users.find((x) => x.username === username.trim().toLowerCase());
    if (!u) { setErr('User tidak ditemukan'); return; }
    const h = await hashCredential(secret);
    if (h === u.passwordHash || h === u.pinHash) {
      onLogin(u);
    } else {
      setErr('Password / PIN salah (default admin: admin123 / 123456)');
    }
  };

  return (
    <ModalShell title="Ganti Kasir / Login Akun" onClose={onClose} card={card}>
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <select value={username} onChange={(e) => setUsername(e.target.value)} className={`w-full rounded-lg border px-3 py-2 ${inputCls}`}>
          {users.map((u) => <option key={u.id} value={u.username}>{u.name} ({u.username} • {u.role})</option>)}
        </select>
        <input type="password" value={secret} onChange={(e) => { setSecret(e.target.value); setErr(''); }} placeholder="Masukkan Password atau PIN..." className={`w-full rounded-lg border px-3 py-2 ${inputCls}`} />
        {err && <div className="text-rose-600 font-semibold">{err}</div>}
        <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm">Masuk</button>
      </form>
    </ModalShell>
  );
}