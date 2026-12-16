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
  const [discountPercent, setDiscountPercent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadPromotions() {
    if (!shopId) return;
    setLoading(true);
    setError("");
    try {
      const items = await getPromotionsByShop(shopId);
      setPromos(items);
    } catch (err) {
      setError(err.message || "Failed to load promotions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPromotions();
  }, [shopId]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!isOwner || !shopId) return;
    setSubmitting(true);
    setError("");
    try {
      await createPromotion(shopId, { title, code, discountPercent });
      setTitle("");
      setCode("");
      setDiscountPercent("");
      await loadPromotions();
    } catch (err) {
      setError(err.message || "Could not create promotion.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(promo) {
    if (!isOwner) return;
    setError("");
    try {
      await togglePromotionStatus(promo.id, promo.active);
      await loadPromotions();
    } catch (err) {
      setError(err.message || "Could not update promotion status.");
    }
  }

  async function handleDelete(promoId) {
    if (!isOwner) return;
    setError("");
    try {
      await deletePromotion(promoId);
      await loadPromotions();
    } catch (err) {
      setError(err.message || "Could not delete promotion.");
    }
  }

  return (
    <section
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
            Promotions
          </h3>
          <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#64748b" }}>
            Current deals and discount codes for this shop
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
          {promos.length} {promos.length === 1 ? "offer" : "offers"}
        </span>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            border: "1px solid #fecaca",
            backgroundColor: "#fef2f2",
            color: "#b91c1c",
            borderRadius: "8px",
            padding: "10px 12px",
            fontSize: "13px",
            marginBottom: "14px",
          }}
        >
          {error}
        </div>
      )}

      {isOwner && (
        <form
          onSubmit={handleCreate}
          style={{
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            padding: "14px",
            marginBottom: "16px",
            backgroundColor: "#f8fafc",
            display: "grid",
            gap: "10px",
          }}
        >
          <div style={{ fontSize: "13px", fontWeight: 600, color: "#0f172a" }}>
            New Promotion
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "8px",
            }}
          >
            <input
              type="text"
              placeholder="Title (e.g. Student Set)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{
                padding: "8px 10px",
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                fontSize: "13px",
              }}
            />
            <input
              type="text"
              placeholder="Code (e.g. SAVE15)"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              style={{
                padding: "8px 10px",
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                fontSize: "13px",
              }}
            />
            <input
              type="number"
              min="1"
              max="100"
              placeholder="Discount %"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              required
              style={{
                padding: "8px 10px",
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                fontSize: "13px",
              }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: "8px 14px",
                borderRadius: "6px",
                border: "none",
                backgroundColor: "#0f172a",
                color: "#ffffff",
                fontSize: "13px",
                fontWeight: 500,
                cursor: submitting ? "not-allowed" : "pointer",
                opacity: submitting ? 0.65 : 1,
              }}
            >
              {submitting ? "Adding..." : "Add Promotion"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div
          style={{
            border: "1px dashed #cbd5e1",
            borderRadius: "8px",
            padding: "16px",
            textAlign: "center",
            fontSize: "13px",
            color: "#64748b",
          }}
        >
          Loading promotions...
        </div>
      ) : promos.length === 0 ? (
        <div
          style={{
            border: "1px dashed #cbd5e1",
            borderRadius: "8px",
            padding: "16px",
            textAlign: "center",
            fontSize: "13px",
            color: "#64748b",
          }}
        >
          No promotions available for this shop yet.
        </div>
      ) : (
        <div style={{ display: "grid", gap: "10px" }}>
          {promos.map((promo) => (
            <div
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
                  <span style={{ fontWeight: 600, fontSize: "14px", color: "#0f172a" }}>
                    {promo.title}
                  </span>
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
                  · <strong>{promo.discountPercent}% off</strong>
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
                    {promo.active ? "Disable" : "Enable"}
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
            </div>
          ))}
        </div>
      )}
    </section>
  );
}