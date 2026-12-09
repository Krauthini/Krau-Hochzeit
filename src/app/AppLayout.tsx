import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet } from "react-router";
import { Plus, RefreshCw } from "lucide-react";
import banner from "../assets/krau-hochzeit-banner.png";
import Button from "../components/Button";
import { useAppData } from "./appData";
import QuickAddDialog from "../features/inbox/QuickAddDialog";
import WeddingSwitcher from "../features/weddings/WeddingSwitcher";
import { PRIMARY_NAV, SECONDARY_NAV, type NavItem } from "../lib/navigation";

const REFRESH_THRESHOLD = 72;

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return [
    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
    isActive
      ? "bg-stone-200/70 font-medium text-accent"
      : "text-stone-600 hover:bg-stone-100",
  ].join(" ");
}

function SidebarLink({ item }: { item: NavItem }) {
  const Icon = item.icon;
  return (
    <NavLink to={item.to} className={navLinkClass}>
      <Icon size={18} aria-hidden="true" />
      {item.label}
    </NavLink>
  );
}

export default function AppLayout() {
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const refreshingRef = useRef(false);
  const { refreshData } = useAppData();

  useEffect(() => {
    let startY: number | null = null;
    let distance = 0;

    function handleTouchStart(event: TouchEvent) {
      if (window.scrollY > 0 || event.touches.length !== 1 || refreshingRef.current) return;
      startY = event.touches[0].clientY;
      distance = 0;
    }

    function handleTouchMove(event: TouchEvent) {
      if (startY === null || event.touches.length !== 1) return;
      if (window.scrollY > 0) {
        startY = null;
        distance = 0;
        setPullDistance(0);
        return;
      }

      const nextDistance = event.touches[0].clientY - startY;
      if (nextDistance <= 0) return;
      if (event.cancelable) event.preventDefault();
      distance = Math.min(nextDistance, REFRESH_THRESHOLD + 20);
      setPullDistance(distance);
    }

    function handleTouchEnd() {
      const shouldRefresh = distance >= REFRESH_THRESHOLD && !refreshingRef.current;
      startY = null;
      distance = 0;
      setPullDistance(0);
      if (!shouldRefresh) return;

      refreshingRef.current = true;
      setRefreshing(true);
      void refreshData().finally(() => {
        refreshingRef.current = false;
        setRefreshing(false);
      });
    }

    function handleTouchCancel() {
      startY = null;
      distance = 0;
      setPullDistance(0);
    }

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchCancel, { passive: true });
    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchCancel);
    };
  }, [refreshData]);

  return (
    <div className="min-h-dvh">
      {(pullDistance > 0 || refreshing) && (
        <div
          role="status"
          className="fixed left-1/2 top-[4.25rem] z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-700 shadow-md md:hidden"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
          {refreshing
            ? "Aktualisiere …"
            : pullDistance >= REFRESH_THRESHOLD
              ? "Loslassen zum Aktualisieren"
              : "Zum Aktualisieren ziehen"}
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-stone-200 bg-white p-4 md:flex">
        <img src={banner} alt="Krau-Hochzeit" className="w-full" />
        <WeddingSwitcher className="mt-2 w-full" />
        <Button className="mt-4 w-full" onClick={() => setQuickAddOpen(true)}>
          <Plus size={16} aria-hidden="true" />
          Schnell erfassen
        </Button>
        <nav className="mt-6 flex flex-col gap-1" aria-label="Hauptnavigation">
          {PRIMARY_NAV.map((item) => (
            <SidebarLink key={item.to} item={item} />
          ))}
          <div className="my-3 border-t border-stone-200" />
          {SECONDARY_NAV.map((item) => (
            <SidebarLink key={item.to} item={item} />
          ))}
        </nav>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-stone-200 bg-white/95 px-3 py-3 backdrop-blur md:hidden">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <img src={banner} alt="Krau-Hochzeit" className="h-8 w-auto max-w-28 shrink-0 object-contain object-left" />
          <WeddingSwitcher className="min-w-0 max-w-20" />
        </div>
        <div className="flex shrink-0 gap-0.5">
          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                aria-label={item.label}
                className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100"
              >
                <Icon size={18} aria-hidden="true" />
              </NavLink>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-6 md:ml-60 md:px-8 md:pb-10 md:pt-10">
        <Outlet />
      </main>

      {/* Mobile quick add, sits above the bottom navigation */}
      <button
        type="button"
        aria-label="Schnell erfassen"
        onClick={() => setQuickAddOpen(true)}
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white shadow-lg md:hidden"
      >
        <Plus size={24} aria-hidden="true" />
      </button>

      {/* Mobile bottom navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-10 flex border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Hauptnavigation"
      >
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              aria-label={item.label}
              className={({ isActive }) =>
                [
                  "flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 py-2 text-center text-[10px] leading-tight sm:text-[11px]",
                  isActive ? "text-accent" : "text-stone-500",
                ].join(" ")
              }
            >
              <Icon size={20} aria-hidden="true" />
              {item.mobileLabel ?? item.label}
            </NavLink>
          );
        })}
      </nav>

      <QuickAddDialog open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
    </div>
  );
}
