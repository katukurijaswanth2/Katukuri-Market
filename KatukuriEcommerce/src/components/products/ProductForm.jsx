
import React, { useEffect, useState } from "react";
import { getProductImageUrl } from "../../services/productService";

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

function ProductForm({
  product,
  onSave,
  onCancel,
  loading,
}) {
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (product) {
      setForm({
        productName: product.productName || "",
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

      const id = product.productId ?? product.id;

      setPreview(
        id ? getProductImageUrl(id) : ""
      );
    } else {
      setForm(initialForm);
      setPreview("");
    }

    setImage(null);
  }, [product]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, String(value));
    });

    if (image) {
      formData.append("image", image);
    }

    onSave(formData);
  };

  return (
    <div className="form-wrapper">
      <div className="form-heading">
        <div>
          <h2>{product ? "Edit Product" : "Add Product"}</h2>
          <p>
            {product
              ? `Editing Product ID: ${product.productId ?? product.id}`
              : "Enter the product information below"}
          </p>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onCancel}
          disabled={loading}
        >
          ✕
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">

          <div className="form-group">
            <label>Product Name *</label>
            <input
              type="text"
              name="productName"
              value={form.productName}
              onChange={handleChange}
              placeholder="Samsung Galaxy S25"
              required
            />
          </div>

          <div className="form-group">
            <label>Brand *</label>
            <input
              type="text"
              name="brand"
              value={form.brand}
              onChange={handleChange}
              placeholder="Samsung"
              required
            />
          </div>

          <div className="form-group">
            <label>Price *</label>
            <input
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

          <div className="form-group">
            <label>Color</label>
            <input
              type="text"
              name="color"
              value={form.color}
              onChange={handleChange}
              placeholder="Black"
            />
          </div>

          <div className="form-group">
            <label>Size / Storage</label>
            <input
              type="text"
              name="size"
              value={form.size}
              onChange={handleChange}
              placeholder="256GB"
            />
          </div>

          <div className="form-group">
            <label>Warranty</label>
            <input
              type="text"
              name="warranty"
              value={form.warranty}
              onChange={handleChange}
              placeholder="1 year"
            />
          </div>

          <div className="form-group full-width">
            <label>Short Description</label>
            <input
              type="text"
              name="shortDescription"
              value={form.shortDescription}
              onChange={handleChange}
              placeholder="Enter a short description"
            />
          </div>

          <div className="form-group full-width">
            <label>Product Description *</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter complete product description"
              rows="4"
              required
            />
          </div>

          <div className="form-group full-width">
            <label>Product Image {!product && "*"}</label>

            <input
              type="file"
              accept="image/*"
              required={!product}
              onChange={handleImageChange}
            />

            {preview && (
              <div className="image-preview">
                <img
                  src={preview}
                  alt="Product preview"
                />
              </div>
            )}

            {product && (
              <small>
                Leave empty to keep the existing image.
              </small>
            )}
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="inStock"
                checked={form.inStock}
                onChange={handleChange}
              />
              In Stock
            </label>

            <label>
              <input
                type="checkbox"
                name="available"
                checked={form.available}
                onChange={handleChange}
              />
              Available
            </label>
          </div>

        </div>

        <div className="form-footer">
          <button
            type="button"
            className="secondary-btn"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : product
                ? "Update Product"
                : "Save Product"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProductForm;
