import { NavLink } from "react-router-dom"
import {
  ClipboardList,
  Home,
  ShoppingCart,
  User,
  UtensilsCrossed,
} from "lucide-react"

import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"

export default function BottomNav() {
  const { user } = useAuth()
  const { items } = useCart()

  const count = items.reduce((total, i) => total + i.quantity, 0)

  const links = [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/menu", label: "Menu", icon: UtensilsCrossed },
    { to: "/cart", label: "Cart", icon: ShoppingCart, count },
    { to: "/orders", label: "Orders", icon: ClipboardList },
    {
      to: user ? "/profile" : "/login",
      label: user ? "Profile" : "Log in",
      icon: User,
    },
  ]

  return (
    <nav className="bottom-nav" aria-label="Main">
      {links.map(({ to, label, icon: Icon, end, count }) => (
        <NavLink key={to} to={to} end={end} aria-label={label}>
          {({ isActive }) => (
            <>
              <Icon className="h-5 w-5" />
              {isActive && <span>{label}</span>}
              {count > 0 && <span className="nav-count">{count}</span>}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
