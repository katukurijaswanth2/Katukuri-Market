
import React from "react";
import { getProductImageUrl } from "../../services/productService";

function ProductTable({
  products,
  onEdit,
  onDelete,
}) {
  const getId = (product) =>
    product.productId ?? product.id;

  return (
    <div className="table-container">
      <table className="product-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Product ID</th>
            <th>Brand</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Availability</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan="7" className="empty-row">
                No products available.
              </td>
            </tr>
          ) : (
            products.map((item) => (
              <tr key={getId(item)}>
                <td>
                  <div className="product-info">
                    <img
                      src={getProductImageUrl(getId(item))}
                      alt={item.productName}
                      className="table-image"
                    />

                    <div>
                      <strong>{item.productName}</strong>
                      <small>{item.shortDescription}</small>
                    </div>
                  </div>
                </td>

                <td>#{getId(item)}</td>

                <td>{item.brand}</td>

                <td>
                  ₹{Number(item.price).toLocaleString("en-IN")}
                </td>

                <td>
                  <span
                    className={
                      item.inStock
                        ? "status success"
                        : "status danger"
                    }
                  >
                    {item.inStock ? "In Stock" : "Out of Stock"}
                  </span>
                </td>

                <td>
                  <span
                    className={
                      item.available
                        ? "status success"
                        : "status danger"
                    }
                  >
                    {item.available ? "Available" : "Unavailable"}
                  </span>
                </td>

                <td>
                  <div className="table-actions">
                    <button
                      className="edit-btn"
                      onClick={() => onEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => onDelete(getId(item))}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;
