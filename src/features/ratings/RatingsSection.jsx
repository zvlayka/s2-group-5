import { useRatings } from './useRatings.js'

function RatingsSection({ shopId }) {
  const { reviews, loading, error, averageRating } = useRatings(shopId)

  return (
    <section className="ratings-section">
      <h2 className="section-title">Ratings and Reviews</h2>

      {loading && <p className="muted">Loading reviews...</p>}

      {error && <p className="field-error">{error}</p>}

      {!loading && !error && (
        <>
          <div className="rating-summary">
            <h3>
              {averageRating.toFixed(1)} / 5 ★
            </h3>
            <p className="muted">
              Based on {reviews.length} review(s)
            </p>
          </div>

          {reviews.length === 0 ? (
            <p className="muted">No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((review) => (
              <article className="card review-card" key={review.id}>
                <h3>{review.userName || 'Student'}</h3>

                <p className="review-rating">
                  {'★'.repeat(review.rating)}
                  {'☆'.repeat(5 - review.rating)}
                </p>

                <p>{review.comment}</p>
              </article>
            ))
          )}
        </>
      )}
    </section>
  )
}

export default RatingsSection