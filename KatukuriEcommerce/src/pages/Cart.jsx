import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCartShopping,
  faMinus,
  faPlus,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { getCurrentUser } from "../services/authService";
import {
  getProductById,
  getProductImageUrl,
} from "../services/productService";
import {
  clearCart,
  getCart,
  removeFromCart,
  updateCartQuantity,
} from "../services/cartService";
import "./Cart.css";

/** The page that holds Sign in / Log in (same value as in Navbar.jsx). */
const AUTH_ROUTE = "/signup";

/** Flat delivery fee in rupees. Set to 0 for free delivery. */
const DELIVERY_FEE = 0;

const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

const messageFrom = (err) => {
  const data = err.response?.data;
  return (
    (typeof data === "string" ? data : data?.message) ||
    "Something went wrong. Please try again."
  );
};

/** Product thumbnail with a fallback when the image is missing. */
function Thumb({ id, name }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="ct-thumb">
      {failed || id == null ? (
        <FontAwesomeIcon icon={faCartShopping} />
      ) : (
        <img
          src={getProductImageUrl(id)}
          alt={name}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

/**
 * Cart page. Optional prop `onCartChange(cart)` is called whenever the cart
 * changes, so a parent can keep the navbar badge in sync.
 */
export default function Cart({ onCartChange }) {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(getCurrentUser());

  const [cart, setCart] = useState(null);
  const [products, setProducts] = useState({}); // productId -> product | null
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [clearing, setClearing] = useState(false);

  const productsRef = useRef({});
  const onChangeRef = useRef(onCartChange);
  useEffect(() => {
    onChangeRef.current = onCartChange;
  });

  // Store the cart, then fetch details for any product we haven't seen yet
  const applyCart = useCallback(async (next) => {
    setCart(next);
    onChangeRef.current?.(next);

    const missing = (next.cartItems ?? [])
      .map((i) => i.productId)
      .filter((id) => !(id in productsRef.current));
    if (!missing.length) return;

    const results = await Promise.allSettled(
      missing.map((id) => getProductById(id))
    );
    results.forEach((r, i) => {
      // null = product no longer exists / cannot be loaded
      productsRef.current[missing[i]] =
        r.status === "fulfilled" ? r.value : null;
    });
    setProducts({ ...productsRef.current });
  }, []);

  // Load the cart once on mount
  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const data = await getCart();
        if (!cancelled) await applyCart(data);
      } catch (err) {
        if (!cancelled) setError(messageFrom(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, applyCart]);

  // Run one cart action and replace the cart with the server's response
  const run = async (productId, action) => {
    setBusyId(productId);
    setError("");
    try {
      await applyCart(await action());
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setBusyId(null);
    }
  };

  const changeQty = (productId, qty) =>
    run(productId, () => updateCartQuantity(productId, qty));

  const removeItem = (productId) =>
    run(productId, () => removeFromCart(productId));

  const handleClear = async () => {
    setClearing(true);
    setError("");
    try {
      await applyCart(await clearCart());
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setClearing(false);
    }
  };

  /* ---------- not logged in ---------- */
  if (!isLoggedIn) {
    return (
      <main className="ct">
        <div className="ct-state">
          <FontAwesomeIcon icon={faCartShopping} className="ct-state-ico" />
          <h2>Please log in to see your cart</h2>
          <Link to={AUTH_ROUTE} className="ct-btn ct-btn--dark">
            Log in
          </Link>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="ct">
        <div className="ct-state">Loading your cart...</div>
      </main>
    );
  }

  const items = cart?.cartItems ?? [];

  /* ---------- empty ---------- */
  if (items.length === 0) {
    return (
      <main className="ct">
        {error && <p className="ct-error" role="alert">{error}</p>}
        <div className="ct-state">
          <FontAwesomeIcon icon={faCartShopping} className="ct-state-ico" />
          <h2>Your cart is empty</h2>
          <p>Add something you like and it will show up here.</p>
          <Link to="/shop" className="ct-btn ct-btn--dark">
            Continue shopping
          </Link>
        </div>
      </main>
    );
  }

  /* ---------- totals ---------- */
  const subtotal = items.reduce((sum, i) => {
    const p = products[i.productId];
    return p ? sum + Number(p.price) * i.quantity : sum;
  }, 0);
  const total = subtotal + DELIVERY_FEE;
  const hasUnavailable = items.some((i) => products[i.productId] === null);
  const itemCount = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <main className="ct">
      <h1 className="ct-title">
        Your Cart <span>({itemCount} {itemCount === 1 ? "item" : "items"})</span>
      </h1>

      {error && <p className="ct-error" role="alert">{error}</p>}

      <div className="ct-layout">
        {/* ----- items ----- */}
        <section className="ct-card" aria-label="Cart items">
          <div className="ct-row ct-row--head">
            <span>Product</span>
            <span>Quantity</span>
            <span>Total</span>
            <span>Action</span>
          </div>

          {items.map((item) => {
            const p = products[item.productId];
            const unavailable = p === null;
            const busy = busyId === item.productId;
            const lineTotal = p ? Number(p.price) * item.quantity : null;

            return (
              <div className="ct-row" key={item.productId}>
                <div className="ct-product">
                  <Thumb id={item.productId} name={p?.productName ?? "Product"} />
                  <div className="ct-info">
                    <h3>
                      {unavailable
                        ? "Product unavailable"
                        : p?.productName ?? "Loading..."}
                    </h3>
                    <p>
                      {unavailable
                        ? "Remove this item to continue"
                        : [p?.brand, p ? formatPrice(p.price) : null]
                            .filter(Boolean)
                            .join(" · ")}
                    </p>
                  </div>
                </div>

                <div className="ct-qty" aria-label="Quantity">
                  <button
                    type="button"
                    onClick={() => changeQty(item.productId, item.quantity - 1)}
                    disabled={busy || unavailable || item.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <FontAwesomeIcon icon={faMinus} />
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => changeQty(item.productId, item.quantity + 1)}
                    disabled={busy || unavailable}
                    aria-label="Increase quantity"
                  >
                    <FontAwesomeIcon icon={faPlus} />
                  </button>
                </div>

                <div className="ct-total">
                  {lineTotal === null ? "—" : formatPrice(lineTotal)}
                </div>

                <div className="ct-action">
                  <button
                    type="button"
                    className="ct-trash"
                    onClick={() => removeItem(item.productId)}
                    disabled={busy}
                    aria-label="Remove item"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {/* ----- summary ----- */}
        <aside className="ct-card ct-summary" aria-label="Order summary">
          <h2>Order Summary</h2>

          <dl>
            <div>
              <dt>Sub Total</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div>
              <dt>Delivery fee</dt>
              <dd>{DELIVERY_FEE === 0 ? "Free" : formatPrice(DELIVERY_FEE)}</dd>
            </div>
            <div className="ct-sum-total">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          {hasUnavailable && (
            <p className="ct-note">
              Remove the unavailable item to check out.
            </p>
          )}

          <button
            type="button"
            className="ct-btn ct-btn--dark ct-checkout"
            disabled={hasUnavailable}
            onClick={() => navigate("/checkout")}
          >
            Checkout Now
            <FontAwesomeIcon icon={faArrowRight} />
          </button>
        </aside>
      </div>

      <button
        type="button"
        className="ct-btn ct-btn--dark ct-clear"
        onClick={handleClear}
        disabled={clearing}
      >
        {clearing ? "Clearing..." : "Clear Cart"}
      </button>
    </main>
  );
}