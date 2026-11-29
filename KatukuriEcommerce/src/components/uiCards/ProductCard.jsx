import { useState } from "react";
import { getProductImageUrl } from "../../services/productService";
import "./ProductCards.css";

const formatPrice = (value) =>
  `₹${Number(value).toLocaleString("en-IN")}`;

export const ProductCard = ({ product, onBuy }) => {
  // Hooks must run before any early return
  const [imgFailed, setImgFailed] = useState(false);

  if (!product) return null;

  const { productName, shortDescription, brand, price, inStock, available } =
    product;

  const id = product.id ?? product.productId ?? product._id;
  const currentPrice = Number(price);
  const originalPrice = currentPrice + 100; // struck-through price = price + 100
  const canBuy = inStock && available;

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
    </article>
  );
};