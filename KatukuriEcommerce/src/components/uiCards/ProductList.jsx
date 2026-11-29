import { useEffect, useState } from "react";
import { getAllProducts } from "../../services/productService";
import { ProductCard } from "./ProductCard";
import "./ProductCards.css";

const toList = (data) =>
  Array.isArray(data)
    ? data
    : data?.content ?? data?.products ?? data?.data ?? [];

export const ProductList = ({ onBuy }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (loading) return <p className="pc-message">Loading products…</p>;
  if (error) return <p className="pc-message">{error}</p>;
  if (products.length === 0)
    return <p className="pc-message">No products available.</p>;

  return (
    <section className="pc-grid">
      {products.map((item, index) => (
        <ProductCard
          key={item.id ?? item.productId ?? item._id ?? index}
          product={item}
          onBuy={onBuy}
        />
      ))}
    </section>
  );
};