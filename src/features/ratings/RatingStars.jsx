
import { useState } from 'react'

function RatingStars({ rating, onChange }) {
  return (
    <div className="rating-stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '2rem',
            color: star <= rating ? '#f5b301' : '#ccc',
          }}
          aria-label={`Rate ${star} out of 5 stars`}
        >
          ★
        </button>
      ))}
    </div>
  )
}

export default RatingStars
