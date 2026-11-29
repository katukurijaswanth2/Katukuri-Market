
import React, { useCallback, useEffect, useState } from "react";

import AdminHeader from "../components/common/AdminHeader";
import StatCard from "../components/common/StatCard";
import ProductForm from "../components/products/ProductForm";
import ProductTable from "../components/products/ProductTable";

import {
  getAllProducts,
  createProduct,
  updateProduct,
  removeProduct,
} from "../services/productService";

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      setError("");
      setFetching(true);

      const data = await getAllProducts();

      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load products"
      );
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Open add form
  const handleAdd = () => {
    setSelectedProduct(null);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Open edit form
  const handleEdit = (product) => {
    setSelectedProduct(product);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Add or update product
  const handleSave = async (formData) => {
    try {
      setLoading(true);
      setMessage("");
      setError("");

      if (selectedProduct) {
        const id =
          selectedProduct.productId ?? selectedProduct.id;

        await updateProduct(id, formData);

        setMessage("Product updated successfully!");
      } else {
        await createProduct(formData);

        setMessage("Product added successfully!");
      }

      setShowForm(false);
      setSelectedProduct(null);

      await loadProducts();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        (typeof err.response?.data === "string"
          ? err.response.data
          : err.message) ||
        "Failed to save product"
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete product
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete product ID ${id}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await removeProduct(id);

      setMessage(`Product ID ${id} deleted successfully!`);

      await loadProducts();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to delete product"
      );
    }
  };

  const totalProducts = products.length;

  const availableProducts = products.filter(
    (product) => product.available
  ).length;

  const stockProducts = products.filter(
    (product) => product.inStock
  ).length;

  return (
    <div className="dashboard">

      <AdminHeader onAddProduct={handleAdd} />

      {message && (
        <div className="alert success-alert">
          {message}
        </div>
      )}

      {error && (
        <div className="alert error-alert">
          {error}
        </div>
      )}

      <div className="stats-grid">

        <StatCard
          title="Total Products"
          value={totalProducts}
          icon="📦"
          description="Products in your database"
        />

        <StatCard
          title="Available Products"
          value={availableProducts}
          icon="🛍️"
          description="Products available for customers"
        />

        <StatCard
          title="In Stock"
          value={stockProducts}
          icon="📊"
          description="Products currently in stock"
        />

      </div>

      {showForm ? (
        <ProductForm
          product={selectedProduct}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setSelectedProduct(null);
          }}
          loading={loading}
        />
      ) : (
        <section className="products-section">

          <div className="section-heading">
            <div>
              <h2>All Products</h2>
              <p>Manage your product inventory</p>
            </div>

            <button
              className="refresh-btn"
              onClick={loadProducts}
              disabled={fetching}
            >
              ↻ Refresh
            </button>
          </div>

          {fetching ? (
            <div className="loading-message">
              Loading products...
            </div>
          ) : (
            <ProductTable
              products={products}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}

        </section>
      )}

    </div>
  );
}

export default AdminDashboard;
