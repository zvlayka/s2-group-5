// Feature: promotions
// Owner: 2410152

import { useEffect, useState } from "react";
import {
  getPromotionsByShop,
  createPromotion,
  togglePromotionStatus,
  deletePromotion,
} from "./promotionsService";

export default function PromotionsSection({ shopId, isOwner }) {
  const [promos, setPromos] = useState([]);
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(10);
  const [active, setActive] = useState(true);
  const [error, setError] = useState("");

  async function loadPromos() {
    if (!shopId) return;
    try {
      setError("");
      const data = await getPromotionsByShop(shopId);
      setPromos(data);
    } catch (err) {
      console.error("Failed to load promotions:", err);
      setError("Unable to load discounts right now.");
    }
  }

  useEffect(() => {
    loadPromos();
  }, [shopId, isOwner]);

  async function handleAddDiscount(e) {
    e.preventDefault();
    if (!title.trim() || !code.trim()) return;

    const clampedDiscount = Math.min(
      100,
      Math.max(1, Number(discountPercent) || 10)
    );

    try {
      setError("");
      await createPromotion(shopId, {
        title: title.trim(),
        code: code.trim().toUpperCase(),
        discountPercent: clampedDiscount,
        active,
      });
      setTitle("");
      setCode("");
      setDiscountPercent(10);
      setActive(true);
      await loadPromos();
    } catch (err) {
      console.error("Failed to create discount:", err);
      setError("Could not save discount. Make sure you own this shop.");
    }
  }

  async function handleToggle(promo) {
    try {
      setError("");
      await togglePromotionStatus(promo.id, promo.active);
      await loadPromos();
    } catch (err) {
      console.error("Failed to update discount status:", err);
      setError("Could not update discount status.");
    }
  }

  async function handleDelete(promoId) {
    try {
      setError("");
      await deletePromotion(promoId);
      await loadPromos();
    } catch (err) {
      console.error("Failed to delete discount:", err);
      setError("Could not delete discount.");
    }
  }

  const visiblePromos = isOwner ? promos : promos.filter((p) => p.active);

  return (
    <section className="promotions-section">
      <h3>Shop Discounts</h3>

      {error && <p className="error-text">{error}</p>}

      {isOwner && (
        <form onSubmit={handleAddDiscount} className="discount-form">
          <label>
            Discount Label
            <input
              type="text"
              placeholder="e.g., Lunch Combo Discount"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>

          <label>
            Discount Code
            <input
              type="text"
              placeholder="e.g., KAFE10"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              required
            />
          </label>

          <label>
            Discount (%)
            <input
              type="number"
              min="1"
              max="100"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              required
            />
          </label>

          <label className="discount-active-toggle">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            Active immediately
          </label>

          <button type="submit">Save Discount</button>
        </form>
      )}

      {visiblePromos.length === 0 ? (
        <p>
          {isOwner
            ? "No discounts set up yet. Use the form above to add one."
            : "No active discounts for this shop."}
        </p>
      ) : (
        <ul>
          {visiblePromos.map((promo) => (
            <li key={promo.id}>
              <strong>{promo.title}</strong> — <code>{promo.code}</code> (
              {promo.discountPercent}% off)
              {isOwner && (
                <>
                  <button type="button" onClick={() => handleToggle(promo)}>
                    {promo.active ? "Deactivate" : "Activate"}
                  </button>
                  <button type="button" onClick={() => handleDelete(promo.id)}>
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}