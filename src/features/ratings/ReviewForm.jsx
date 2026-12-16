
import { useState } from 'react'
import RatingStars from './RatingStars.jsx'

function ReviewForm({ onSubmit }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    if (rating === 0) {
      setError('Please select a star rating.')
      return
    }

    if (!comment.trim()) {
      setError('Please write a review.')
      return
    }

    onSubmit({
      rating,
      comment: comment.trim(),
    })

    setRating(0)
    setComment('')
    setError('')
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h3>Write a Review</h3>

      <label>Your Rating</label>
      <RatingStars rating={rating} onChange={setRating} />

      <label htmlFor="review-comment">Your Review</label>
      <textarea
        id="review-comment"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Share your experience..."
        rows="4"
      />

      {error && <p className="field-error">{error}</p>}

      <button type="submit" className="btn">
        Submit Review
      </button>
    </form>
  )
}

export default ReviewForm
