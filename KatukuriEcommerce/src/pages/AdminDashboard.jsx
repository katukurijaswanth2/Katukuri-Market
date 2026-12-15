import React, { useCallback, useEffect, useMemo, useState } from "react";

import Sidebar from "../components/layout/Sidebar";
import AdminHeader from "../components/common/AdminHeader";
import StatCard from "../components/common/StatCard";
import InventoryReport from "../components/dashboard/InventoryReport";
import SpotlightCard from "../components/dashboard/SpotlightCard";
import ProductForm from "../components/products/ProductForm";
import ProductTable from "../components/products/ProductTable";
import UserTable from "../components/users/UserTable";
import CategoryForm from "../components/categories/CategoryForm";
import CategoryTable from "../components/categories/CategoryTable";

import {
  getAllProducts,
  createProduct,
  updateProduct,
  removeProduct,
  getDeletedProducts,
  restoreProduct,
  permanentlyDeleteProduct,
} from "../services/productService";
import { getAllUsers } from "../services/userService.js";
import {
  getAllCategories,
  createCategory,
  updateCategoryName,
  updateCategoryImage,
  deleteCategory,
} from "../services/categoryService";

const getErrorMessage = (err, fallback) =>
  err.response?.data?.message ||
  (typeof err.response?.data === "string" ? err.response.data : err.message) ||
  fallback;

const getId = (p) => p.productId ?? p.id;

const matches = (p, term) => {
  const t = term.trim().toLowerCase();
  if (!t) return true;
  return [p.productName, p.brand, String(getId(p))]
    .filter(Boolean)
    .some((v) => String(v).toLowerCase().includes(t));
};

function AdminDashboard() {
  // Data
  const [products, setProducts] = useState([]);
  const [deletedProducts, setDeletedProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);

  // UI state
  // view: "overview" | "products" | "categories" | "recycle" | "customers"
  const [view, setView] = useState("overview");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [imgVersion, setImgVersion] = useState(Date.now());
  const [search, setSearch] = useState("");

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  /* ---------- Loaders ---------- */

  const loadProducts = useCallback(async () => {
    try {
      const data = await getAllProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load products"));
    }
  }, []);

  const loadDeletedProducts = useCallback(async () => {
    try {
      const data = await getDeletedProducts();
      setDeletedProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load recycle bin"));
    }
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const data = await getAllUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load customers"));
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const data = await getAllCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load categories"));
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setError("");
    setFetching(true);
    await Promise.all([loadProducts(), loadDeletedProducts(), loadCategories()]);
    setFetching(false);
  }, [loadProducts, loadDeletedProducts, loadCategories]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handleRefresh = async () => {
    if (view === "categories") {
      setFetching(true);
      setError("");
      await loadCategories();
      setFetching(false);
    } else if (view === "customers") {
      setFetching(true);
      setError("");
      await loadUsers();
      setFetching(false);
    } else {
      refreshAll();
    }
  };

  /* ---------- Navigation ---------- */

  const changeView = async (next) => {
    setView(next);
    setShowForm(false);
    setSelectedProduct(null);
    setShowCategoryForm(false);
    setSelectedCategory(null);
    setSearch("");
    setMessage("");
    setError("");
    setMobileOpen(false);

    if (next === "customers") {
      setFetching(true);
      await loadUsers();
      setFetching(false);
    }

    if (next === "categories") {
      setFetching(true);
      await loadCategories();
      setFetching(false);
    }
  };

  /* ---------- Product actions ---------- */

  const handleAdd = () => {
    setSelectedProduct(null);
    setShowCategoryForm(false);
    setMessage("");
    setError("");
    setMobileOpen(false);
    setShowForm(true);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleSave = async (formData) => {
    try {
      setLoading(true);
      setMessage("");
      setError("");

      if (selectedProduct) {
        await updateProduct(getId(selectedProduct), formData);
        setMessage("Product updated successfully!");
      } else {
        await createProduct(formData);
        setMessage("Product added successfully!");
      }

      setShowForm(false);
      setSelectedProduct(null);
      await loadProducts();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save product"));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to move product ID ${id} to the Recycle Bin?`)) return;

    try {
      setError("");
      setMessage("");
      await removeProduct(id);
      setMessage(`Product ID ${id} moved to Recycle Bin successfully!`);
      await Promise.all([loadProducts(), loadDeletedProducts()]);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to move product to Recycle Bin"));
    }
  };

  const handleRestore = async (id) => {
    if (!window.confirm(`Are you sure you want to restore product ID ${id}?`)) return;

    try {
      setError("");
      setMessage("");
      await restoreProduct(id);
      setMessage(`Product ID ${id} restored successfully!`);
      await Promise.all([loadProducts(), loadDeletedProducts()]);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to restore product"));
    }
  };

  const handlePermanentDelete = async (id) => {
    if (
      !window.confirm(
        `WARNING! Are you sure you want to permanently delete product ID ${id}? This action cannot be undone.`
      )
    )
      return;

    try {
      setError("");
      setMessage("");
      await permanentlyDeleteProduct(id);
      setMessage(`Product ID ${id} permanently deleted!`);
      await loadDeletedProducts();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to permanently delete product"));
    }
  };

  /* ---------- Category actions ---------- */

  const handleAddCategory = () => {
    setSelectedCategory(null);
    setShowForm(false);
    setMessage("");
    setError("");
    setMobileOpen(false);
    setShowCategoryForm(true);
  };

  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    setMessage("");
    setError("");
    setShowCategoryForm(true);
  };

  const handleSaveCategory = async ({ categoryName, image }) => {
    try {
      setLoading(true);
      setMessage("");
      setError("");

      if (selectedCategory) {
        const id = selectedCategory.categoryId ?? selectedCategory.id;

        if (categoryName !== selectedCategory.categoryName) {
          await updateCategoryName(id, categoryName);
        }
        if (image) {
          const fd = new FormData();
          fd.append("image", image);
          await updateCategoryImage(id, fd);
        }
        setMessage("Category updated successfully!");
      } else {
        const fd = new FormData();
        fd.append("categoryName", categoryName);
        if (image) fd.append("image", image);
        await createCategory(fd);
        setMessage("Category added successfully!");
      }

      setShowCategoryForm(false);
      setSelectedCategory(null);
      setImgVersion(Date.now()); // refresh cached images
      await loadCategories();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save category"));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm(`Delete category ID ${id}? This cannot be undone.`)) return;

    try {
      setError("");
      setMessage("");
      await deleteCategory(id);
      setMessage(`Category ID ${id} deleted successfully!`);
      await loadCategories();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete category"));
    }
  };

  /* ---------- Derived data ---------- */

  const totalProducts = products.length;
  const availableProducts = products.filter((p) => p.available).length;
  const stockProducts = products.filter((p) => p.inStock).length;

  const pct = (n) => (totalProducts ? Math.round((n / totalProducts) * 100) : 0);

  const recentProducts = useMemo(
    () =>
      [...products]
        .sort((a, b) => (getId(b) ?? 0) - (getId(a) ?? 0))
        .filter((p) => matches(p, search))
        .slice(0, 5),
    [products, search]
  );

  const filteredProducts = useMemo(
    () => products.filter((p) => matches(p, search)),
    [products, search]
  );

  const filteredDeleted = useMemo(
    () => deletedProducts.filter((p) => matches(p, search)),
    [deletedProducts, search]
  );

  const filteredCategories = useMemo(() => {
    const t = search.trim().toLowerCase();
    if (!t) return categories;
    return categories.filter((c) =>
      String(c.categoryName || "").toLowerCase().includes(t)
    );
  }, [categories, search]);

  /* ---------- Reusable pieces ---------- */

  const statusPills = (p) => (
    <>
      <span className={`status ${p.available ? "success" : "danger"}`}>
        <i className={`fa-solid ${p.available ? "fa-circle-check" : "fa-circle-xmark"}`}></i>
        {p.available ? "Available" : "Unavailable"}
      </span>{" "}
      <span className={`status ${p.inStock ? "success" : "danger"}`}>
        <i className={`fa-solid ${p.inStock ? "fa-box" : "fa-box-open"}`}></i>
        {p.inStock ? "In stock" : "Out of stock"}
      </span>
    </>
  );

  const searchBox = (
    <div className="search-box">
      <i className="fa-solid fa-magnifying-glass"></i>
      <input
        type="text"
        placeholder="Search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
    </div>
  );

  const refreshBtn = (
    <button className="refresh-btn" onClick={handleRefresh} disabled={fetching}>
      <i className={`fa-solid fa-rotate ${fetching ? "fa-spin" : ""}`}></i> Refresh
    </button>
  );

  const loadingBlock = (
    <div className="loading-message">
      <i className="fa-solid fa-spinner fa-spin"></i> Loading...
    </div>
  );

  const renderRecycleBin = () =>
    filteredDeleted.length === 0 ? (
      <div className="empty-recycle-bin">
        <i className="fa-solid fa-trash-can"></i>
        <h3>{deletedProducts.length === 0 ? "Recycle Bin is Empty" : "No matches"}</h3>
        <p>
          {deletedProducts.length === 0
            ? "There are no deleted products available."
            : "Try a different search term."}
        </p>
      </div>
    ) : (
      <div className="table-container">
        <table className="product-table recycle-table">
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
            {filteredDeleted.map((product) => (
              <tr key={product.productId}>
                <td>#{product.productId}</td>
                <td><strong>{product.productName}</strong></td>
                <td>{product.brand || "N/A"}</td>
                <td>₹{product.price}</td>
                <td>
                  <span className="status danger">
                    <i className="fa-solid fa-trash-can"></i> Deleted
                  </span>
                </td>
                <td>
                  <div className="recycle-actions">
                    <button
                      className="restore-btn"
                      onClick={() => handleRestore(product.productId)}
                      title="Restore Product"
                    >
                      <i className="fa-solid fa-rotate-left"></i> Restore
                    </button>
                    <button
                      className="permanent-delete-btn"
                      onClick={() => handlePermanentDelete(product.productId)}
                      title="Permanently Delete Product"
                    >
                      <i className="fa-solid fa-trash"></i> Delete Permanently
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  /* ---------- Views ---------- */

  const renderOverview = () => (
    <>
      <div className="stats-grid">
        <StatCard
          title="Total products"
          value={totalProducts}
          icon={<i className="fa-solid fa-cube"></i>}
          chip="Active"
          description="Active products in your database"
        />
        <StatCard
          title="Available products"
          value={availableProducts}
          icon={<i className="fa-solid fa-cart-shopping"></i>}
          chip={`${pct(availableProducts)}%`}
          description="Products available for customers"
        />
        <StatCard
          title="In stock"
          value={stockProducts}
          icon={<i className="fa-solid fa-warehouse"></i>}
          chip={`${pct(stockProducts)}%`}
          description="Products currently in stock"
        />
        <StatCard
          title="In recycle bin"
          value={deletedProducts.length}
          icon={<i className="fa-solid fa-trash-can"></i>}
          chip={deletedProducts.length}
          tone="down"
          description="Soft-deleted products"
        />
      </div>

      <InventoryReport products={products} />

      <div className="bottom-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Latest products</h2>
            <div className="panel-tools">{searchBox}</div>
          </div>

          {fetching ? (
            loadingBlock
          ) : recentProducts.length === 0 ? (
            <div className="empty-row-box">No products found.</div>
          ) : (
            <div className="table-container">
              <table className="product-table compact">
                <thead>
                  <tr>
                    <th>Product ID</th>
                    <th>Item</th>
                    <th>Brand</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentProducts.map((p) => (
                    <tr key={getId(p)}>
                      <td>#{getId(p)}</td>
                      <td><strong>{p.productName}</strong></td>
                      <td>{p.brand || "N/A"}</td>
                      <td>₹{p.price}</td>
                      <td>{statusPills(p)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <SpotlightCard products={products} />
      </div>
    </>
  );

  const renderProducts = () => (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2><i className="fa-solid fa-tag"></i> All Products</h2>
          <p>Manage your product inventory</p>
        </div>
        <div className="panel-tools">
          {searchBox}
          {refreshBtn}
          <button className="primary-btn" onClick={handleAdd}>
            <i className="fa-solid fa-plus"></i> Add Product
          </button>
        </div>
      </div>

      {fetching ? (
        loadingBlock
      ) : (
        <ProductTable products={filteredProducts} onEdit={handleEdit} onDelete={handleDelete} />
      )}
    </section>
  );

  const renderCategories = () => (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2><i className="fa-solid fa-layer-group"></i> Categories</h2>
          <p>Organise your products into categories</p>
        </div>
        <div className="panel-tools">
          {searchBox}
          {refreshBtn}
          <button className="primary-btn" onClick={handleAddCategory}>
            <i className="fa-solid fa-plus"></i> Add Category
          </button>
        </div>
      </div>

      {fetching ? (
        loadingBlock
      ) : (
        <CategoryTable
          categories={filteredCategories}
          onEdit={handleEditCategory}
          onDelete={handleDeleteCategory}
          imgVersion={imgVersion}
        />
      )}
    </section>
  );

  const renderRecycle = () => (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2><i className="fa-solid fa-trash-can"></i> Recycle Bin</h2>
          <p>Manage your deleted products, restore or permanently delete them.</p>
        </div>
        <div className="panel-tools">
          {searchBox}
          {refreshBtn}
        </div>
      </div>

      {fetching ? loadingBlock : renderRecycleBin()}
    </section>
  );

  const renderCustomers = () => (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2><i className="fa-solid fa-user"></i> Customers</h2>
          <p>People who have registered in your store</p>
        </div>
        <div className="panel-tools">{refreshBtn}</div>
      </div>

      {fetching ? loadingBlock : <UserTable users={users} />}
    </section>
  );

  return (
    <div className={`app-shell ${collapsed ? "collapsed" : ""}`}>
      <Sidebar
        view={view}
        onChangeView={changeView}
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        productCount={totalProducts}
        recycleCount={deletedProducts.length}
        categoryCount={categories.length}
        onAddProduct={handleAdd}
        onAddCategory={() => {
          setView("categories");
          handleAddCategory();
        }}
      />

      <main className="main">
        <AdminHeader
          adminName="Admin"
          recycleCount={deletedProducts.length}
          onOpenMenu={() => setMobileOpen(true)}
          onOpenRecycleBin={() => changeView("recycle")}
        />

        <div className="main-body">
          {message && (
            <div className="alert success-alert">
              <i className="fa-solid fa-circle-check"></i> {message}
            </div>
          )}

          {error && (
            <div className="alert error-alert">
              <i className="fa-solid fa-circle-exclamation"></i> {error}
            </div>
          )}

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
          ) : showCategoryForm ? (
            <CategoryForm
              key={selectedCategory ? (selectedCategory.categoryId ?? selectedCategory.id) : "new"}
              category={selectedCategory}
              onSave={handleSaveCategory}
              onCancel={() => {
                setShowCategoryForm(false);
                setSelectedCategory(null);
              }}
              loading={loading}
            />
          ) : (
            <>
              {view === "overview" && renderOverview()}
              {view === "products" && renderProducts()}
              {view === "categories" && renderCategories()}
              {view === "recycle" && renderRecycle()}
              {view === "customers" && renderCustomers()}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;