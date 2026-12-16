import { useEffect, useState } from 'react'
import { getReviewsByShop } from './ratingsService.js'

export function useRatings(shopId) {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadReviews() {
      try {
        setLoading(true)
        setError('')

        const data = await getReviewsByShop(shopId)
        setReviews(data)
      } catch (err) {
        setError(err.message || 'Could not load reviews.')
      } finally {
        setLoading(false)
      }
    }

    if (shopId) {
      loadReviews()
    }
  }, [shopId])

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((total, review) => total + review.rating, 0) /
        reviews.length
      : 0

  return {
    reviews,
    loading,
    error,
    averageRating,
  }
}