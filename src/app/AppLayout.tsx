import { NavLink, Outlet } from "react-router";
import { PRIMARY_NAV, SECONDARY_NAV, type NavItem } from "../lib/navigation";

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
  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-stone-200 bg-white p-4 md:flex">
        <div className="px-3 py-2 font-serif text-xl">Hochzeitsplaner</div>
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
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <span className="font-serif text-lg">Hochzeitsplaner</span>
        <div className="flex gap-1">
          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                aria-label={item.label}
                className="rounded-lg p-2 text-stone-600 hover:bg-stone-100"
              >
                <Icon size={20} aria-hidden="true" />
              </NavLink>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 md:ml-60 md:px-8 md:pb-10 md:pt-10">
        <Outlet />
      </main>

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
              className={({ isActive }) =>
                [
                  "flex flex-1 flex-col items-center gap-1 py-2 text-[11px]",
                  isActive ? "text-accent" : "text-stone-500",
                ].join(" ")
              }
            >
              <Icon size={20} aria-hidden="true" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
