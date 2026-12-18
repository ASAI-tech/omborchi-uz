export const DEPARTMENTS = [
  { id: 'xojalik', name: 'Xo‘jalik bo‘limi', monthlyLimit: 25, usedThisMonth: 11 },
  { id: 'it', name: 'IT va Kiberxavfsizlik', monthlyLimit: 15, usedThisMonth: 6 },
  { id: 'buxgalteriya', name: 'Buxgalteriya va Moliya', monthlyLimit: 12, usedThisMonth: 4 },
  { id: 'buxoro-filial', name: 'Buxoro hududiy filiali', monthlyLimit: 20, usedThisMonth: 14 },
];

export const INITIAL_INVENTORY = [
  {
    id: 'INV-101',
    name: 'LED Lampochka 15W (E27)',
    category: 'Elektrotexnika',
    unit: 'dona',
    stock: 84,
    minStock: 20,
    maxPerRequest: 6,
  },
  {
    id: 'INV-102',
    name: 'UTP Cat6 Tarmoq kabeli (305m)',
    category: 'IT Jihozlari',
    unit: 'quti',
    stock: 12,
    minStock: 3,
    maxPerRequest: 2,
  },
  {
    id: 'INV-103',
    name: 'HP 85A Lazer Kartrij',
    category: 'Ofis ta‘minoti',
    unit: 'dona',
    stock: 19,
    minStock: 5,
    maxPerRequest: 3,
  },
  {
    id: 'INV-104',
    name: 'Avtomat o‘chirgich 16A (Schneider)',
    category: 'Elektrotexnika',
    unit: 'dona',
    stock: 32,
    minStock: 10,
    maxPerRequest: 4,
  },
  {
    id: 'INV-105',
    name: 'Suv jo‘mragi (latun, sanuzel)',
    category: 'Santexnika',
    unit: 'dona',
    stock: 9,
    minStock: 4,
    maxPerRequest: 2,
  },
  {
    id: 'INV-106',
    name: 'Wi-Fi 6 Korporativ Router',
    category: 'IT Jihozlari',
    unit: 'dona',
    stock: 5,
    minStock: 2,
    maxPerRequest: 1,
  },
];

// Deterministic SVG data-URI preview for sample live technician photo proof
export const SAMPLE_PHOTO_PROOF =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" fill="none">
    <rect width="640" height="360" fill="#18181B"/>
    <rect x="20" y="20" width="600" height="320" rx="16" fill="#27272A" stroke="#B8FF00" stroke-width="2"/>
    <circle cx="320" cy="145" r="52" fill="#B8FF00" fill-opacity="0.18" stroke="#B8FF00" stroke-width="3"/>
    <path d="M300 145l14 14 28-28" stroke="#B8FF00" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="320" y="232" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="20" font-weight="bold">JONLI FOTO-HISOBOT TASDIQLANDI</text>
    <text x="320" y="262" text-anchor="middle" fill="#A1A1AA" font-family="monospace" font-size="14">GPS: 39.7747° N, 64.4286° E · BUXORO</text>
    <text x="320" y="290" text-anchor="middle" fill="#B8FF00" font-family="monospace" font-size="12">CAMERA_LIVE_CAPTURE · GALEREYA BLOKLANGAN</text>
  </svg>
`);

export const INITIAL_REQUESTS = [
  {
    id: 'REQ-2041',
    itemId: 'INV-101',
    itemName: 'LED Lampochka 15W (E27)',
    qty: 4,
    unit: 'dona',
    departmentId: 'xojalik',
    departmentName: 'Xo‘jalik bo‘limi',
    requester: 'S. Rahimov',
    location: '2-qavat, 204-xona koridori',
    status: 'installed', // pending | issued | installed | blocked
    createdAt: '2026-12-18 09:14',
    issuedAt: '2026-12-18 09:19',
    installedAt: '2026-12-18 09:42',
    technician: 'Usta: B. Tursunov',
    photoNote: '4 dona LED chiroq to‘liq o‘rnatildi va tekshirildi.',
    photoUrl: SAMPLE_PHOTO_PROOF,
    riskScore: 4,
  },
  {
    id: 'REQ-2042',
    itemId: 'INV-105',
    itemName: 'Suv jo‘mragi (latun, sanuzel)',
    qty: 2,
    unit: 'dona',
    departmentId: 'buxoro-filial',
    departmentName: 'Buxoro hududiy filiali',
    requester: 'M. Qodirova',
    location: '1-qavat, umumiy sanuzel',
    status: 'issued', // Ombordan chiqdi, usta foto-hisoboti kutilmoqda!
    createdAt: '2026-12-18 11:05',
    issuedAt: '2026-12-18 11:12',
    installedAt: null,
    technician: 'Usta: D. Alimov (tayinlangan)',
    photoNote: null,
    photoUrl: null,
    riskScore: 12,
  },
  {
    id: 'REQ-2043',
    itemId: 'INV-103',
    itemName: 'HP 85A Lazer Kartrij',
    qty: 2,
    unit: 'dona',
    departmentId: 'buxgalteriya',
    departmentName: 'Buxgalteriya va Moliya',
    requester: 'N. Karimova',
    location: '3-qavat, 308-xona',
    status: 'pending',
    createdAt: '2026-12-18 14:20',
    issuedAt: null,
    installedAt: null,
    technician: null,
    photoNote: null,
    photoUrl: null,
    riskScore: 8,
  },
  {
    id: 'REQ-2044',
    itemId: 'INV-101',
    itemName: 'LED Lampochka 15W (E27)',
    qty: 18,
    unit: 'dona',
    departmentId: 'buxoro-filial',
    departmentName: 'Buxoro hududiy filiali',
    requester: 'A. Niyozov',
    location: 'Ombor zaxirasi (noaniq joy)',
    status: 'blocked',
    createdAt: '2026-12-18 15:02',
    issuedAt: null,
    installedAt: null,
    technician: null,
    photoNote: 'AI Risk Dvigateli: Limitdan 3x oshiq so‘rov bloklandi.',
    photoUrl: null,
    riskScore: 92,
  },
];

export const INITIAL_WORM_LOGS = [
  {
    id: 'WORM-0094',
    reqId: 'REQ-2044',
    event: 'LIMIT_BLOKLANDI',
    actor: 'AI Risk Dvigateli',
    item: 'LED Lampochka 15W (E27) × 18 dona',
    detail: 'So‘rov miqdori (18) maksimal limitdan (6) oshib ketdi. Maishiy korrupsiya xavfi bloklandi.',
    timestamp: '2026-12-18 15:02:11',
    prevHash: '0x71c2...a8e5',
    hash: '0x99f0...e11b',
    severity: 'blocked',
  },
  {
    id: 'WORM-0093',
    reqId: 'REQ-2043',
    event: 'SO‘ROV_YARATILDI',
    actor: 'N. Karimova (Buxgalteriya)',
    item: 'HP 85A Lazer Kartrij × 2 dona',
    detail: '2 daqiqalik mobil so‘rov yuborildi. Limit tekshiruvidan o‘tdi.',
    timestamp: '2026-12-18 14:20:04',
    prevHash: '0x4b10...c302',
    hash: '0x71c2...a8e5',
    severity: 'info',
  },
  {
    id: 'WORM-0092',
    reqId: 'REQ-2042',
    event: 'OMBORDAN_CHIQDI',
    actor: 'Omborchi (Markaziy ombor)',
    item: 'Suv jo‘mragi × 2 dona',
    detail: 'Buyum ombordan chiqarildi. Usta foto-hisoboti kutilmoqda.',
    timestamp: '2026-12-18 11:12:38',
    prevHash: '0x2d8a...f019',
    hash: '0x4b10...c302',
    severity: 'warning',
  },
  {
    id: 'WORM-0091',
    reqId: 'REQ-2041',
    event: 'FOTO_HISOBOT_TASDIQLANDI',
    actor: 'Usta: B. Tursunov',
    item: 'LED Lampochka 15W (E27) × 4 dona',
    detail: '2-qavat, 204-xona koridorida o‘rnatish jonli foto bilan tasdiqlandi.',
    timestamp: '2026-12-18 09:42:19',
    prevHash: '0x110e...88a4',
    hash: '0x2d8a...f019',
    severity: 'success',
  },
];

export function generateWormHash(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const hex = (h >>> 0).toString(16).padStart(8, '0');
  return `0x${hex.slice(0, 4)}...${hex.slice(4, 8)}`;
}
