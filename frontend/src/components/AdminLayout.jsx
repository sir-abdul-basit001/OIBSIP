import { NavLink, Outlet, useNavigate } from "react-router-dom"
import {
  Boxes,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Pizza,
  Tags,
  Users,
  Store,
  UtensilsCrossed,
} from "lucide-react"

import { useAuth } from "../context/AuthContext"
import { APP_NAME } from "../utils/format"

const links = [
  {
    to: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/admin/pizzas",
    label: "Pizzas",
    icon: Pizza,
  },
  {
    to: "/admin/categories",
    label: "Categories",
    icon: Tags,
  },
  {
    to: "/admin/orders",
    label: "Orders",
    icon: ClipboardList,
  },
  {
    to: "/admin/users",
    label: "Users",
    icon: Users,
  },
  {
    to: "/admin/inventory",
    label: "Inventory",
    icon: Boxes,
  },
]

const navClass = ({ isActive }) =>
  [
    "group relative flex min-h-12 items-center gap-3 rounded-xl px-3",
    "border text-sm font-medium transition-all duration-200",
    isActive
      ? "border-[#b8f52a]/20 bg-[#b8f52a]/10 text-[#b8f52a]"
      : "border-transparent text-[#a3afa5] hover:bg-white/[0.05] hover:text-white",
  ].join(" ")

const mobileNavClass = ({ isActive }) =>
  [
    "flex h-11 flex-1 items-center justify-center rounded-full transition-all duration-200",
    isActive
      ? "bg-[#b8f52a] text-[#0d1510] shadow-lg shadow-[#b8f52a]/20"
      : "text-[#a3afa5] hover:bg-white/10 hover:text-white",
  ].join(" ")

export default function AdminLayout() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
    } finally {
      navigate("/admin/login", { replace: true })
    }
  }

  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "A"

  return (
    <div className="min-h-screen bg-[#0d1510] text-[#f5f5f4]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-4 left-4 z-50 hidden w-[255px] flex-col overflow-y-auto rounded-[26px] border border-white/[0.08] bg-gradient-to-b from-[#1d2b20] to-[#111b14] px-4 py-6 shadow-2xl shadow-black/30 md:flex">
        {/* Brand */}
        <div className="mb-9 flex items-center gap-3 px-1">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#b8f52a] text-[#0d1510] shadow-lg shadow-[#b8f52a]/20">
            <UtensilsCrossed size={21} />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-xl font-extrabold tracking-tight text-white">
              {APP_NAME}
            </h2>
            <span className="mt-1 block text-[9px] font-bold tracking-[0.18em] text-[#718075]">
              ADMIN WORKSPACE
            </span>
          </div>
        </div>

        {/* Navigation */}
        <div className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-[#718075]">
          MAIN MENU
        </div>

        <nav className="flex flex-col gap-2">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={navClass}>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full bg-[#b8f52a] shadow-[0_0_12px_rgba(184,245,42,0.7)]" />
                  )}

                  <span
                    className={[
                      "grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-all",
                      isActive
                        ? "bg-[#b8f52a] text-[#0d1510] shadow-lg shadow-[#b8f52a]/20"
                        : "bg-white/[0.04] text-[#a3afa5] group-hover:bg-white/[0.08] group-hover:text-white",
                    ].join(" ")}
                  >
                    <Icon size={18} />
                  </span>

                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User and actions */}
        <div className="mt-auto border-t border-white/[0.08] pt-5">
          <div className="mb-4 flex min-w-0 items-center gap-3 px-1">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#b8f52a] text-sm font-extrabold text-[#0d1510]">
              {initial}
            </div>

            <div className="flex min-w-0 flex-col gap-1">
              <strong className="truncate text-xs font-semibold text-white">
                {user?.name || "Administrator"}
              </strong>
              <span className="text-[10px] text-[#718075]">Administrator</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-semibold text-[#a3afa5] transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={17} />
            <span>Sign out</span>
          </button>

          <NavLink
            to="/"
            className="mt-1 flex min-h-11 items-center gap-3 rounded-xl px-3 text-xs font-semibold text-[#a3afa5] transition hover:bg-white/[0.05] hover:text-white"
          >
            <Store size={17} />
            <span>View store</span>
          </NavLink>
        </div>
      </aside>

      {/* Main dashboard content */}
      <main className="min-h-screen min-w-0 md:ml-[295px]">
        <div className="min-h-screen px-4 py-5 pb-28 sm:px-6 md:px-7 md:py-7 md:pb-7">
          <Outlet />
        </div>
      </main>

      {/* Mobile navigation */}
      <nav
        aria-label="Admin navigation"
        className="fixed bottom-[calc(16px+env(safe-area-inset-bottom))] left-1/2 z-[100] flex w-[min(94%,410px)] -translate-x-1/2 items-center justify-between gap-1 rounded-full border border-white/10 bg-[#17231a]/95 p-2 shadow-2xl shadow-black/40 backdrop-blur-xl md:hidden"
      >
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={label}
            aria-label={label}
            className={mobileNavClass}
          >
            <Icon size={19} />
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
