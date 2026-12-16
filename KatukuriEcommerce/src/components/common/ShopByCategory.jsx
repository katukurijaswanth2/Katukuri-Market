import { useEffect, useState } from "react";
import { getAllCategories, getCategoryImageUrl } from "../../services/categoryService";
import "./ShopByCategory.css"

// Adjust these if your backend uses different field names.
const getId = (c) => c.categoryId ?? c.id;
const getName = (c) => c.categoryName ?? c.name;

export default function ShopByCategory() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getAllCategories()
      .then((data) => {
        if (!cancelled) setCategories(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load categories. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="sbc">
      <div className="sbc-header">
        <h2 className="sbc-title">Shop By Category</h2>
        <a className="sbc-viewall" href="/categories">
          View All Categories <span aria-hidden="true">→</span>
        </a>
      </div>

      {error && <p className="sbc-message">{error}</p>}

      <div className="sbc-grid">
        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div className="sbc-card sbc-skeleton" key={i} />
          ))}

        {!loading &&
          !error &&
          categories.map((c) => {
            const id = getId(c);
            const name = getName(c);
            return (
              <a className="sbc-card" key={id} href={`/categories/${id}`}>
                <div className="sbc-imgwrap">
                  <img
                    src={getCategoryImageUrl(id)}
                    alt={name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.visibility = "hidden";
                    }}
                  />
                </div>
                <span className="sbc-name">{name}</span>
              </a>
            );
          })}
      </div>

      {!loading && !error && categories.length === 0 && (
        <p className="sbc-message">No categories yet.</p>
      )}
    </section>
  );
}