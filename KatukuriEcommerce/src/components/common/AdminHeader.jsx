
import React from "react";

function AdminHeader({ onAddProduct }) {
  return (
    <header className="admin-header">
      <div>
        <h1>Product Management</h1>
        <p>Manage your ecommerce products</p>
      </div>

      <button
        className="primary-btn"
        onClick={onAddProduct}
      >
        + Add New Product
      </button>
    </header>
  );
}

export default AdminHeader;
