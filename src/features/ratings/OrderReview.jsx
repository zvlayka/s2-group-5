import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import ReviewForm from './ReviewForm.jsx'
import {
  createReview,
  hasReviewedOrder,
} from './ratingsService.js'

function OrderReview({ orderId, shopId }) {
  const { user } = useAuth()

  const [alreadyReviewed, setAlreadyReviewed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    async function checkReview() {
      try {
        const result = await hasReviewedOrder(orderId, shopId)
        setAlreadyReviewed(result)
      } catch (err) {
        setError('Could not check your review status.')
      } finally {
        setLoading(false)
      }
    }

    checkReview()
  }, [orderId, shopId])

  async function handleSubmit(review) {
    if (!user) {
      setError('Please log in before submitting a review.')
      return
    }

    try {
      setError('')

      await createReview({
        orderId,
        shopId,
        userId: user.uid,
        userName: user.displayName || 'Student',
        rating: review.rating,
        comment: review.comment,
      })

      setAlreadyReviewed(true)
      setSuccess(true)
    } catch (err) {
      setError(err.message || 'Could not submit your review.')
    }
  }

  if (loading) return <p className="muted">Checking review status...</p>

  if (alreadyReviewed) {
    return <p className="muted">You have already reviewed this shop for this order.</p>
  }

  return (
    <div className="order-review">
      {success ? (
        <p>Your review has been submitted successfully!</p>
      ) : (
        <ReviewForm onSubmit={handleSubmit} />
      )}

      {error && <p className="field-error">{error}</p>}
    </div>
  )
}

export default OrderReview