"use client";

import { useParams, notFound, useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useStore } from "@/lib/store";
import { NAV } from "@/components/AppShell";
import { Btn, Card, PageHeader } from "@/components/ui";
import AppShell from "@/components/AppShell";
import { DashboardPage } from "@/modules/dashboard";
import { InventoryPage } from "@/modules/inventory";
import { RequestsPage } from "@/modules/requests";
import { PeoplePage } from "@/modules/people";
import { RecordsPage } from "@/modules/records";
import { RiskPage } from "@/modules/risk";
import { ReportsPage } from "@/modules/reports";
import { NotificationsPage, AuditPage, SettingsPage } from "@/modules/system";
import { SuperPage } from "@/modules/superadmin";
import { AnalyticsPage } from "@/modules/analytics";
import { IntegrationsPage } from "@/modules/integrations";
import { WhistleblowPage } from "@/modules/whistleblow";

const MAP: Record<string, (props: any) => React.ReactElement> = {
  dashboard: DashboardPage,
  platform: DashboardPage,
  inventory: InventoryPage,
  requests: RequestsPage,
  employees: (p) => <PeoplePage {...p} tab="employees" />,
  departments: (p) => <PeoplePage {...p} tab="departments" />,
  issues: (p) => <RecordsPage {...p} tab="issues" />,
  assets: (p) => <RecordsPage {...p} tab="assets" />,
  maintenance: (p) => <RecordsPage {...p} tab="maintenance" />,
  risk: RiskPage,
  analytics: AnalyticsPage,
  integrations: IntegrationsPage,
  whistleblow: WhistleblowPage,
  reports: ReportsPage,
  notifications: NotificationsPage,
  audit: AuditPage,
  settings: SettingsPage,
  institutions: (p) => <SuperPage {...p} tab="institutions" />,
  admins: (p) => <SuperPage {...p} tab="admins" />,
};

function Denied({ section }: { section: string }) {
  return (
    <div className="stagger mx-auto max-w-xl">
      <PageHeader eyebrow="Ruxsat yo'q" title="Bo'limga kirish huquqi yo'q" desc="Sizning rolingiz ushbu bo'lumni ko'rish uchun ruxsatga ega emas. Barcha urinishlar audit jurnaliga yoziladi." />
      <Card>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[5px] bg-badbg text-bad">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-ink">{section}</div>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">
              Muassasa ma'lumotlari izolyatsiyalangan va rollar bo'yicha ajratilgan. Kerakli huquqni muassasa
              direktori yoki super administrator berishi mumkin.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/app/dashboard">
                <Btn variant="primary">Boshqaruv paneliga qaytish</Btn>
              </Link>
              <Link href="/app/notifications">
                <Btn variant="outline">Bildirishnomalar</Btn>
              </Link>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function AppModule() {
  const params = useParams<{ path?: string[] }>();
  const { role, status } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (status === "anon") router.replace("/");
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-line border-t-navy" />
          <p className="text-[13px] text-muted">Ma'lumotlar yuklanmoqda…</p>
        </div>
      </div>
    );
  }
  if (status === "anon") return null;
  const key = params.path?.[0] ?? "dashboard";
  const allowed = new Set(NAV.filter((n) => n.roles.includes(role)).map((n) => n.href.replace("/app/", "")));
  allowed.add("dashboard");
  if (MAP[key] && !allowed.has(key)) {
    const label = NAV.find((n) => n.href === `/app/${key}`)?.label ?? "Bo'lim";
    return (
      <AppShell>
        <Denied section={label} />
      </AppShell>
    );
  }
  const Page = MAP[key];
  if (!Page) notFound();
  return <AppShell>{Page({ tab: params.path?.[1] })}</AppShell>;
}
