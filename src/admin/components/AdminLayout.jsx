import { useState } from "react";
import { NavLink, Outlet } from "react-router";
import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Layers,
  Users,
  X,
} from "lucide-react";
import logo from "../../assets/mediclogo2.svg";
import { adminPath } from "../config";
import { useAdminAuth } from "../auth/adminAuthContext";
import { profileName } from "../lib/format";

const NAV = [
  { to: adminPath(), label: "Overview", icon: LayoutDashboard, end: true },
  { to: adminPath("users"), label: "Users", icon: Users },
  { to: adminPath("appointments"), label: "Appointments", icon: CalendarDays },
  { to: adminPath("transactions"), label: "Transactions", icon: CreditCard },
  { to: adminPath("subscriptions"), label: "Subscriptions", icon: Layers },
  { to: adminPath("reviews"), label: "Reviews", icon: MessageSquareText },
];

function SidebarContent({ onNavigate }) {
  const { admin, logout } = useAdminAuth();
  const name = admin?.profile ? profileName(admin.profile) : null;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-5 py-5">
        <img src={logo} alt="MedicPadi" className="h-8 w-auto" />
        <span className="rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
          Admin
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-white"
                  : "text-[#3A3A4A] hover:bg-[#f0f2f8] hover:text-primary"
              }`
            }
          >
            <item.icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[#E6E6EF] p-4">
        <div className="mb-3 min-w-0">
          {name && name !== "—" && (
            <p className="truncate text-sm font-medium text-[#121212]">{name}</p>
          )}
          <p className="truncate text-xs text-[#5B5B6B]">{admin?.email}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className="min-h-screen bg-[#f8f9fc] font-roboto">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-[#E6E6EF] bg-white lg:block">
        <SidebarContent />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={closeDrawer} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">
            <button
              type="button"
              onClick={closeDrawer}
              className="absolute right-3 top-5 rounded-md p-1 text-[#5B5B6B] hover:bg-[#f0f2f8]"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={closeDrawer} />
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[#E6E6EF] bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-md p-1.5 text-[#3A3A4A] hover:bg-[#f0f2f8]"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <img src={logo} alt="MedicPadi" className="h-7 w-auto" />
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
