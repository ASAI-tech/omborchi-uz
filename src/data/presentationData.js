export const NAV_LINKS = [
  { label: 'Muammo', href: '#muammo' },
  { label: 'Yechim', href: '#yechim' },
  { label: 'Raqobat', href: '#raqobat' },
  { label: 'Bozor', href: '#bozor' },
  { label: 'Moliya', href: '#moliya' },
  { label: 'Jamoa', href: '#jamoa' },
  { label: 'Aloqa', href: '#aloqa' },
];

export const WORKFLOW_STEPS = [
  {
    id: 1,
    time: '00:25',
    actor: 'Xodim',
    title: '2 daqiqalik mobil so‘rov',
    detail: 'Xodim kerakli buyum (masalan, LED chiroq 12W) uchun mobil ilovadan so‘rov yuboradi.',
    status: 'Limit tekshirildi',
    hash: '0x8f4a...29c1',
  },
  {
    id: 2,
    time: '00:55',
    actor: 'Tizim (AI & Limit)',
    title: 'Avtomatik limit nazorati',
    detail: 'Bo‘lim limiti va avvalgi chiqimlar tarixi avtomatik tekshiriladi. Tanish-bilishchilik bloklanadi.',
    status: 'Tasdiqlandi',
    hash: '0x3b9e...74d0',
  },
  {
    id: 3,
    time: '01:30',
    actor: 'Usta',
    title: 'Jonli foto-hisobot',
    detail: 'Usta buyumni o‘rnatish joyida telefoni orqali jonli foto-hisobot yuklaydi (galereyadan yuklash yo‘q).',
    status: 'O‘rnatish tasdiqlandi',
    hash: '0x71c2...a8e5',
  },
  {
    id: 4,
    time: '02:00',
    actor: 'WORM Audit',
    title: 'O‘zgarmas audit jurnali',
    detail: 'Barcha dalillar WORM (Write-Once-Read-Many) jurnaliga muhrlanadi — o‘chirib yoki tahrirlab bo‘lmaydi.',
    status: '0% Korrupsiya xavfi',
    hash: '0x99f0...e11b',
  },
];

export const COMPETITION_ROWS = [
  {
    feature: '2 daqiqali mobil so‘rov',
    omborchi: true,
    oneC: false,
    moysklad: false,
    sap: false,
  },
  {
    feature: 'O‘zgarmas WORM audit jurnali',
    omborchi: true,
    oneC: true,
    moysklad: true,
    sap: false,
  },
  {
    feature: 'Ustalar tomonidan jonli foto-hisobot',
    omborchi: true,
    oneC: false,
    moysklad: false,
    sap: false,
  },
];

export const COMPETITION_FOCUS = [
  {
    name: 'omborchi.uz (Biz)',
    highlight: true,
    focus: 'Korrupsiyaga qarshi nazorat va dalillarga asoslangan hisobot',
  },
  {
    name: '1C:Ombor / Korxona',
    highlight: false,
    focus: 'Buxgalteriya va kirim-chiqim hisobi',
  },
  {
    name: 'MoySklad / Billz',
    highlight: false,
    focus: 'Savdo va qoldiqlar nazorati',
  },
  {
    name: 'SAP / Oracle / WMS',
    highlight: false,
    focus: 'Yirik logistika va ombor jarayonlari',
  },
];

export const MARKET_TIERS = [
  {
    tier: 'TAM · MARKAZIY OSIYO',
    desc: '18 000+ davlat va yirik tashkilot',
    value: '$90M',
    variant: 'dark',
  },
  {
    tier: 'SAM · O‘ZBEKISTON',
    desc: '4 200+ vazirlik va korporatsiya',
    value: '$21M',
    variant: 'light',
  },
  {
    tier: 'SOM · 3 YILLIK MAQSAD',
    desc: '450 ta faol tashkilot (10.7%)',
    value: '$2.25M',
    variant: 'lime',
  },
];

export const MONETIZATION_METRICS = [
  {
    metric: '$50/oy',
    title: 'B2B hamkorlik',
    desc: 'Tashkilot hajmiga qarab oylik obuna.',
  },
  {
    metric: '$2.5K',
    title: 'ERP & OneID Integratsiya',
    desc: 'Bir martalik texnik ulanish to‘lovi.',
  },
  {
    metric: '8.4x',
    title: 'LTV / CAC Samaradorligi',
    desc: '96% yillik mijoz saqlanish ko‘rsatkichi.',
  },
];

export const FINANCIAL_YEARS = [
  {
    year: '1-yil',
    orgs: '10 ta',
    arpu: '$50',
    arr: '$12,000',
    arrNum: 12000,
    chartLabel: '$6K',
    chartHeight: 8,
    opex: '$5,000',
    ebitda: '$7,000',
  },
  {
    year: '2-yil',
    orgs: '35 ta',
    arpu: '$57',
    arr: '$24 000',
    arrNum: 24000,
    chartLabel: '$24K',
    chartHeight: 16,
    opex: '$10,000',
    ebitda: '$14,000',
  },
  {
    year: '3-yil',
    orgs: '90 ta',
    arpu: '$67',
    arr: '$72 000',
    arrNum: 72000,
    chartLabel: '$72K',
    chartHeight: 34,
    opex: '$38 000',
    ebitda: '+$34 000',
  },
  {
    year: '4-yil',
    orgs: '200 ta',
    arpu: '$75',
    arr: '$180 000',
    arrNum: 180000,
    chartLabel: '$180K',
    chartHeight: 62,
    opex: '$105 000',
    ebitda: '+$75 000',
  },
  {
    year: '5-yil',
    orgs: '350 ta',
    arpu: '$86',
    arr: '$360 000',
    arrNum: 360000,
    chartLabel: '$360K',
    chartHeight: 100,
    opex: '$190 000',
    ebitda: '+$170 000',
  },
];

export const INVESTMENT_ALLOCATION = [
  {
    label: 'AI Risk Dvigateli va Mahsulot (R&D)',
    percent: 45,
    amount: '$33,750',
    barColor: 'bg-[#111111]',
    tipColor: 'bg-[#B8FF00]',
  },
  {
    label: 'B2B & GovTech Savdo va Marketing',
    percent: 30,
    amount: '$22,500',
    barColor: 'bg-[#B8FF00]',
    tipColor: 'bg-[#111111]',
  },
  {
    label: 'OneID, 1C Integratsiya va Kiberxavfsizlik',
    percent: 15,
    amount: '$11,250',
    barColor: 'bg-[#525252]',
    tipColor: 'bg-[#525252]',
  },
  {
    label: 'Operatsion va Yuridik Xarajatlar',
    percent: 10,
    amount: '$7,500',
    barColor: 'bg-[#9CA3AF]',
    tipColor: 'bg-[#9CA3AF]',
  },
];

export const TEAM_MEMBERS = [
  {
    name: 'Shamsiddinova Mohigul',
    role: 'FOUNDER',
    bio: 'Loyiha asoschisi',
    initials: 'SM',
  },
  {
    name: 'Jamshid Oripov',
    role: 'CO-FOUNDER & CTO',
    bio: 'Backend, kiberxavfsizlik va highload arxitektura',
    initials: 'JO',
  },
  {
    name: 'Amonov Asilbek',
    role: 'LOYIHA MENEJERI',
    bio: 'Loyiha ustidagi ishlarni nazoratchi',
    initials: 'AA',
  },
];

export const CONTACT_INFO = {
  founder: 'Shamsiddinova Mohigul',
  role: 'FOUNDER',
  phone: '+998 88-977-50-07',
  phoneHref: 'tel:+998889775007',
  telegram: '@Zanikom01',
  telegramHref: 'https://t.me/Zanikom01',
  platform: 'omborchi.uz',
};
