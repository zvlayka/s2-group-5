
import { Link } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import OrderReview from '../features/ratings/OrderReview.jsx'

function OrdersPage() {
  const { orders, updateOrderStatus } = useCart()

  if (orders.length === 0) {
    return (
      <section>
        <h2 className="section-title">My orders</h2>
        <p className="muted">
          No orders yet. <Link to="/">Browse vendors</Link>
        </p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My orders</h2>

      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card">
            <p className="cart-name">
              Pickup {order.pickupTime} · Mahallah {order.mahallah}
            </p>

            <p className="muted">
              {order.lines.map((l) =>
                `${l.qty}× ${l.item.name}`
              ).join(', ')}
            </p>

            <p className="price">
              RM {order.total.toFixed(2)}
            </p>

            <p>
              Status: <strong>{order.status || 'pending'}</strong>
            </p>

            {order.status !== 'collected' && (
              <button
                className="btn"
                onClick={() =>
                  updateOrderStatus(order.id, 'collected')
                }
              >
                Mark as Collected
              </button>
            )}

            {order.status === 'collected' && (
              <p className="muted">
                Your order has been collected!
              </p>
            )}

            {order.status === 'collected' && (
              <section>
              <h3>Rate Your Experience</h3>

              {order.shopIds?.length > 0 ? (
                order.shopIds.map((shopId) => (
                  <OrderReview
                    key={`${order.id}_${shopId}`}
                    orderId={order.id}
                    shopId={shopId}
                  />
                ))
              ) : (
                <p className="muted">
                  Shop information is unavailable for this order.
                </p>
              )}
            </section>
          )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default OrdersPage
