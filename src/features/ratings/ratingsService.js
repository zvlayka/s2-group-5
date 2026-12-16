
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  setDoc,
  getFirestore,
  serverTimestamp,
} from 'firebase/firestore'

import { app } from '../../firebase.js'

const db = getFirestore(app)

const REVIEWS_COLLECTION = 'reviews'

export async function getReviewsByShop(shopId) {
  const q = query(
    collection(db, REVIEWS_COLLECTION),
    where('shopId', '==', shopId)
  )

  const snapshot = await getDocs(q)

  return snapshot.docs.map((review) => ({
    id: review.id,
    ...review.data(),
  }))
}

export async function hasReviewedOrder(orderId, shopId) {
  const reviewId = `${orderId}_${shopId}`
  const reviewRef = doc(db, REVIEWS_COLLECTION, reviewId)
  const snapshot = await getDoc(reviewRef)

  return snapshot.exists()
}

export async function createReview({
  orderId,
  shopId,
  userId,
  userName,
  rating,
  comment,
}) {
  const reviewId = `${orderId}_${shopId}`
  const reviewRef = doc(db, REVIEWS_COLLECTION, reviewId)

  const existingReview = await getDoc(reviewRef)

  if (existingReview.exists()) {
    throw new Error('You have already reviewed this shop.')
  }

  await setDoc(reviewRef, {
    orderId,
    shopId,
    userId,
    userName,
    rating,
    comment,
    createdAt: serverTimestamp(),
  })
}
