// Feature: Queue estimator - owner 2418986
// Reads and writes queue/{shopId} in Firestore.
// Each document stores the shopId, so this works for every shop.
import { getFirestore, doc, onSnapshot, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { app } from '../../firebase.js'

export const db = getFirestore(app)

// Listen to one shop's queue. Calls onData(null) if the vendor has not set it yet.
export function watchQueue(shopId, onData, onError) {
  return onSnapshot(
    doc(db, 'queue', shopId),
    (snap) => onData(snap.exists() ? snap.data() : null),
    onError
  )
}

// Only the shop's vendor can do this (see firestore.rules).
export function saveQueue(shopId, prepMinutes, openOrders, uid) {
  return setDoc(doc(db, 'queue', shopId), {
    shopId,
    prepMinutes,
    openOrders,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  })
}

// Who owns this shop? Read from vendors/{shopId}.ownerUid.
export async function getShopOwner(shopId) {
  const snap = await getDoc(doc(db, 'vendors', shopId))
  return snap.exists() ? snap.data().ownerUid ?? null : null
}

// Waiting time = minutes per order x (orders ahead + your order).
export function estimateMinutes(queue) {
  if (!queue) return null
  return queue.prepMinutes * (queue.openOrders + 1)
}
