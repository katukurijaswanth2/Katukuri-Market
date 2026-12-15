import React from "react";
import { getCategoryImageUrl } from "../../services/categoryService";

function CategoryTable({ categories, onEdit, onDelete, imgVersion }) {
  const getId = (c) => c.categoryId ?? c.id;

  return (
    <div className="table-container">
      <table className="product-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>ID</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.length === 0 ? (
            <tr>
              <td colSpan="3" className="empty-row">
                <div className="empty-products">
                  <i className="fa-solid fa-layer-group"></i>
                  <h3>No Categories Found</h3>
                  <p>Add a category to get started.</p>
                </div>
              </td>
            </tr>
          ) : (
            categories.map((c) => (
              <tr key={getId(c)}>
                <td>
                  <div className="product-info">
                    {c.imageType ? (
                      <img
                        src={`${getCategoryImageUrl(getId(c))}?v=${imgVersion}`}
                        alt={c.categoryName}
                        className="table-image"
                      />
                    ) : (
                      <div
                        className="table-image"
                        style={{ display: "grid", placeItems: "center" }}
                      >
                        <i className="fa-solid fa-image"></i>
                      </div>
                    )}
                    <strong>{c.categoryName}</strong>
                  </div>
                </td>
                <td>#{getId(c)}</td>
                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => onEdit(c)}
                      title="Edit Category"
                    >
                      <i className="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => onDelete(getId(c))}
                      title="Delete Category"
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

export default CategoryTable;