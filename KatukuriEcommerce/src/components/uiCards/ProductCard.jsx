import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProductImageUrl } from "../../services/productService";
import { addToCart } from "../../services/cartService";
import "./ProductCards.css";

const TOKEN_KEY = "accessToken";

const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

export const ProductCard = ({
  product,
  inCart = false, // true if this product is already in the user's cart
  onOpen, // called with the product when the whole card is clicked
  onCartUpdate,
  onLoginRequired,
}) => {
  const navigate = useNavigate();
  const [imgFailed, setImgFailed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addedNow, setAddedNow] = useState(false);
  const [error, setError] = useState("");

  if (!product) return null;

  const { productName, price, inStock, available } = product;

  const id = product.id ?? product.productId ?? product._id;
  const currentPrice = Number(price);
  const originalPrice = currentPrice + 100; // struck-through price = price + 100
  const canBuy = inStock && available;
  const isInCart = inCart || addedNow;

  // Corner tag: sold out wins, otherwise use a tag from the backend if it has one
  const tag = !inStock ? "Sold out" : product.tag ?? product.badge ?? product.label;

  const handleCartClick = async (e) => {
    e.stopPropagation(); // don't open the details page

    // Already in the cart: go to the cart instead of adding again
    if (isInCart) {
      navigate("/cart");
      return;
    }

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
      setAddedNow(true);
      onCartUpdate?.(cart);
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
    <article
      className="pc-card"
      role="link"
      tabIndex={0}
      aria-label={`View ${productName}`}
      onClick={() => onOpen?.(product)}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen?.(product);
        }
      }}
    >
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
        {tag && <span className="pc-tag">{tag}</span>}
      </div>

      <div className="pc-info">
        <h3 className="pc-title">{productName}</h3>
        <div className="pc-price">
          <span className="pc-price-now">{formatPrice(currentPrice)}</span>
          <del className="pc-price-old">{formatPrice(originalPrice)}</del>
        </div>
      </div>

      <button
        className={`pc-cart ${isInCart ? "pc-cart--added" : ""}`}
        disabled={isInCart ? false : !canBuy || adding}
        onClick={handleCartClick}
      >
        {isInCart
          ? "View in cart"
          : adding
          ? "Adding..."
          : canBuy
          ? "Add to cart"
          : "Unavailable"}
      </button>

      {error && (
        <p className="pc-error" role="alert">
          {error}
        </p>
      )}
    </article>
  );
};