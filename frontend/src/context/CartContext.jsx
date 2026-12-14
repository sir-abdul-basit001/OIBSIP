import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import axios from "axios"

const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

const readCart = () => {
  try {
    return JSON.parse(localStorage.getItem("cart")) || []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)
  const [deliveryFee, setDeliveryFee] = useState(null)
  const [issues, setIssues] = useState({}) // pizzaId -> problem text
  const itemsRef = useRef(items)
  itemsRef.current = items

  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(items))
    } catch {
      /* storage unavailable */
    }
  }, [items])

  useEffect(() => {
    axios
      .get("/config")
      .then((r) => setDeliveryFee(r.data.data.deliveryFee))
      .catch(() => setDeliveryFee(null))
  }, [])

  // Re-checks prices, availability and stock against the server. Returns how many items were removed.
  const refresh = useCallback(async () => {
    const snapshot = itemsRef.current
    if (snapshot.length === 0) {
      setIssues({})
      return 0
    }
    const results = await Promise.all(
      snapshot.map((i) =>
        axios
          .get(`/pizzas/${i.pizza}`)
          .then((r) => ({ id: i.pizza, pizza: r.data.data }))
          .catch((e) => ({ id: i.pizza, gone: e.response?.status === 404 })),
      ),
    )
    const gone = results.filter((r) => r.gone).map((r) => r.id)
    setItems((prev) =>
      prev
        .filter((i) => !gone.includes(i.pizza))
        .map((i) => {
          const r = results.find((x) => x.id === i.pizza)
          return r?.pizza
            ? {
                ...i,
                name: r.pizza.name,
                price: r.pizza.price,
                image: r.pizza.image,
              }
            : i
        }),
    )
    const next = {}
    results.forEach((r) => {
      if (!r.pizza) return
      const qty = snapshot.find((i) => i.pizza === r.id).quantity
      if (!r.pizza.isAvailable) next[r.id] = "No longer available"
      else if (r.pizza.stock < qty)
        next[r.id] =
          r.pizza.stock <= 0 ? "Out of stock" : `Only ${r.pizza.stock} left`
    })
    setIssues(next)
    return gone.length
  }, [])

  const add = (pizza, qty = 1) =>
    setItems((prev) => {
      const found = prev.find((i) => i.pizza === pizza._id)
      if (found)
        return prev.map((i) =>
          i.pizza === pizza._id
            ? { ...i, quantity: Math.min(20, i.quantity + qty) }
            : i,
        )
      return [
        ...prev,
        {
          pizza: pizza._id,
          name: pizza.name,
          price: pizza.price,
          image: pizza.image,
          quantity: Math.min(20, qty),
        },
      ]
    })
  const setQty = (id, q) =>
    setItems((prev) =>
      prev.map((i) =>
        i.pizza === id ? { ...i, quantity: Math.max(1, Math.min(20, q)) } : i,
      ),
    )
  const remove = (id) => setItems((prev) => prev.filter((i) => i.pizza !== id))
  const clear = () => setItems([])

  const count = items.reduce((s, i) => s + i.quantity, 0)
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        add,
        setQty,
        remove,
        clear,
        count,
        subtotal,
        deliveryFee,
        issues,
        refresh,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
