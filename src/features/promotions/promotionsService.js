// Feature: promotions
// Owner: 2410152

import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  getFirestore,
} from "firebase/firestore";
import { app } from "../../firebase.js";

const db = getFirestore(app);
const PROMOS_COL = "promotions";

export async function getPromotionsByShop(shopId) {
  const q = query(collection(db, PROMOS_COL), where("shopId", "==", shopId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function createPromotion(shopId, promoData) {
  const normalizedCode = promoData.code.trim().toUpperCase();

  // Check if this shop already has an active promo with the same code
  const existingQuery = query(
    collection(db, PROMOS_COL),
    where("shopId", "==", shopId),
    where("code", "==", normalizedCode)
  );
  const existingSnap = await getDocs(existingQuery);
  if (!existingSnap.empty) {
    throw new Error(`Promo code "${normalizedCode}" already exists for this shop.`);
  }

  return addDoc(collection(db, PROMOS_COL), {
    shopId,
    title: promoData.title.trim(),
    code: normalizedCode,
    discountPercent: Number(promoData.discountPercent),
    active: promoData.active !== false,
    createdAt: serverTimestamp(),
  });
}

export async function togglePromotionStatus(promoId, currentActive) {
  return updateDoc(doc(db, PROMOS_COL, promoId), {
    active: !currentActive,
  });
}

export async function deletePromotion(promoId) {
  return deleteDoc(doc(db, PROMOS_COL, promoId));
}