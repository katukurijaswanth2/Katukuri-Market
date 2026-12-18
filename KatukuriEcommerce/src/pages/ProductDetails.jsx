import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getProductById,
  getProductImageUrl,
} from "../services/productService";
import { addToCart } from "../services/cartService";

import "./ProductDetails.css";

const TOKEN_KEY = "accessToken";
const formatPrice = (v) => `₹${Number(v).toLocaleString("en-IN")}`;

// Backend fields that may or may not exist: falls back to these defaults.
const DEFAULT_SIZES = ["XS", "S", "M", "L", "XL"];
const toList = (v, fallback) =>
  Array.isArray(v) ? v : typeof v === "string" && v ? v.split(",").map((s) => s.trim()) : fallback;

export const ProductDetails = ({ onCartUpdate, onLoginRequired }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imgFailed, setImgFailed] = useState(false);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState("");
  const [open, setOpen] = useState("details");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setImgFailed(false);
    getProductById(id)
      .then((data) => !cancelled && setProduct(data))
      .catch(() => !cancelled && setError("Could not load this product"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(t);
  }, [added]);

  if (loading) return <main className="pd-page"><p className="pd-message">Loading...</p></main>;
  if (error || !product)
    return (
      <main className="pd-page">
        <p className="pd-message">{error || "Product not found"}</p>
        <button className="pd-back" onClick={() => navigate(-1)}>Back to shop</button>
      </main>
    );

  const {
    productName,
    shortDescription,
    description,
    longDescription,
    brand,
    price,
    inStock,
    available,
    material,
    shipping,
    returns,
  } = product;

  const canBuy = inStock && available;
  const sizes = toList(product.sizes, DEFAULT_SIZES);
  const colors = toList(product.colors, []);

  const handleAddToCart = async () => {
    if (!canBuy || adding) return;
    setCartError("");

    const token =
      localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    if (!token) {
      onLoginRequired?.();
      if (!onLoginRequired) setCartError("Please log in to add items to your cart");
      return;
    }

    try {
      setAdding(true);
      const cart = await addToCart(product.id ?? product.productId ?? id, 1);
      onCartUpdate?.(cart);
      setAdded(true);
    } catch (err) {
      if (err.response?.status === 401) {
        onLoginRequired?.();
        setCartError("Please log in again");
      } else {
        const data = err.response?.data;
        setCartError(
          (typeof data === "string" ? data : data?.message) ||
            "Could not add to cart"
        );
      }
    } finally {
      setAdding(false);
    }
  };

  const sections = [
    {
      key: "details",
      title: "Details",
      body: longDescription || description || shortDescription || "No details available.",
    },
    { key: "material", title: "Material", body: material || "Material information coming soon." },
    { key: "shipping", title: "Shipping", body: shipping || "Ships within 3–5 business days." },
    { key: "returns", title: "Returns", body: returns || "Easy returns within 7 days of delivery." },
  ];

  return (
    <main className="pd-page">
      <button className="pd-back" onClick={() => navigate(-1)}>← Back</button>

      <div className="pd-layout">
        <div className="pd-media">
          {imgFailed ? (
            <div className="pd-img-fallback">No image</div>
          ) : (
            <img
              src={getProductImageUrl(product.id ?? product.productId ?? id)}
              alt={productName}
              className="pd-img"
              onError={() => setImgFailed(true)}
            />
          )}
        </div>

        <div className="pd-info">
          <span className={`pd-tag ${inStock ? "" : "pd-tag--danger"}`}>
            {inStock ? "In stock" : "Out of stock"}
          </span>

          <h1 className="pd-title">{productName}</h1>
          {brand && <p className="pd-brand">{brand}</p>}
          <p className="pd-price">{formatPrice(price)}</p>
          <p className="pd-desc">{shortDescription}</p>

          <div className="pd-options">
            <fieldset className="pd-option">
              <legend>Sizes</legend>
              <div className="pd-chips">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`pd-chip ${size === s ? "is-active" : ""}`}
                    aria-pressed={size === s}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>

            {colors.length > 0 && (
              <fieldset className="pd-option">
                <legend>Colors</legend>
                <div className="pd-chips">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`pd-chip ${color === c ? "is-active" : ""}`}
                      aria-pressed={color === c}
                      onClick={() => setColor(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
          </div>

          <div className="pd-actions">
            <button
              className="pd-btn pd-btn--light"
              disabled={!canBuy || adding}
              onClick={handleAddToCart}
            >
              {adding ? "Adding..." : added ? "Added ✓" : "Add to cart"}
            </button>
            <button
              className="pd-btn pd-btn--outline"
              disabled={!canBuy}
              onClick={() => navigate("/checkout", { state: { product, size, color } })}
            >
              {canBuy ? "Buy now" : "Unavailable"}
            </button>
          </div>

          {cartError && <p className="pd-error" role="alert">{cartError}</p>}

          <div className="pd-accordion">
            {sections.map(({ key, title, body }) => {
              const isOpen = open === key;
              return (
                <section key={key} className={`pd-acc ${isOpen ? "is-open" : ""}`}>
                  <h2>
                    <button
                      className="pd-acc-head"
                      aria-expanded={isOpen}
                      aria-controls={`pd-acc-${key}`}
                      onClick={() => setOpen(isOpen ? "" : key)}
                    >
                      <span>{title}</span>
                      <span className="pd-acc-icon" aria-hidden="true" />
                    </button>
                  </h2>
                  {isOpen && (
                    <p id={`pd-acc-${key}`} className="pd-acc-body">{body}</p>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
};