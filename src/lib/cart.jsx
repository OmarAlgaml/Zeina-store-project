import { createContext, useContext, useEffect, useState, useCallback } from 'react'

const CartContext = createContext(null)
const KEY = 'cart_v1'
const UUID = /^[0-9a-f-]{36}$/i

function readCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return raw
      .filter((i) => i && UUID.test(i.product_id) && Number.isInteger(i.quantity))
      .map((i) => ({ product_id: i.product_id, quantity: Math.min(Math.max(i.quantity, 1), 20) }))
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* storage unavailable */ }
  }, [items])

  const add = useCallback((product_id, quantity = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.product_id === product_id)
      if (found) return prev.map((i) => i.product_id === product_id ? { ...i, quantity: Math.min(i.quantity + quantity, 20) } : i)
      return [...prev, { product_id, quantity: Math.min(quantity, 20) }]
    })
  }, [])

  const setQty = useCallback((product_id, quantity) => {
    setItems((prev) => prev.map((i) => i.product_id === product_id ? { ...i, quantity: Math.min(Math.max(quantity, 1), 20) } : i))
  }, [])

  const remove = useCallback((product_id) => setItems((prev) => prev.filter((i) => i.product_id !== product_id)), [])
  const removeMany = useCallback((ids) => setItems((prev) => prev.filter((i) => !ids.includes(i.product_id))), [])
  const clear = useCallback(() => setItems([]), [])
  const count = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, removeMany, clear, count }}>
      {children}
    </CartContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext)
}
