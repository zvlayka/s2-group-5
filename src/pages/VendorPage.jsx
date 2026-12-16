import { Link, useParams } from 'react-router'
import { useVendors } from '../hooks/useVendors.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
// Feature: Queue estimator - owner 2418986
import QueueEstimator from '../features/queue-estimator/QueueEstimator.jsx'
import { useIsShopOwner } from '../features/queue-estimator/useQueue.js'
// Feature: promotions - owner 2410152
import PromotionsSection from '../features/promotions/PromotionsSection.jsx'
import RatingsSection from '../features/ratings/RatingsSection.jsx'

// The :id part of /vendor/:id arrives through useParams().
function VendorPage() {
  const { id } = useParams()
  const { vendors, loading, error, reload } = useVendors()
  const { isOwner } = useIsShopOwner(id)
  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  const vendor = vendors.find((v) => v.id === id)
  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>
        <p className="muted">There is no vendor called &ldquo;{id}&rdquo;. <Link to="/">Back to vendors</Link></p>
      </section>
    )
  }

  return (
    <section>
      <p><Link to="/">&larr; All vendors</Link></p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">{vendor.location} · {vendor.openHours}</p>
      <QueueEstimator shopId={vendor.id} />
      <PromotionsSection shopId={vendor.id} isOwner={isOwner} />
      <MenuList items={vendor.menu} />
      <RatingsSection shopId={vendor.id} />
    </section>
  )
}

export default VendorPage