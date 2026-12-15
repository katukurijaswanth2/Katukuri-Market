import React from "react";

function Sidebar({
  view,
  onChangeView,
  collapsed,
  onToggle,
  mobileOpen,
  onCloseMobile,
  productCount = 0,
  recycleCount = 0,
  categoryCount = 0,
  onAddProduct,
  onAddCategory,
}) {
  const items = [
    { id: "overview", label: "Overview", icon: "fa-table-cells-large" },
    { id: "products", label: "Products", icon: "fa-tag", count: productCount },
    { id: "categories", label: "Categories", icon: "fa-layer-group", count: categoryCount },
    { id: "recycle", label: "Recycle Bin", icon: "fa-trash-can", badge: recycleCount },
    { id: "customers", label: "Customers", icon: "fa-user" },
  ];

  return (
    <>
      <div
        className={`sidebar-overlay ${mobileOpen ? "show" : ""}`}
        onClick={onCloseMobile}
      />

      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-logo">
            <i className="fa-solid fa-bag-shopping"></i>
          </span>
          <span className="brand-name">Katukuri</span>
        </div>

        <button
          className="collapse-btn"
          onClick={onToggle}
          aria-label="Collapse sidebar"
        >
          <i
            className={`fa-solid ${
              collapsed ? "fa-chevron-right" : "fa-chevron-left"
            }`}
          ></i>
        </button>

        <p className="nav-section-title">Main Menu</p>

        <nav className="nav-list">
          {items.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${view === item.id ? "active" : ""}`}
              onClick={() => onChangeView(item.id)}
              title={item.label}
            >
              <i className={`fa-solid ${item.icon}`}></i>
              <span className="nav-label">{item.label}</span>

              {item.badge > 0 && (
                <span className="nav-badge">{item.badge}</span>
              )}
              {item.count > 0 && !item.badge && (
                <span className="nav-count">{item.count}</span>
              )}
            </button>
          ))}
        </nav>

        <p className="nav-section-title">Quick Actions</p>

        <nav className="nav-list">
          <button className="nav-item accent" onClick={onAddProduct} title="Add Product">
            <i className="fa-solid fa-plus"></i>
            <span className="nav-label">Add Product</span>
          </button>
          <button className="nav-item accent" onClick={onAddCategory} title="Add Category">
            <i className="fa-solid fa-plus"></i>
            <span className="nav-label">Add Category</span>
          </button>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;