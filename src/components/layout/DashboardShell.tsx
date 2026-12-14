"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  Compass,
  Sparkles,
  Hash,
  Crown,
  Moon,
  Sun,
  CalendarDays,
  LayoutDashboard,
  Droplets,
  Flame,
  MessageCircle,
  CreditCard,
  LogOut,
  Loader2,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDashboard, type TierBadgeType } from "./DashboardContext";

interface NavItem {
  label: string;
  shortLabel: string;
  href: string;
  icon: typeof LayoutDashboard;
  showInMobileBar?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Painel",
    shortLabel: "Início",
    href: "/dashboard",
    icon: LayoutDashboard,
    showInMobileBar: true,
  },
  {
    label: "Astrologia",
    shortLabel: "Astrologia",
    href: "/astrologia",
    icon: Compass,
    showInMobileBar: true,
  },
  {
    label: "Numerologia",
    shortLabel: "Números",
    href: "/numerologia",
    icon: Hash,
    showInMobileBar: true,
  },
  {
    label: "Arcanos",
    shortLabel: "Arcanos",
    href: "/arcanos",
    icon: Star,
    showInMobileBar: true,
  },
  {
    label: "Oráculos",
    shortLabel: "Oráculos",
    href: "/oraculos",
    icon: Sparkles,
    showInMobileBar: true,
  },
  {
    label: "Banhos",
    shortLabel: "Banhos",
    href: "/banhos",
    icon: Droplets,
  },
  {
    label: "Rituais",
    shortLabel: "Rituais",
    href: "/rituais",
    icon: Flame,
  },
  {
    label: "Chat Astral",
    shortLabel: "Chat",
    href: "/chat",
    icon: MessageCircle,
  },
  {
    label: "Assinatura",
    shortLabel: "Plano",
    href: "/assinatura",
    icon: CreditCard,
  },
];

function TierBadge({
  tier,
  compact = false,
}: {
  tier: TierBadgeType;
  compact?: boolean;
}) {
  const styles: Record<TierBadgeType, string> = {
    MASTER:
      "bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/50 shadow-[0_0_14px_rgba(212,175,55,0.18)]",
    PREMIUM:
      "bg-[#6366F1]/15 text-[#A5B4FC] border-[#6366F1]/50 shadow-[0_0_12px_rgba(99,102,241,0.16)]",
    FREE: "bg-zinc-800/80 text-zinc-300 border-[#23273D]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-mono font-semibold tracking-wider uppercase",
        compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-0.5 text-[11px]",
        styles[tier]
      )}
    >
      {tier !== "FREE" && <Crown className="w-3 h-3" />}
      {tier}
    </span>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
    userDoc,
    loading,
    tierBadge,
    cycles,
    dailyAstrology,
    dailyLoading,
    handleSignOut,
  } = useDashboard();

  if (loading || !userDoc) {
    return (
      <div className="min-h-screen bg-[#090A0F] flex flex-col items-center justify-center gap-4 text-zinc-300">
        <div className="w-12 h-12 rounded-full border border-[#D4AF37]/40 bg-[#12141F] flex items-center justify-center text-[#D4AF37]">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <p className="font-serif text-sm tracking-widest uppercase text-[#D4AF37]/90">
          Alinhando Efemérides...
        </p>
      </div>
    );
  }

  const moonPhase = dailyAstrology?.daily?.moonPhase ?? null;
  const moonPercent = moonPhase ? Math.round(moonPhase.illumination * 100) : null;
  const currentSunSign =
    dailyAstrology?.daily?.planets?.find((p) => p.body === "Sol")?.sign ??
    userDoc.computed_core?.natalChart?.sunSign ??
    null;
  const personalDay = cycles?.personalDay ?? userDoc.computed_core?.numerology?.personalDay ?? null;

  const mobileItems = NAV_ITEMS.filter((item) => item.showInMobileBar);

  return (
    <div className="min-h-screen bg-[#090A0F] text-[#F3F4F6] flex">
      {/* Sidebar Desktop (240px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[240px] lg:fixed lg:inset-y-0 lg:left-0 bg-[#0D0F18] border-r border-[#23273D] z-30">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-[#23273D]">
          <div className="w-9 h-9 rounded-full border border-[#D4AF37]/45 bg-[#12141F] flex items-center justify-center text-[#D4AF37] shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <Link
              href="/astrologia"
              className="font-serif text-base font-semibold tracking-wide text-[#D4AF37] block truncate"
            >
              Portal Arcano
            </Link>
            <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
              Alquimia Noturna
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors border",
                  active
                    ? "bg-[#12141F] text-[#D4AF37] border-[#D4AF37]/35 shadow-[0_0_20px_rgba(212,175,55,0.08)]"
                    : "text-zinc-400 border-transparent hover:text-zinc-100 hover:bg-[#12141F]/60"
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4 shrink-0",
                    active ? "text-[#D4AF37]" : "text-zinc-500"
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#23273D]">
          <div className="rounded-xl bg-[#12141F] border border-[#23273D] p-3">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <p className="text-xs font-semibold text-zinc-100 truncate">
                {userDoc.profile.displayName}
              </p>
              <TierBadge tier={tierBadge} compact />
            </div>
            <p className="text-[11px] text-zinc-500 truncate mb-3">
              {userDoc.email}
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 bg-[#090A0F] border border-[#23273D] hover:border-[#D4AF37]/40 hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[240px]">
        {/* Top Header com Widget Astronômico ao vivo */}
        <header className="sticky top-0 z-20 min-h-16 bg-[#090A0F]/90 backdrop-blur-md border-b border-[#23273D] px-4 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Mobile brand + user badge */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="w-8 h-8 rounded-full border border-[#D4AF37]/40 bg-[#12141F] flex items-center justify-center text-[#D4AF37]">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-serif text-sm font-semibold text-[#D4AF37]">
              Portal Arcano
            </span>
          </div>

          {/* Live Astronomical Widget */}
          <div
            aria-label="Widget Astronômico ao vivo"
            className="flex flex-wrap items-center gap-2 sm:gap-3"
          >
            {/* Fase da Lua % */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#12141F] border border-[#23273D] text-xs">
              <Moon className="w-3.5 h-3.5 text-[#6366F1] shrink-0" />
              <span className="text-zinc-400 hidden sm:inline">Lua:</span>
              {moonPhase ? (
                <span className="font-mono text-zinc-100">
                  {moonPhase.name}{" "}
                  <span className="text-[#6366F1] font-semibold">
                    {moonPercent}%
                  </span>
                </span>
              ) : (
                <span className="font-mono text-zinc-500">
                  {dailyLoading ? "Calculando..." : "—"}
                </span>
              )}
            </div>

            {/* Sol no Signo */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#12141F] border border-[#23273D] text-xs">
              <Sun className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span className="text-zinc-400 hidden sm:inline">Sol em</span>
              <span className="font-mono text-[#D4AF37] font-semibold">
                {currentSunSign ?? "—"}
              </span>
            </div>

            {/* Dia Pessoal */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#12141F] border border-[#23273D] text-xs">
              <CalendarDays className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
              <span className="text-zinc-400">Dia Pessoal</span>
              <span className="font-mono text-[#10B981] font-semibold">
                {personalDay ?? "—"}
              </span>
            </div>
          </div>

          {/* Right: Tier badge + quick sign out on mobile */}
          <div className="flex items-center gap-2.5 ml-auto">
            <TierBadge tier={tierBadge} />
            <button
              type="button"
              onClick={handleSignOut}
              title="Sair"
              className="lg:hidden p-1.5 rounded-lg bg-[#12141F] border border-[#23273D] text-zinc-400 hover:text-[#D4AF37]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Bottom Tab Bar Mobile */}
      <nav
        aria-label="Navegação mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0D0F18]/95 backdrop-blur-md border-t border-[#23273D] px-2 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {mobileItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-medium transition-colors",
                  active
                    ? "text-[#D4AF37] bg-[#12141F]"
                    : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4",
                    active ? "text-[#D4AF37]" : "text-zinc-500"
                  )}
                />
                <span className="truncate">{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
