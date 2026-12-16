// Feature: promotions
// Owner: 2410152

import { useEffect, useState } from "react";
import {
  getPromotionsByShop,
  createPromotion,
  togglePromotionStatus,
  deletePromotion,
} from "./promotionsService";

export default function PromotionsSection({ shopId, isOwner = false }) {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(10);
  const [active, setActive] = useState(true);

  async function loadPromotions() {
    if (!shopId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const items = await getPromotionsByShop(shopId);
      setPromos(items);
    } catch (err) {
      console.error("Failed to load promotions:", err);
      setError("Unable to load discounts right now.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPromotions();
  }, [shopId, isOwner]);

  async function handleAddDiscount(e) {
    e.preventDefault();
    if (!isOwner || !shopId || !title.trim() || !code.trim()) return;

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
      await loadPromotions();
    } catch (err) {
      console.error("Failed to create discount:", err);
      setError("Could not save discount. Make sure you own this shop.");
    }
  }

  async function handleToggle(promo) {
    if (!isOwner) return;
    try {
      setError("");
      await togglePromotionStatus(promo.id, promo.active);
      await loadPromotions();
    } catch (err) {
      console.error("Failed to update discount status:", err);
      setError("Could not update discount status.");
    }
  }

  async function handleDelete(promoId) {
    if (!isOwner) return;
    try {
      setError("");
      await deletePromotion(promoId);
      await loadPromotions();
    } catch (err) {
      console.error("Failed to delete discount:", err);
      setError("Could not delete discount.");
    }
  }

  const visiblePromos = isOwner ? promos : promos.filter((p) => p.active);

  return (
    <section
      className="promotions-section"
      style={{
        border: "1px solid #e2e8f0",
        borderRadius: "10px",
        padding: "18px",
        marginTop: "16px",
        backgroundColor: "#ffffff",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingBottom: "12px",
          marginBottom: "14px",
          borderBottom: "1px solid #f1f5f9",
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 600, color: "#0f172a" }}>
            Shop Discounts
          </h3>
          <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#64748b" }}>
            Available promo codes and percentage discounts
          </p>
        </div>
        <span
          style={{
            backgroundColor: "#f1f5f9",
            color: "#334155",
            borderRadius: "999px",
            padding: "4px 10px",
            fontSize: "12px",
            fontWeight: 500,
          }}
        >
          {visiblePromos.length} {visiblePromos.length === 1 ? "discount" : "discounts"}
        </span>
      </div>

      {error && (
        <p
          className="error-text"
          style={{
            border: "1px solid #fecaca",
            backgroundColor: "#fef2f2",
            color: "#b91c1c",
            borderRadius: "8px",
            padding: "10px 12px",
            fontSize: "13px",
            marginTop: 0,
            marginBottom: "14px",
          }}
        >
          {error}
        </p>
      )}

      {isOwner && (
        <form
          onSubmit={handleAddDiscount}
          className="discount-form"
          style={{
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            padding: "14px",
            marginBottom: "16px",
            backgroundColor: "#f8fafc",
            display: "grid",
            gap: "12px",
          }}
        >
          <div style={{ fontSize: "13px", fontWeight: 600, color: "#0f172a" }}>
            Add Shop Discount
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "10px",
            }}
          >
            <label style={{ display: "grid", gap: "4px", fontSize: "12px", fontWeight: 500, color: "#334155" }}>
              Discount Label
              <input
                type="text"
                placeholder="e.g., Lunch Combo Discount"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                style={{
                  padding: "8px 10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  fontSize: "13px",
                  color: "#0f172a",
                }}
              />
            </label>

            <label style={{ display: "grid", gap: "4px", fontSize: "12px", fontWeight: 500, color: "#334155" }}>
              Discount Code
              <input
                type="text"
                placeholder="e.g., KAFE10"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                required
                style={{
                  padding: "8px 10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  fontSize: "13px",
                  color: "#0f172a",
                }}
              />
            </label>

            <label style={{ display: "grid", gap: "4px", fontSize: "12px", fontWeight: 500, color: "#334155" }}>
              Discount (%)
              <input
                type="number"
                min="1"
                max="100"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                required
                style={{
                  padding: "8px 10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  fontSize: "13px",
                  color: "#0f172a",
                }}
              />
            </label>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            <label
              className="discount-active-toggle"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "13px",
                color: "#334155",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              Active immediately
            </label>

            <button
              type="submit"
              style={{
                padding: "8px 14px",
                borderRadius: "6px",
                border: "none",
                backgroundColor: "#0f172a",
                color: "#ffffff",
                fontSize: "13px",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              Save Discount
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p
          style={{
            margin: 0,
            border: "1px dashed #cbd5e1",
            borderRadius: "8px",
            padding: "16px",
            textAlign: "center",
            fontSize: "13px",
            color: "#64748b",
          }}
        >
          Loading discounts...
        </p>
      ) : visiblePromos.length === 0 ? (
        <p
          style={{
            margin: 0,
            border: "1px dashed #cbd5e1",
            borderRadius: "8px",
            padding: "16px",
            textAlign: "center",
            fontSize: "13px",
            color: "#64748b",
          }}
        >
          {isOwner
            ? "No discounts set up yet. Use the form above to add one."
            : "No active discounts for this shop."}
        </p>
      ) : (
        <ul
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            display: "grid",
            gap: "10px",
          }}
        >
          {visiblePromos.map((promo) => (
            <li
              key={promo.id}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "12px 14px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                backgroundColor: promo.active ? "#ffffff" : "#f8fafc",
              }}
            >
              <div style={{ display: "grid", gap: "4px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <strong style={{ fontSize: "14px", color: "#0f172a" }}>
                    {promo.title}
                  </strong>
                  {isOwner && (
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        borderRadius: "999px",
                        padding: "2px 8px",
                        backgroundColor: promo.active ? "#dcfce7" : "#e2e8f0",
                        color: promo.active ? "#166534" : "#475569",
                      }}
                    >
                      {promo.active ? "Active" : "Inactive"}
                    </span>
                  )}
                </div>

                <div style={{ fontSize: "13px", color: "#475569" }}>
                  Code:{" "}
                  <code
                    style={{
                      backgroundColor: "#f1f5f9",
                      padding: "2px 6px",
                      borderRadius: "4px",
                      color: "#0f172a",
                      fontWeight: 600,
                    }}
                  >
                    {promo.code}
                  </code>{" "}
                  ({promo.discountPercent}% off)
                </div>
              </div>

              {isOwner && (
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => handleToggle(promo)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      backgroundColor: "#ffffff",
                      color: "#0f172a",
                      fontSize: "12px",
                      fontWeight: 500,
                      cursor: "pointer",
                    }}
                  >
                    {promo.active ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(promo.id)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: "6px",
                      border: "1px solid #fecaca",
                      backgroundColor: "#fef2f2",
                      color: "#b91c1c",
                      fontSize: "12px",
                      fontWeight: 500,
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}