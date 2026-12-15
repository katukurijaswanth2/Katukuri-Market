import React, { useEffect, useRef, useState } from "react";
import { getCategoryImageUrl } from "../../services/categoryService";
import "./CategoryForm.css";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

function CategoryForm({ category, onSave, onCancel, loading }) {
  const isEdit = Boolean(category);
  const categoryId = category?.categoryId ?? category?.id;

  const [name, setName] = useState(category?.categoryName || "");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [formError, setFormError] = useState("");
  const fileRef = useRef(null);

  // free the temporary preview URL when it changes / on unmount
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pickFile = (file) => {
    if (!file) return;
    if (!ALLOWED.includes(file.type)) {
      setFormError("Only jpg, jpeg, png or webp images are allowed");
      return;
    }
    setFormError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files?.[0]);
  };

  const removeImage = () => {
    setImage(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleReset = () => {
    setName(category?.categoryName || "");
    removeImage();
    setFormError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Category name is required");
      return;
    }
    setFormError("");
    onSave({ categoryName: name.trim(), image });
  };

  // what to show in the upload box: new preview > existing image > nothing
  const shownImage =
    preview ||
    (isEdit && category?.imageType ? getCategoryImageUrl(categoryId) : null);

  return (
    <section className="cat-form-card">
      {/* Header */}
      <div className="cat-form-header">
        <div className="cat-form-header-left">
          <span className="cat-form-icon">
            <i className="fa-solid fa-layer-group"></i>
          </span>
          <div>
            <h2>{isEdit ? "Edit Category" : "Add New Category"}</h2>
            <p>
              {isEdit
                ? "Rename this category or change its image"
                : "Add a new category to organise your products"}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="cat-form-close"
          onClick={onCancel}
          disabled={loading}
          aria-label="Close"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="cat-form-body">
        {/* Name */}
        <div className="cat-field">
          <label htmlFor="categoryName">Category Name</label>
          <input
            id="categoryName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Fill your category name"
            autoFocus
          />
        </div>

        {/* Upload */}
        <div className="cat-upload-block">
          <h3>Upload Image</h3>
          <p>Drag and drop your category image here (optional)</p>

          <div
            className={`cat-dropzone ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            {shownImage ? (
              <div className="cat-preview">
                <img src={shownImage} alt="Category preview" />
                {preview && (
                  <button
                    type="button"
                    className="cat-preview-remove"
                    onClick={removeImage}
                    aria-label="Remove selected image"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                )}
              </div>
            ) : null}

            <h4>Choose file or Drag and drop image here</h4>
            <span className="cat-types">jpg, jpeg, png, webp</span>

            <button
              type="button"
              className="cat-btn cat-btn-outline cat-browse"
              onClick={() => fileRef.current?.click()}
            >
              Browse file
            </button>

            <input
              ref={fileRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              hidden
              onChange={(e) => pickFile(e.target.files?.[0])}
            />
          </div>
        </div>

        {formError && (
          <div className="cat-form-error">
            <i className="fa-solid fa-circle-exclamation"></i> {formError}
          </div>
        )}

        {/* Footer */}
        <div className="cat-form-footer">
          <button
            type="button"
            className="cat-btn cat-btn-outline"
            onClick={handleReset}
            disabled={loading}
          >
            Reset Data
          </button>

          <div className="cat-footer-right">
            <button
              type="button"
              className="cat-btn cat-btn-outline"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="cat-btn cat-btn-dark" disabled={loading}>
              {loading ? "Saving..." : isEdit ? "Update now" : "Add now"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

export default CategoryForm;