import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Smartphone,
  Package,
  Camera,
  Lock,
  RotateCcw,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import BrandMark from './components/BrandMark';
import DashboardView from './components/DashboardView';
import RequestPortalView from './components/RequestPortalView';
import WarehouseView from './components/WarehouseView';
import TechnicianPhotoView from './components/TechnicianPhotoView';
import WormAuditView from './components/WormAuditView';
import ItemHistoryModal from './components/ItemHistoryModal';
import {
  DEPARTMENTS,
  INITIAL_INVENTORY,
  INITIAL_REQUESTS,
  INITIAL_WORM_LOGS,
  generateWormHash,
} from './data/mockProductData';

const STORAGE_KEY = 'omborchi_uz_demo_state_v1';

const TABS = [
  { id: 'dashboard', label: 'Boshqaruv paneli', icon: LayoutDashboard },
  { id: 'request', label: '2 daqiqalik So‘rov', icon: Smartphone },
  { id: 'warehouse', label: 'Ombor va Qoldiqlar', icon: Package },
  { id: 'technician', label: 'Usta Foto-Hisoboti', icon: Camera },
  { id: 'audit', label: 'WORM Audit Jurnali', icon: Lock },
];

function nowTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadSavedState();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [departments, setDepartments] = useState(saved?.departments || DEPARTMENTS);
  const [inventory, setInventory] = useState(saved?.inventory || INITIAL_INVENTORY);
  const [requests, setRequests] = useState(saved?.requests || INITIAL_REQUESTS);
  const [wormLogs, setWormLogs] = useState(saved?.wormLogs || INITIAL_WORM_LOGS);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ departments, inventory, requests, wormLogs })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [departments, inventory, requests, wormLogs]);

  const appendWormLog = ({ reqId, event, actor, item, detail, severity }) => {
    const prevHash = wormLogs[0]?.hash || '0x0000...0000';
    const ts = nowTimestamp();
    const hash = generateWormHash(`${prevHash}|${reqId}|${event}|${ts}|${Math.random()}`);
    const newLog = {
      id: `WORM-${String(95 + wormLogs.length).padStart(4, '0')}`,
      reqId,
      event,
      actor,
      item,
      detail,
      timestamp: ts,
      prevHash,
      hash,
      severity,
    };
    setWormLogs((prev) => [newLog, ...prev]);
    return hash;
  };

  const handleSubmitRequest = ({ departmentId, itemId, qty, requester, location }) => {
    const dept = departments.find((d) => d.id === departmentId);
    const item = inventory.find((i) => i.id === itemId);
    const reqId = `REQ-${2045 + requests.length}`;
    const ts = nowTimestamp();

    const remainingLimit = dept.monthlyLimit - dept.usedThisMonth;
    const isBlocked =
      qty > item.maxPerRequest || qty > remainingLimit || qty > item.stock;

    if (isBlocked) {
      const blockedReq = {
        id: reqId,
        itemId: item.id,
        itemName: item.name,
        qty,
        unit: item.unit,
        departmentId: dept.id,
        departmentName: dept.name,
        requester,
        location,
        status: 'blocked',
        createdAt: ts,
        issuedAt: null,
        installedAt: null,
        technician: null,
        photoNote: `AI Risk Dvigateli: Limitdan (${item.maxPerRequest} / ${remainingLimit}) oshgan so‘rov bloklandi.`,
        photoUrl: null,
        riskScore: 91,
      };
      setRequests((prev) => [blockedReq, ...prev]);
      const hash = appendWormLog({
        reqId,
        event: 'LIMIT_BLOKLANDI',
        actor: 'AI Risk Dvigateli',
        item: `${item.name} × ${qty} ${item.unit}`,
        detail: `${requester} (${dept.name}) so‘rovi limitdan oshgani sabab bloklandi.`,
        severity: 'blocked',
      });
      return {
        blocked: true,
        title: 'AI Risk Dvigateli: So‘rov bloklandi!',
        message: `${qty} ${item.unit} so‘raldi, lekin ruxsat etilgan limitdan oshib ketdi. Hodisa WORM Auditga yozildi.`,
        hash,
      };
    }

    const newReq = {
      id: reqId,
      itemId: item.id,
      itemName: item.name,
      qty,
      unit: item.unit,
      departmentId: dept.id,
      departmentName: dept.name,
      requester,
      location,
      status: 'pending',
      createdAt: ts,
      issuedAt: null,
      installedAt: null,
      technician: null,
      photoNote: null,
      photoUrl: null,
      riskScore: 5,
    };

    setRequests((prev) => [newReq, ...prev]);
    setDepartments((prev) =>
      prev.map((d) =>
        d.id === dept.id ? { ...d, usedThisMonth: d.usedThisMonth + qty } : d
      )
    );

    const hash = appendWormLog({
      reqId,
      event: 'SO‘ROV_YARATILDI',
      actor: `${requester} (${dept.name})`,
      item: `${item.name} × ${qty} ${item.unit}`,
      detail: `2 daqiqalik mobil so‘rov yuborildi (${location}). Limit nazoratidan o‘tdi.`,
      severity: 'info',
    });

    return {
      blocked: false,
      title: 'So‘rov muvaffaqiyatli yuborildi!',
      message: `${reqId} raqamli so‘rov ombor navbatiga qo‘shildi va limit yangilandi.`,
      hash,
    };
  };

  const handleIssueItem = (reqId, techName) => {
    const target = requests.find((r) => r.id === reqId);
    if (!target) return;

    const ts = nowTimestamp();
    setRequests((prev) =>
      prev.map((r) =>
        r.id === reqId
          ? {
              ...r,
              status: 'issued',
              issuedAt: ts,
              technician: techName || 'Usta: Tayinlangan',
            }
          : r
      )
    );
    setInventory((prev) =>
      prev.map((inv) =>
        inv.id === target.itemId
          ? { ...inv, stock: Math.max(0, inv.stock - target.qty) }
          : inv
      )
    );

    appendWormLog({
      reqId,
      event: 'OMBORDAN_CHIQDI',
      actor: 'Omborchi (Markaziy ombor)',
      item: `${target.itemName} × ${target.qty} ${target.unit}`,
      detail: `${techName} ga topshirildi. Jonli foto-hisobot kutilmoqda.`,
      severity: 'warning',
    });
  };

  const handleSubmitPhotoProof = (reqId, note, photoUrl) => {
    const target = requests.find((r) => r.id === reqId);
    if (!target) return;

    const ts = nowTimestamp();
    setRequests((prev) =>
      prev.map((r) =>
        r.id === reqId
          ? {
              ...r,
              status: 'installed',
              installedAt: ts,
              photoNote: note,
              photoUrl,
            }
          : r
      )
    );

    appendWormLog({
      reqId,
      event: 'FOTO_HISOBOT_TASDIQLANDI',
      actor: target.technician || 'Usta',
      item: `${target.itemName} × ${target.qty} ${target.unit}`,
      detail: `${target.location}: ${note}`,
      severity: 'success',
    });
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setDepartments(DEPARTMENTS);
    setInventory(INITIAL_INVENTORY);
    setRequests(INITIAL_REQUESTS);
    setWormLogs(INITIAL_WORM_LOGS);
    setActiveTab('dashboard');
  };

  const issuedCount = requests.filter((r) => r.status === 'issued').length;
  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#111111] flex flex-col lg:flex-row">
      {/* Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:justify-between bg-[#111111] text-white p-5 shrink-0">
        <div>
          <div className="flex items-center gap-3 px-2 py-2">
            <BrandMark className="h-9 w-9" />
            <div>
              <span className="font-mono-label text-base font-extrabold tracking-wider">
                OMBORCHI<span className="text-[#B8FF00]">.UZ</span>
              </span>
              <p className="font-mono-label text-[10px] text-neutral-400">
                TASHKILOT OMBORLARI NAZORATI
              </p>
            </div>
          </div>

          <nav className="mt-8 space-y-1.5" aria-label="Tizim bo‘limlari">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const badge =
                tab.id === 'warehouse' && pendingCount > 0
                  ? pendingCount
                  : tab.id === 'technician' && issuedCount > 0
                  ? issuedCount
                  : null;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#B8FF00] text-[#111111]'
                      : 'text-neutral-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </span>
                  {badge !== null && (
                    <span
                      className={`font-mono-label rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        isActive
                          ? 'bg-[#111111] text-[#B8FF00]'
                          : 'bg-white/15 text-[#B8FF00]'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-4">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#B8FF00]">
              <ShieldCheck className="h-4 w-4" />
              OneID &amp; 1C Integratsiya
            </div>
            <p className="mt-1 text-[11px] text-neutral-400">
              Bukhara · GovTech &amp; B2B SaaS Demo
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetDemo}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-neutral-300 transition hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Demo ma‘lumotlarni tiklash
          </button>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-[#111111] px-4 py-3 text-white lg:hidden">
        <div className="flex items-center gap-2.5">
          <BrandMark className="h-8 w-8" />
          <span className="font-mono-label text-sm font-bold">
            OMBORCHI<span className="text-[#B8FF00]">.UZ</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="rounded-lg border border-white/15 p-2"
          aria-label="Menyu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <div className="bg-[#161616] px-4 py-3 text-white lg:hidden border-b border-white/10">
          <div className="space-y-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    activeTab === tab.id
                      ? 'bg-[#B8FF00] text-[#111111]'
                      : 'text-neutral-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                handleResetDemo();
                setMobileMenuOpen(false);
              }}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2 text-xs text-neutral-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Demo ma‘lumotlarni tiklash
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono-label text-xs font-semibold uppercase tracking-widest text-neutral-500">
              B2B SaaS · WORM Audit · 100% Shaffoflik
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111111]">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>
          <div className="font-mono-label inline-flex items-center gap-2 self-start rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Tizim faol · 98% nazorat
          </div>
        </div>

        {activeTab === 'dashboard' && (
          <DashboardView
            requests={requests}
            departments={departments}
            wormLogs={wormLogs}
            onNavigate={setActiveTab}
            onSelectRequest={setSelectedRequest}
          />
        )}

        {activeTab === 'request' && (
          <RequestPortalView
            inventory={inventory}
            departments={departments}
            onSubmitRequest={handleSubmitRequest}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'warehouse' && (
          <WarehouseView
            inventory={inventory}
            requests={requests}
            onIssueItem={handleIssueItem}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'technician' && (
          <TechnicianPhotoView
            requests={requests}
            onSubmitPhotoProof={handleSubmitPhotoProof}
          />
        )}

        {activeTab === 'audit' && (
          <WormAuditView
            wormLogs={wormLogs}
            requests={requests}
            onSelectRequest={setSelectedRequest}
          />
        )}
      </main>

      <ItemHistoryModal
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
      />
    </div>
  );
}
