import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getAllProducts } from "../../services/productService";
import { getCart } from "../../services/cartService";
import { ProductCard } from "./ProductCard";
import "./ProductCards.css";

const TOKEN_KEY = "accessToken";

const toList = (data) =>
  Array.isArray(data)
    ? data
    : data?.content ?? data?.products ?? data?.data ?? [];

const matches = (p, term) => {
  const t = term.trim().toLowerCase();
  if (!t) return true;
  return [p.productName, p.name, p.brand, p.categoryName, p.category]
    .filter((v) => typeof v === "string" || typeof v === "number")
    .some((v) => String(v).toLowerCase().includes(t));
};

const productId = (p) => p.id ?? p.productId ?? p._id;

// cart: { cartId, userId, cartItems: [{ productId, quantity }] }
const idsFromCart = (cart) =>
  new Set((cart?.cartItems ?? []).map((i) => String(i.productId)));

export const ProductList = ({ onCartUpdate, onLoginRequired }) => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartIds, setCartIds] = useState(() => new Set());

  // The navbar writes the search text to ?search=...
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";

  // Load products
  useEffect(() => {
    let active = true;

    getAllProducts()
      .then((data) => active && setProducts(toList(data).filter(Boolean)))
      .catch((err) => {
        console.error("getAllProducts failed:", err);
        if (active) setError("Could not load products.");
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  // Load the cart once so cards already in it show "View in cart"
  useEffect(() => {
    const token =
      localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    if (!token) return;

    let active = true;
    getCart()
      .then((cart) => active && setCartIds(idsFromCart(cart)))
      .catch(() => {}); // cart unavailable: cards simply show "Add to cart"

    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(
    () => products.filter((p) => matches(p, search)),
    [products, search]
  );

  const openProduct = (p) => navigate(`/products/${productId(p)}`);

  const handleCartUpdate = (cart) => {
    setCartIds(idsFromCart(cart));
    onCartUpdate?.(cart);
  };

  if (loading) return <p className="pc-message">Loading products…</p>;
  if (error) return <p className="pc-message">{error}</p>;
  if (products.length === 0)
    return <p className="pc-message">No products available.</p>;
  if (filteredProducts.length === 0)
    return <p className="pc-message">No products match “{search.trim()}”.</p>;

  return (
    <section className="pc-grid">
      {filteredProducts.map((item, index) => (
        <ProductCard
          key={productId(item) ?? index}
          product={item}
          inCart={cartIds.has(String(productId(item)))}
          onOpen={openProduct}
          onCartUpdate={handleCartUpdate}
          onLoginRequired={onLoginRequired}
        />
      ))}
    </section>
  );
};