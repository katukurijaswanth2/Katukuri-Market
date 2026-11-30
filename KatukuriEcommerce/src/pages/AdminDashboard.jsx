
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
  getDeletedProducts,
  restoreProduct,
  permanentlyDeleteProduct,
} from "../services/productService";

function AdminDashboard() {

  const [products, setProducts] = useState([]);
  const [deletedProducts, setDeletedProducts] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [showRecycleBin, setShowRecycleBin] = useState(false);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Common error handler
  const getErrorMessage = (err, fallback) => {
    return (
      err.response?.data?.message ||
      (typeof err.response?.data === "string"
        ? err.response.data
        : err.message) ||
      fallback
    );
  };

  // Load active products
  const loadProducts = useCallback(async () => {
    try {
      setError("");
      setFetching(true);

      const data = await getAllProducts();

      setProducts(Array.isArray(data) ? data : []);

    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load products")
      );
    } finally {
      setFetching(false);
    }
  }, []);

  // Load deleted products
  const loadDeletedProducts = useCallback(async () => {
    try {
      setError("");
      setFetching(true);

      const data = await getDeletedProducts();

      setDeletedProducts(Array.isArray(data) ? data : []);

    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load recycle bin")
      );
    } finally {
      setFetching(false);
    }
  }, []);

  // Initial product loading
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Refresh current view
  const refreshCurrentView = () => {
    if (showRecycleBin) {
      loadDeletedProducts();
    } else {
      loadProducts();
    }
  };

  // Open Add Product form
  const handleAdd = () => {
    setSelectedProduct(null);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Open Edit Product form
  const handleEdit = (product) => {
    setSelectedProduct(product);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Add or Update product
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
        getErrorMessage(err, "Failed to save product")
      );
    } finally {
      setLoading(false);
    }
  };

  // Soft Delete Product
  const handleDelete = async (id) => {

    const confirmed = window.confirm(
      `Are you sure you want to move product ID ${id} to the Recycle Bin?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await removeProduct(id);

      setMessage(
        `Product ID ${id} moved to Recycle Bin successfully!`
      );

      await loadProducts();

    } catch (err) {
      setError(
        getErrorMessage(err, "Failed to move product to Recycle Bin")
      );
    }
  };

  // Restore Product
  const handleRestore = async (id) => {

    const confirmed = window.confirm(
      `Are you sure you want to restore product ID ${id}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await restoreProduct(id);

      setMessage(
        `Product ID ${id} restored successfully!`
      );

      await loadDeletedProducts();

    } catch (err) {
      setError(
        getErrorMessage(err, "Failed to restore product")
      );
    }
  };

  // Permanently Delete Product
  const handlePermanentDelete = async (id) => {

    const confirmed = window.confirm(
      `WARNING! Are you sure you want to permanently delete product ID ${id}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await permanentlyDeleteProduct(id);

      setMessage(
        `Product ID ${id} permanently deleted!`
      );

      await loadDeletedProducts();

    } catch (err) {
      setError(
        getErrorMessage(err, "Failed to permanently delete product")
      );
    }
  };

  // Switch to All Products
  const handleShowProducts = () => {
    setShowRecycleBin(false);
    setShowForm(false);
    setSelectedProduct(null);
    setMessage("");
    setError("");

    loadProducts();
  };

  // Switch to Recycle Bin
  const handleShowRecycleBin = () => {
    setShowRecycleBin(true);
    setShowForm(false);
    setSelectedProduct(null);
    setMessage("");
    setError("");

    loadDeletedProducts();
  };

  // Dashboard statistics
  const totalProducts = products.length;

  const availableProducts = products.filter(
    (product) => product.available
  ).length;

  const stockProducts = products.filter(
    (product) => product.inStock
  ).length;

  return (
    <div className="dashboard">

      {/* Header */}
      <AdminHeader onAddProduct={handleAdd} />

      {/* Success Message */}
      {message && (
        <div className="alert success-alert">
          <i className="fa-solid fa-circle-check"></i>
          {" "}{message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="alert error-alert">
          <i className="fa-solid fa-circle-exclamation"></i>
          {" "}{error}
        </div>
      )}

      {/* Dashboard Statistics */}
      {!showRecycleBin && !showForm && (
        <div className="stats-grid">

          <StatCard
            title="Total Products"
            value={totalProducts}
            icon={<i className="fa-solid fa-box"></i>}
            description="Active products in your database"
          />

          <StatCard
            title="Available Products"
            value={availableProducts}
            icon={<i className="fa-solid fa-cart-shopping"></i>}
            description="Products available for customers"
          />

          <StatCard
            title="In Stock"
            value={stockProducts}
            icon={<i className="fa-solid fa-warehouse"></i>}
            description="Products currently in stock"
          />

        </div>
      )}

      {/* Add / Edit Product Form */}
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

          {/* Section Heading */}
          <div className="section-heading">

            <div>
              <h2>
                {showRecycleBin ? (
                  <>
                    <i className="fa-solid fa-trash-can"></i>
                    {" "}Recycle Bin
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-box"></i>
                    {" "}All Products
                  </>
                )}
              </h2>

              <p>
                {showRecycleBin
                  ? "Manage your deleted products, restore or permanently delete them."
                  : "Manage your product inventory"}
              </p>
            </div>

            <div className="dashboard-actions">

              {/* All Products Button */}
              <button
                className={`refresh-btn ${
                  !showRecycleBin ? "active-view-btn" : ""
                }`}
                onClick={handleShowProducts}
              >
                <i className="fa-solid fa-box"></i>
                {" "}All Products
              </button>

              {/* Recycle Bin Button */}
              <button
                className={`refresh-btn ${
                  showRecycleBin ? "active-view-btn" : ""
                }`}
                onClick={handleShowRecycleBin}
              >
                <i className="fa-solid fa-trash-can"></i>
                {" "}Recycle Bin
                {deletedProducts.length > 0 && (
                  <span className="recycle-count">
                    {deletedProducts.length}
                  </span>
                )}
              </button>

              {/* Refresh Button */}
              <button
                className="refresh-btn"
                onClick={refreshCurrentView}
                disabled={fetching}
              >
                <i className="fa-solid fa-rotate"></i>
                {" "}Refresh
              </button>

            </div>

          </div>

          {/* Loading */}
          {fetching ? (

            <div className="loading-message">
              <i className="fa-solid fa-spinner fa-spin"></i>
              {" "}Loading products...
            </div>

          ) : (

            <>
              {/* Active Products */}
              {!showRecycleBin && (

                <ProductTable
                  products={products}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />

              )}

              {/* Recycle Bin */}
              {showRecycleBin && (

                <div className="recycle-bin-container">

                  {deletedProducts.length === 0 ? (

                    <div className="empty-recycle-bin">

                      <i className="fa-solid fa-trash-can"></i>

                      <h3>Recycle Bin is Empty</h3>

                      <p>
                        There are no deleted products available.
                      </p>

                    </div>

                  ) : (

                    <div className="table-responsive">

                      <table className="products-table recycle-table">

                        <thead>
                          <tr>
                            <th>Product ID</th>
                            <th>Product Name</th>
                            <th>Brand</th>
                            <th>Price</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>

                        <tbody>

                          {deletedProducts.map((product) => (

                            <tr key={product.productId}>

                              <td>
                                #{product.productId}
                              </td>

                              <td>
                                <strong>
                                  {product.productName}
                                </strong>
                              </td>

                              <td>
                                {product.brand || "N/A"}
                              </td>

                              <td>
                                ₹{product.price}
                              </td>

                              <td>
                                <span className="deleted-status">
                                  <i className="fa-solid fa-trash-can"></i>
                                  {" "}Deleted
                                </span>
                              </td>

                              <td>

                                <div className="recycle-actions">

                                  {/* Restore Button */}
                                  <button
                                    className="restore-btn"
                                    onClick={() =>
                                      handleRestore(product.productId)
                                    }
                                    title="Restore Product"
                                  >
                                    <i className="fa-solid fa-rotate-left"></i>
                                    {" "}Restore
                                  </button>

                                  {/* Permanent Delete Button */}
                                  <button
                                    className="permanent-delete-btn"
                                    onClick={() =>
                                      handlePermanentDelete(product.productId)
                                    }
                                    title="Permanently Delete Product"
                                  >
                                    <i className="fa-solid fa-trash"></i>
                                    {" "}Delete Permanently
                                  </button>

                                </div>

                              </td>

                            </tr>

                          ))}

                        </tbody>

                      </table>

                    </div>

                  )}

                </div>

              )}

            </>

          )}

        </section>

      )}

    </div>
  );
}

export default AdminDashboard;
