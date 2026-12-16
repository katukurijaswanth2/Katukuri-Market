import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getAllProducts } from "../../services/productService";
import { ProductCard } from "./ProductCard";
import "./ProductCards.css";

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

export const ProductList = ({ onBuy }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // The navbar writes the search text to ?search=...
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";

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

  const filteredProducts = useMemo(
    () => products.filter((p) => matches(p, search)),
    [products, search]
  );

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
          key={item.id ?? item.productId ?? item._id ?? index}
          product={item}
          onBuy={onBuy}
        />
      ))}
    </section>
  );
};