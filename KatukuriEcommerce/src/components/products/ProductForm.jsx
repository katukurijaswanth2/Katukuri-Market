import React, { useCallback, useEffect, useRef, useState } from "react";
import { getProductImageUrl } from "../../services/productService";
import { getAllCategories } from "../../services/categoryService"; // adjust path if needed
import "./ProductForm.css";

const initialForm = {
  productName: "",
  description: "",
  shortDescription: "",
  brand: "",
  price: "",
  inStock: true,
  available: true,
  color: "",
  size: "",
  warranty: "",
};

const MAX_IMAGE_MB = 10; // keep in sync with spring.servlet.multipart.max-file-size

function ProductForm({ product, onSave, onCancel, loading }) {
  const [form, setForm] = useState(initialForm);
  const [categoryId, setCategoryId] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [dragging, setDragging] = useState(false);

  // category picker state
  const [categories, setCategories] = useState([]);
  const [catLoading, setCatLoading] = useState(true);
  const [catError, setCatError] = useState("");
  const [catQuery, setCatQuery] = useState("");
  const [catOpen, setCatOpen] = useState(false);
  const [formError, setFormError] = useState("");

  const fileRef = useRef(null);
  const catRef = useRef(null);

  /* ---------- load categories ---------- */
  const loadCategories = useCallback(async () => {
    try {
      setCatLoading(true);
      setCatError("");
      const data = await getAllCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setCatError("Could not load categories.");
    } finally {
      setCatLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  /* ---------- close dropdown on outside click ---------- */
  useEffect(() => {
    const handler = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) {
        setCatOpen(false);
        setCatQuery("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ---------- free blob preview URLs ---------- */
  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  /* ---------- fill form (edit) / reset (add) ---------- */
  const populate = useCallback(() => {
    if (product) {
      setForm({
        productName: product.productName || product.name || "",
        description: product.description || "",
        shortDescription: product.shortDescription || "",
        brand: product.brand || "",
        price: product.price ?? "",
        inStock: product.inStock ?? true,
        available: product.available ?? true,
        color: product.color || "",
        size: product.size || "",
        warranty: product.warranty || "",
      });

      setCategoryId(
        product.category?.categoryId ??
          product.category?.id ??
          product.categoryId ??
          ""
      );

      const id = product.productId ?? product.id;
      // cache-buster so the browser doesn't show the old image after an update
      setPreview(id ? `${getProductImageUrl(id)}?t=${Date.now()}` : "");
    } else {
      setForm(initialForm);
      setCategoryId("");
      setPreview("");
    }
    setImage(null);
    if (fileRef.current) fileRef.current.value = "";
    setFormError("");
    setCatQuery("");
  }, [product]);

  useEffect(() => {
    populate();
  }, [populate]);

  /* ---------- handlers ---------- */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const pickFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Please choose an image file (jpg, jpeg, png, webp).");
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setFormError(`Image is too large. Maximum size is ${MAX_IMAGE_MB}MB.`);
      return;
    }
    setFormError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleImageChange = (e) => {
    pickFile(e.target.files?.[0]);
    // allow picking the same file again
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files?.[0]);
  };

  const getCatId = (c) => c.categoryId ?? c.id;

  const selectedCategory = categories.find(
    (c) => String(getCatId(c)) === String(categoryId)
  );

  const filteredCategories = categories.filter((c) =>
    (c.categoryName || "").toLowerCase().includes(catQuery.trim().toLowerCase())
  );

  const chooseCategory = (c) => {
    setCategoryId(getCatId(c));
    setCatOpen(false);
    setCatQuery("");
    setFormError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!categoryId) {
      setFormError("Please select a product category.");
      return;
    }

    // validated here instead of `required` on the hidden file input,
    // because browsers can't focus a hidden required input and block submit silently
    if (!product && !image) {
      setFormError("Please upload a product image.");
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, String(value));
    });
    formData.append("categoryId", String(categoryId));

    // part name must match the backend: @RequestPart("image")
    if (image) formData.append("image", image);

    onSave(formData);
  };

  const productId = product?.productId ?? product?.id;

  /* ---------- UI ---------- */
  return (
    <div className="pf-card">
      <div className="pf-header">
        <div className="pf-header-icon">
          <i className="fa-solid fa-box-archive" />
        </div>
        <div className="pf-header-text">
          <h2>{product ? "Edit Product" : "Add New Product"}</h2>
          <p>
            {product
              ? `Editing Product ID: ${productId}`
              : "Add a new product to showcase on your profile"}
          </p>
        </div>
        <button
          type="button"
          className="pf-close"
          onClick={onCancel}
          disabled={loading}
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      <form onSubmit={handleSubmit} className="pf-body">
        <div className="pf-grid">
          {/* Product name */}
          <div className="pf-field">
            <label htmlFor="productName">Product Name</label>
            <input
              id="productName"
              className="pf-input"
              type="text"
              name="productName"
              value={form.productName}
              onChange={handleChange}
              placeholder="Fill your product name"
              required
            />
          </div>

          {/* Category (searchable) */}
          <div className="pf-field" ref={catRef}>
            <label htmlFor="category">Product Category</label>
            <div className={`pf-combo ${catOpen ? "open" : ""}`}>
              <i className="fa-solid fa-magnifying-glass pf-combo-icon" />
              <input
                id="category"
                className="pf-input pf-combo-input"
                type="text"
                autoComplete="off"
                placeholder={
                  catLoading ? "Loading categories..." : "Search product Category"
                }
                value={catOpen ? catQuery : selectedCategory?.categoryName || ""}
                onFocus={() => setCatOpen(true)}
                onChange={(e) => {
                  setCatQuery(e.target.value);
                  setCatOpen(true);
                }}
              />

              {catOpen && (
                <ul className="pf-combo-list" role="listbox">
                  {catLoading && <li className="pf-combo-note">Loading...</li>}

                  {!catLoading && catError && (
                    <li className="pf-combo-note error">
                      {catError}{" "}
                      <button type="button" onClick={loadCategories}>
                        Retry
                      </button>
                    </li>
                  )}

                  {!catLoading && !catError && filteredCategories.length === 0 && (
                    <li className="pf-combo-note">No categories found</li>
                  )}

                  {!catLoading &&
                    !catError &&
                    filteredCategories.map((c) => {
                      const id = getCatId(c);
                      const active = String(id) === String(categoryId);
                      return (
                        <li
                          key={id}
                          role="option"
                          aria-selected={active}
                          className={`pf-combo-option ${active ? "active" : ""}`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            chooseCategory(c);
                          }}
                        >
                          <span>{c.categoryName}</span>
                          {active && <i className="fa-solid fa-check" />}
                        </li>
                      );
                    })}
                </ul>
              )}
            </div>
          </div>

          {/* Brand */}
          <div className="pf-field">
            <label htmlFor="brand">Brand</label>
            <input
              id="brand"
              className="pf-input"
              type="text"
              name="brand"
              value={form.brand}
              onChange={handleChange}
              placeholder="Samsung"
              required
            />
          </div>

          {/* Price */}
          <div className="pf-field">
            <label htmlFor="price">Pricing</label>
            <input
              id="price"
              className="pf-input"
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="79999"
              min="0"
              step="0.01"
              required
            />
          </div>

          {/* Color */}
          <div className="pf-field">
            <label htmlFor="color">Color</label>
            <input
              id="color"
              className="pf-input"
              type="text"
              name="color"
              value={form.color}
              onChange={handleChange}
              placeholder="Black"
            />
          </div>

          {/* Size */}
          <div className="pf-field">
            <label htmlFor="size">Size / Storage</label>
            <input
              id="size"
              className="pf-input"
              type="text"
              name="size"
              value={form.size}
              onChange={handleChange}
              placeholder="256GB"
            />
          </div>

          {/* Warranty */}
          <div className="pf-field">
            <label htmlFor="warranty">Warranty</label>
            <input
              id="warranty"
              className="pf-input"
              type="text"
              name="warranty"
              value={form.warranty}
              onChange={handleChange}
              placeholder="1 year"
            />
          </div>

          {/* Availability */}
          <div className="pf-field">
            <label>Availability</label>
            <div className="pf-checks">
              <label className="pf-check">
                <input
                  type="checkbox"
                  name="inStock"
                  checked={form.inStock}
                  onChange={handleChange}
                />
                <span>In Stock</span>
              </label>
              <label className="pf-check">
                <input
                  type="checkbox"
                  name="available"
                  checked={form.available}
                  onChange={handleChange}
                />
                <span>Available</span>
              </label>
            </div>
          </div>

          {/* Short description */}
          <div className="pf-field pf-full">
            <label htmlFor="shortDescription">Short Description</label>
            <input
              id="shortDescription"
              className="pf-input"
              type="text"
              name="shortDescription"
              value={form.shortDescription}
              onChange={handleChange}
              placeholder="Enter a short description"
            />
          </div>
        </div>

        {/* Upload image */}
        <div className="pf-section">
          <h3>Upload Image</h3>
          <p className="pf-hint">
            {product
              ? "Drop a new image to replace the existing one, or leave empty to keep it."
              : "Drag and drop your product image here"}
          </p>

          <div
            className={`pf-dropzone ${dragging ? "dragging" : ""} ${
              preview ? "has-preview" : ""
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            {preview && (
              <img
                className="pf-dropzone-img"
                src={preview}
                alt="Product preview"
                onError={() => setPreview("")} // product has no image yet / 404
              />
            )}

            <h4>
              Choose file or Drag and drop
              <br />
              image here
            </h4>
            <span>jpg, jpeg, png, webp</span>

            <button
              type="button"
              className="pf-pill-btn"
              onClick={() => fileRef.current?.click()}
            >
              Browse file
            </button>

            {/* no `required` here: hidden required inputs block submit silently */}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              hidden
            />
          </div>
        </div>

        {/* Description */}
        <div className="pf-section">
          <h3>Description</h3>
          <p className="pf-hint">Describe your product thoroughly</p>
          <textarea
            className="pf-textarea"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your product here thoroughly"
            rows="6"
            required
          />
        </div>

        {formError && <div className="pf-error">{formError}</div>}

        <div className="pf-footer">
          <button
            type="button"
            className="pf-pill-btn"
            onClick={populate}
            disabled={loading}
          >
            Reset Data
          </button>

          <div className="pf-footer-right">
            <button
              type="button"
              className="pf-pill-btn"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="pf-pill-btn dark" disabled={loading}>
              {loading ? "Saving..." : product ? "Update now" : "Add now"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ProductForm;