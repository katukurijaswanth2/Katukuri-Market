import { useEffect, useState } from "react";
import { getProductImageUrl } from "../../services/productService";
import { addToCart } from "../../services/cartService";
import "./ProductCards.css";

const TOKEN_KEY = "accessToken";

const formatPrice = (value) =>
  `₹${Number(value).toLocaleString("en-IN")}`;

export const ProductCard = ({
  product,
  onBuy,
  onCartUpdate, // optional: called with the updated cart (e.g. to refresh a navbar badge)
  onLoginRequired, // optional: called when the user is not logged in
}) => {
  // Hooks must run before any early return
  const [imgFailed, setImgFailed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  // Reset the "Added" tick after a moment
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [added]);

  if (!product) return null;

  const { productName, shortDescription, brand, price, inStock, available } =
    product;

  const id = product.id ?? product.productId ?? product._id;
  const currentPrice = Number(price);
  const originalPrice = currentPrice + 100; // struck-through price = price + 100
  const canBuy = inStock && available;

  const handleAddToCart = async () => {
    if (!canBuy || adding) return;
    setError("");

    const token =
      localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    if (!token) {
      onLoginRequired?.();
      if (!onLoginRequired) setError("Please log in to add items to your cart");
      return;
    }

    try {
      setAdding(true);
      const cart = await addToCart(id, 1);
      onCartUpdate?.(cart);
      setAdded(true);
    } catch (err) {
      if (err.response?.status === 401) {
        onLoginRequired?.();
        setError("Please log in again");
      } else {
        const data = err.response?.data;
        setError(
          (typeof data === "string" ? data : data?.message) ||
            "Could not add to cart"
        );
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="pc-card">
      <div className="pc-media">
        {imgFailed ? (
          <div className="pc-img-fallback">No image</div>
        ) : (
          <img
            src={getProductImageUrl(id)}
            alt={productName}
            className="pc-img"
            onError={() => setImgFailed(true)}
          />
        )}

        <span className={`pc-badge ${inStock ? "" : "pc-badge--danger"}`}>
          {inStock ? "In Stock" : "Out of Stock"}
        </span>

        <span className="pc-brand" title={brand}>
          {brand?.slice(0, 2)}
        </span>
      </div>

      <div className="pc-body">
        <h3 className="pc-title">{productName}</h3>
        <p className="pc-brand-line">{brand}</p>
        <p className="pc-desc">{shortDescription}</p>
      </div>

      <div className="pc-footer">
        <div className="pc-price">
          <span className="pc-price-now">{formatPrice(currentPrice)}</span>
          <del className="pc-price-old">{formatPrice(originalPrice)}</del>
        </div>

        <div className="pc-actions">
          <button
            className="pc-cart"
            disabled={!canBuy || adding}
            onClick={handleAddToCart}
          >
            {adding ? "Adding..." : added ? "Added ✓" : "Add to Cart"}
          </button>

          <button
            className="pc-buy"
            disabled={!canBuy}
            onClick={() => onBuy?.(product)}
          >
            {canBuy ? "Buy Now" : "Unavailable"}
            <span className="pc-buy-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </span>
          </button>
        </div>

        {error && (
          <p className="pc-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </article>
  );
};