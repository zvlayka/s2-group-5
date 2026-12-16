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
  const [error, setError] = useState("");

  async function loadPromos() {
    if (!shopId) return;
    try {
      setError("");
      const data = await getPromotionsByShop(shopId);
      setPromos(data);
    } catch (err) {
      console.error("Failed to load promotions:", err);
      setError("Unable to load promotions right now.");
    }
  }

  useEffect(() => {
    loadPromos();
  }, [shopId]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim() || !code.trim()) return;
    try {
      setError("");
      await createPromotion(shopId, {
        title: title.trim(),
        code: code.trim().toUpperCase(),
        discountPercent: Number(discountPercent),
      });
      setTitle("");
      setCode("");
      setDiscountPercent(10);
      loadPromos();
    } catch (err) {
      console.error("Failed to create promotion:", err);
      setError("Could not add promotion. Make sure you own this shop.");
    }
  }

  const visiblePromos = isOwner ? promos : promos.filter((p) => p.active);

  return (
    <section className="promotions-section">
      <h3>Shop Promotions</h3>

      {error && <p className="error-text">{error}</p>}

      {isOwner && (
        <form onSubmit={handleAdd}>
          <input
            type="text"
            placeholder="Promo title (e.g., 10% Off Nasi Lemak)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Code (e.g., SAVE10)"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            required
          />
          <input
            type="number"
            min="1"
            max="100"
            value={discountPercent}
            onChange={(e) => setDiscountPercent(e.target.value)}
            required
          />
          <button type="submit">Add Promotion</button>
        </form>
      )}

      {visiblePromos.length === 0 ? (
        <p>No active promotions for this shop.</p>
      ) : (
        <ul>
          {visiblePromos.map((promo) => (
            <li key={promo.id}>
              <strong>{promo.title}</strong> — Code: <code>{promo.code}</code> ({promo.discountPercent}% off)
              {isOwner && (
                <>
                  <button
                    type="button"
                    onClick={() => togglePromotionStatus(promo.id, promo.active).then(loadPromos)}
                  >
                    {promo.active ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePromotion(promo.id).then(loadPromos)}
                  >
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