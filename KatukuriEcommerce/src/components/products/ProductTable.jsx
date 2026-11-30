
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

                <div className="empty-products">
                  <i className="fa-solid fa-box-open"></i>

                  <h3>No Products Found</h3>

                  <p>
                    There are currently no active products.
                    Add a new product to get started.
                  </p>
                </div>

              </td>
            </tr>

          ) : (

            products.map((item) => (

              <tr key={getId(item)}>

                {/* Product Information */}
                <td>
                  <div className="product-info">

                    <img
                      src={getProductImageUrl(getId(item))}
                      alt={item.productName}
                      className="table-image"
                    />

                    <div>
                      <strong>{item.productName}</strong>
                      <small>
                        {item.shortDescription}
                      </small>
                    </div>

                  </div>
                </td>

                {/* Product ID */}
                <td>#{getId(item)}</td>

                {/* Brand */}
                <td>{item.brand || "N/A"}</td>

                {/* Price */}
                <td>
                  ₹{Number(item.price).toLocaleString("en-IN")}
                </td>

                {/* Stock Status */}
                <td>
                  <span
                    className={
                      item.inStock
                        ? "status success"
                        : "status danger"
                    }
                  >
                    <i
                      className={
                        item.inStock
                          ? "fa-solid fa-check-circle"
                          : "fa-solid fa-circle-xmark"
                      }
                    ></i>

                    {" "}{item.inStock ? "In Stock" : "Out of Stock"}

                  </span>
                </td>

                {/* Availability Status */}
                <td>
                  <span
                    className={
                      item.available
                        ? "status success"
                        : "status danger"
                    }
                  >
                    <i
                      className={
                        item.available
                          ? "fa-solid fa-circle-check"
                          : "fa-solid fa-ban"
                      }
                    ></i>

                    {" "}{item.available ? "Available" : "Unavailable"}

                  </span>
                </td>

                {/* Actions */}
                <td>
                  <div className="table-actions">

                    {/* Edit Button */}
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => onEdit(item)}
                      title="Edit Product"
                      aria-label={`Edit ${item.productName}`}
                    >
                      <i className="fa-solid fa-pen-to-square"></i>
                    </button>

                    {/* Soft Delete Button */}
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => onDelete(getId(item))}
                      title="Move to Recycle Bin"
                      aria-label={`Move ${item.productName} to Recycle Bin`}
                    >
                      <i className="fa-solid fa-trash-can"></i>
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
