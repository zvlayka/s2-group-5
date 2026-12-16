
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

// CartProvider owns the cart and orders.
export function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage('campuseats-cart', [])
  const [orders, setOrders] = useLocalStorage('campuseats-orders', [])

  function addToCart(item, shopId) {
  setCart((prev) => {
    const existing = prev.find(
      (line) => line.item.id === item.id && line.shopId === shopId
    )

    if (existing) {
      return prev.map((line) =>
        line.item.id === item.id && line.shopId === shopId
          ? { ...line, qty: line.qty + 1 }
          : line
      )
    }

    return [...prev, { item, qty: 1, shopId }]
  })
}

  function changeQty(itemId, delta) {
    setCart((prev) =>
      prev
        .map((line) =>
          line.item.id === itemId
            ? { ...line, qty: line.qty + delta }
            : line
        )
        .filter((line) => line.qty > 0)
    )
  }

  function removeFromCart(itemId) {
    setCart((prev) => prev.filter((line) => line.item.id !== itemId))
  }

  // Create a new order with pending status.
  function placeOrder(details) {
  const order = {
    id: `ord-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...details,
    status: 'pending',
    lines: cart,
    shopIds: [...new Set(cart.map((line) => line.shopId).filter(Boolean))],
    total: cart.reduce(
      (sum, line) => sum + line.item.price * line.qty,
      0
    ),
  }

  setOrders((prev) => [order, ...prev])
  setCart([])

  return order
}

  // Update an order's status.
  function updateOrderStatus(orderId, newStatus) {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, status: newStatus }
          : order
      )
    )
  }

  const count = cart.reduce((sum, line) => sum + line.qty, 0)

  const total = cart.reduce(
    (sum, line) => sum + line.item.price * line.qty,
    0
  )

  const value = {
    cart,
    orders,
    count,
    total,
    addToCart,
    changeQty,
    removeFromCart,
    placeOrder,
    updateOrderStatus,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}
