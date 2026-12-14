import { NavLink, useNavigate } from "react-router-dom"
import {
  LayoutDashboard,
  Pizza,
  Tags,
  ShoppingBag,
  Users,
  Package,
  Store,
  LogOut,
  UtensilsCrossed,
} from "lucide-react"

import { useAuth } from "../context/AuthContext"

const navigation = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
  { label: "Pizzas", path: "/admin/pizzas", icon: Pizza },
  { label: "Categories", path: "/admin/categories", icon: Tags },
  { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
  { label: "Users", path: "/admin/users", icon: Users },
  { label: "Inventory", path: "/admin/inventory", icon: Package },
]

export default function AdminSidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate("/admin/login")
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col border-r border-white/[0.08] bg-[#0d1510] px-5 py-6 md:flex">
        <div className="mb-10 flex items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#b8f52a] to-[#9ed91c] text-[#17200f] shadow-lg shadow-[#b8f52a]/10">
            <UtensilsCrossed size={23} />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white">
              PizzaGo
            </h2>
            <span className="mt-1 block text-[9px] font-bold tracking-[2px] text-[#849187]">
              ADMIN WORKSPACE
            </span>
          </div>
        </div>

        <p className="mb-4 px-3 text-[10px] font-extrabold tracking-[1.8px] text-[#718075]">
          MAIN MENU
        </p>

        <nav className="flex flex-col gap-2">
          {navigation.map(({ label, path, icon: Icon, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-xl border px-3 text-[13px] font-semibold transition-all duration-200 ${
                  isActive
                    ? "border-[#b8f52a]/20 bg-[#b8f52a]/10 text-[#b8f52a] shadow-[inset_3px_0_#b8f52a]"
                    : "border-transparent text-[#a3afa5] hover:bg-white/[0.045] hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                      isActive
                        ? "bg-[#b8f52a] text-[#17200f]"
                        : "bg-white/[0.045] text-[#89968c]"
                    }`}
                  >
                    <Icon size={19} />
                  </span>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-white/[0.08] pt-5">
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.035] p-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#b8f52a] to-[#9ed91c] text-base font-extrabold text-[#17200f]">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="flex min-w-0 flex-col gap-1">
              <strong className="truncate text-xs font-bold text-white">
                {user?.name || "Administrator"}
              </strong>
              <span className="text-[11px] text-[#849187]">Administrator</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-xs font-semibold text-[#a3afa5] transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={18} />
            Sign out
          </button>

          <a
            href="/"
            className="mt-1 flex min-h-11 items-center gap-3 rounded-xl px-3 text-xs font-semibold text-[#a3afa5] transition hover:bg-[#b8f52a]/10 hover:text-[#b8f52a]"
          >
            <Store size={18} />
            View website
          </a>
        </div>
      </aside>

      <nav className="fixed bottom-3 left-3 right-3 z-50 flex items-center justify-around gap-1 rounded-2xl border border-white/10 bg-[#0d1510]/95 p-2 shadow-xl backdrop-blur-xl md:hidden">
        {navigation.map(({ label, path, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            aria-label={label}
            title={label}
            className={({ isActive }) =>
              `grid h-11 flex-1 place-items-center rounded-xl transition ${
                isActive
                  ? "bg-[#b8f52a]/10 text-[#b8f52a]"
                  : "text-[#a3afa5] hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <Icon size={20} />
          </NavLink>
        ))}
      </nav>
    </>
  )
}
