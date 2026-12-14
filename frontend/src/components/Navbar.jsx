import { useState } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import {
  LogOut,
  Menu as MenuIcon,
  Pizza,
  ShoppingCart,
  X,
  UserRound,
} from "lucide-react"

import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import { APP_NAME } from "../utils/format"

export default function Navbar() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const close = () => setOpen(false)

  const handleLogout = async () => {
    close()

    try {
      await logout()
    } finally {
      navigate("/", { replace: true })
    }
  }

  const linkClass = ({ isActive }) =>
    [
      "rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200",
      isActive
        ? "bg-[#b8f52a] !text-[#0d1510]"
        : "text-[#a3afa5] hover:bg-white/[0.06] hover:text-white",
    ].join(" ")

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0d1510]/95 shadow-lg shadow-black/10 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={close}
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#b8f52a] !text-[#0d1510] shadow-lg shadow-[#b8f52a]/20 transition-transform duration-200 hover:rotate-6">
            <Pizza size={24} strokeWidth={2.3} />
          </span>

          <span className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            {APP_NAME}
            <span className="text-[#b8f52a]">.</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/menu" className={linkClass}>
            Menu
          </NavLink>

          {user && (
            <NavLink to="/orders" className={linkClass}>
              My Orders
            </NavLink>
          )}

          {user && (
            <NavLink to="/profile" className={linkClass}>
              Profile
            </NavLink>
          )}

          {user?.role === "admin" && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/cart"
            onClick={close}
            aria-label={`Shopping cart, ${count} items`}
            className="relative grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-[#17231a] text-[#f5f5f4] transition-all duration-200 hover:border-[#b8f52a]/40 hover:bg-[#1d2b20] hover:text-[#b8f52a]"
          >
            <ShoppingCart size={21} strokeWidth={2} />

            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#b8f52a] px-1 text-[10px] font-extrabold !text-[#0d1510] shadow-sm">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#17231a] px-5 py-2.5 text-sm font-bold text-[#a3afa5] transition-all duration-200 hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 md:inline-flex"
            >
              <LogOut size={16} />
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="hidden items-center justify-center rounded-full bg-[#b8f52a] px-6 py-2.5 text-sm font-extrabold !text-[#0d1510] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#9ed91c] hover:!text-[#0d1510] hover:shadow-md md:inline-flex"
            >
              Login
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((previous) => !previous)}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-[#17231a] text-[#f5f5f4] transition-all duration-200 hover:border-[#b8f52a]/40 hover:text-[#b8f52a] md:hidden"
          >
            {open ? <X size={21} /> : <MenuIcon size={21} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-[#111b14] px-4 py-4 shadow-xl md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-2">
            <NavLink to="/menu" className={linkClass} onClick={close}>
              Menu
            </NavLink>

            {user && (
              <NavLink to="/orders" className={linkClass} onClick={close}>
                My Orders
              </NavLink>
            )}

            {user && (
              <NavLink to="/profile" className={linkClass} onClick={close}>
                <span className="inline-flex items-center gap-2">
                  <UserRound size={16} />
                  Profile
                </span>
              </NavLink>
            )}

            {user?.role === "admin" && (
              <NavLink to="/admin" className={linkClass} onClick={close}>
                Admin Dashboard
              </NavLink>
            )}

            <div className="my-2 border-t border-white/10" />

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-full px-4 py-3 text-left text-sm font-bold text-red-400 transition hover:bg-red-500/10"
              >
                <LogOut size={17} />
                Logout
              </button>
            ) : (
              <NavLink
                to="/login"
                onClick={close}
                className="flex items-center justify-center rounded-full bg-[#b8f52a] px-5 py-3 text-sm font-extrabold !text-[#0d1510] transition hover:bg-[#9ed91c] hover:!text-[#0d1510]"
              >
                Login
              </NavLink>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
