export type Role = "super" | "director" | "manager" | "employee";

export type PermKey =
  | "request.approve"
  | "request.reject"
  | "request.issue"
  | "stock.adjust"
  | "stock.receive"
  | "item.create"
  | "employee.manage"
  | "report.export"
  | "risk.close"
  | "settings.edit"
  | "asset.transfer"
  | "verify.independent";

export const PERMS: { key: PermKey; label: string; desc: string }[] = [
  { key: "request.approve", label: "So'rovlarni tasdiqlash", desc: "Xodim so'rovini tasdiqlash va tayyorlashga yuborish" },
  { key: "request.reject", label: "Rad etish (sabab majburiy)", desc: "Rad etishda sababni ko'rsatish shart" },
  { key: "request.issue", label: "Chiqarish hujjati rasmiylashtirish", desc: "Haqiqiy miqdorda berishni qayd etish" },
  { key: "stock.adjust", label: "Zaxirani tuzatish / inventarizatsiya", desc: "Farqni qayd etish, sabab majburiy" },
  { key: "stock.receive", label: "Kirish (qabul) qilish", desc: "Yetkazib berilgan buyumni omborga qabul qilish" },
  { key: "item.create", label: "Yangi mahsulot qo'shish", desc: "Ombor katalogiga mahsulot qo'shish" },
  { key: "employee.manage", label: "Xodimlar boshqaruvi", desc: "Xodim qo'shish/bloklash" },
  { key: "report.export", label: "Hisobotlarni eksport qilish", desc: "CSV/PDF eksport ruxsati" },
  { key: "risk.close", label: "Risk yopish", desc: "Indikator holatini o'zgartirish" },
  { key: "settings.edit", label: "Sozlamalarni o'zgartirish", desc: "Tasdiqlash qoidalari va limitlar" },
  { key: "asset.transfer", label: "Aktivni ko'chirish/qaytarish", desc: "Jihoz mas'ulini o'zgartirish" },
  { key: "verify.independent", label: "Mustaqil tekshirish", desc: "Tanlangan holatlarni mustaqil tasdiqlash" },
];

export const DEFAULT_PERMS: Record<PermKey, Record<Role, boolean>> = {
  "request.approve": { super: true, director: true, manager: true, employee: false },
  "request.reject": { super: true, director: true, manager: true, employee: false },
  "request.issue": { super: true, director: false, manager: true, employee: false },
  "stock.adjust": { super: true, director: false, manager: true, employee: false },
  "stock.receive": { super: true, director: false, manager: true, employee: false },
  "item.create": { super: true, director: false, manager: true, employee: false },
  "employee.manage": { super: true, director: true, manager: false, employee: false },
  "report.export": { super: true, director: true, manager: true, employee: false },
  "risk.close": { super: true, director: true, manager: false, employee: false },
  "settings.edit": { super: true, director: true, manager: false, employee: false },
  "asset.transfer": { super: true, director: true, manager: true, employee: false },
  "verify.independent": { super: true, director: true, manager: false, employee: false },
};

export const ROLE_LABEL: Record<Role, string> = {
  super: "Super administrator",
  director: "Muassasa direktori",
  manager: "Ombor boshqaruvchisi",
  employee: "Xodim",
};

export const isRole = (v: unknown): v is Role =>
  v === "super" || v === "director" || v === "manager" || v === "employee";
