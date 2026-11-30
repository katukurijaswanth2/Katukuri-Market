import React, { useState } from "react";
import { getProductImageUrl } from "../../services/productService";

function SpotlightCard({ products }) {
  const featured = [...products]
    .sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0))
    .slice(0, 5);

  const [index, setIndex] = useState(0);
  const [imgFailed, setImgFailed] = useState({}); // track broken images per product

  if (featured.length === 0) {
    return (
      <aside className="spotlight">
        <h3>Top priced products</h3>
        <p>Your highest-priced products will appear here.</p>
      </aside>
    );
  }

  const safeIndex = index % featured.length;
  const product = featured[safeIndex];
  const id = product.productId ?? product.id;
  const showImage = id != null && !imgFailed[id];

  const go = (step) =>
    setIndex((safeIndex + step + featured.length) % featured.length);

  return (
    <aside className="spotlight">
      <h3>Top priced products</h3>
      <p>Your premium items, ranked by price.</p>

      <div className="spotlight-stage">
        <button className="spot-arrow left" onClick={() => go(-1)} aria-label="Previous">
          <i className="fa-solid fa-chevron-left"></i>
        </button>

        <div className="spot-card">
          {showImage ? (
            <img
              src={getProductImageUrl(id)}
              alt={product.productName}
              onError={() => setImgFailed((prev) => ({ ...prev, [id]: true }))}
            />
          ) : (
            <i className="fa-solid fa-box"></i>
          )}
        </div>

        <button className="spot-arrow right" onClick={() => go(1)} aria-label="Next">
          <i className="fa-solid fa-chevron-right"></i>
        </button>
      </div>

      <div className="spot-info">
        <strong>{product.productName}</strong>
        <span>
          ₹{Number(product.price).toLocaleString("en-IN")}
          {product.brand ? ` · ${product.brand}` : ""}
        </span>
      </div>
    </aside>
  );
}

export default SpotlightCard;