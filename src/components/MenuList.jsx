import MenuItemCard from './MenuItemCard.jsx'
import { useCart } from '../hooks/useCart.js'

// MenuList gets addToCart from context instead of an onAdd prop.
function MenuList({ items, shopId }) {
  const { addToCart } = useCart()

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }

  return (
    <div className="grid">
      {items.map((item) => (
        <MenuItemCard key={item.id} item={item} onAdd={(item) => addToCart(item, shopId)} />
      ))}
    </div>
  )
}

export default MenuList
