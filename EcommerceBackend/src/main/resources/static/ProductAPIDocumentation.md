# Product API Documentation

Base URL: `http://localhost:8080/api/products`

| # | Method | Endpoint | Purpose | Content type |
|---|--------|----------|---------|--------------|
| 1 | POST | `/` | Create a product | multipart/form-data |
| 2 | GET | `/` | Get all active products | none |
| 3 | GET | `/{productId}` | Get one product | none |
| 4 | GET | `/{productId}/image` | Get the product image | none |
| 5 | PUT | `/{productId}` | Update a product | multipart/form-data |
| 6 | DELETE | `/{productId}` | Delete a product (move to Recycle Bin) | none |
| 7 | GET | `/recycle-bin` | Get all deleted products | none |
| 8 | PUT | `/restore/{productId}` | Restore a product from the Recycle Bin | none |
| 9 | DELETE | `/permanent-delete/{productId}` | Permanently delete a product | none |

**Image rules:** any image type except SVG (`image/jpeg`, `image/png`, `image/webp`, ...), maximum 10 MB. The image is **required** when creating a product and optional when updating.

**Category rule:** every product belongs to one category. `categoryId` is required when creating a product and the category must exist. See the [Category API](CategoryAPIDocumentation.md) to create categories first.

**Soft delete:** `DELETE /{productId}` does not remove the product from the database. It moves it to the Recycle Bin. Deleted products are hidden from the normal endpoints (list, get by ID, image) and return `404` there until restored.

---

## Response Object: Product

| Field | Type | Description |
|-------|------|-------------|
| productId | number | Unique ID |
| productName | string | Product name |
| description | string or null | Full description |
| shortDescription | string or null | Short description |
| brand | string or null | Brand name |
| category | object or null | Full category object (see below). `null` only for old products that have no category yet |
| price | number | Price with 2 decimal places |
| inStock | boolean | Whether the product is in stock |
| available | boolean | Whether the product is available for sale |
| color | string or null | Product color |
| size | string or null | Product size |
| warranty | string or null | Warranty information |
| averageRating | number | Average rating (starts at `0.0`, set by the server) |
| totalReviews | number | Total number of reviews (starts at `0`, set by the server) |
| imageName | string | Original file name of the image |
| imageType | string | Image MIME type (for example `image/jpeg`) |
| imageSize | number | Image size in bytes |
| createdAt | string | Creation time, ISO format |
| updatedAt | string | Last update time, ISO format |

### Category object (inside `category`)

| Field | Type | Description |
|-------|------|-------------|
| categoryId | number | Unique category ID |
| categoryName | string | Category name |
| imageName | string or null | Original file name of the category image |
| imageType | string or null | Category image MIME type |
| imageSize | number or null | Category image size in bytes |

The image bytes are never included in the JSON. Use the image endpoint (`GET /{productId}/image`) to display the product picture, and `GET /api/categories/{categoryId}/image` for the category picture.

```json
{
  "productId": 15,
  "productName": "Wireless Bluetooth Headphones",
  "description": "High-quality noise-cancelling wireless headphones...",
  "shortDescription": "Premium noise-cancelling wireless headphones",
  "brand": "SoundMax",
  "category": {
    "categoryId": 3,
    "categoryName": "Electronics",
    "imageName": "electronics.png",
    "imageType": "image/png",
    "imageSize": 24567
  },
  "price": 2499.99,
  "inStock": true,
  "available": true,
  "color": "Matte Black",
  "size": "One Size",
  "warranty": "1 Year Manufacturer Warranty",
  "averageRating": 4.5,
  "totalReviews": 128,
  "imageName": "headphones.jpg",
  "imageType": "image/jpeg",
  "imageSize": 87432,
  "createdAt": "2026-12-05T10:30:00",
  "updatedAt": "2026-12-05T10:30:00"
}
```

---

## Error Response Format

Every error uses the same shape (from `GlobalExceptionHandler`):

```json
{
  "timestamp": "2026-12-05T10:30:00",
  "status": 404,
  "error": "Not Found",
  "message": "Product not found with ID: 99",
  "path": "/api/products/99",
  "method": "GET",
  "errors": null
}
```

---

## 1. Create Product

Creates a new product. The image and category are required.

`POST /api/products`
`Content-Type: multipart/form-data`

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| productName | text | yes | not blank, max 200 characters |
| description | text | no | max 3000 characters |
| shortDescription | text | no | max 1000 characters |
| brand | text | no | |
| categoryId | text (number) | yes | must be an existing category ID |
| price | text (number) | yes | decimal, up to 2 decimal places, for example `2499.99` |
| inStock | text (true/false) | no | default `true` |
| available | text (true/false) | no | default `true` |
| color | text | no | |
| size | text | no | |
| warranty | text | no | |
| image | file | yes | any image except SVG, max 10 MB |

**Request**

```bash
curl -X POST "http://localhost:8080/api/products" \
  -F "productName=Wireless Bluetooth Headphones" \
  -F "description=High-quality noise-cancelling wireless headphones..." \
  -F "shortDescription=Premium noise-cancelling wireless headphones" \
  -F "brand=SoundMax" \
  -F "categoryId=3" \
  -F "price=2499.99" \
  -F "inStock=true" \
  -F "available=true" \
  -F "color=Matte Black" \
  -F "size=One Size" \
  -F "warranty=1 Year Manufacturer Warranty" \
  -F "image=@/path/to/headphones.jpg"
```

**Success:** `201 Created` returns the product object (see above).

**Errors**

| Status | Message | When |
|--------|---------|------|
| 400 | Product name is required | Name is missing or blank |
| 400 | Product price is required | Price is not sent |
| 400 | Category ID is required | `categoryId` is not sent |
| 400 | Product image is required | Image is missing or empty |
| 400 | Image size must not exceed 10MB | Image is too large |
| 404 | Category not found with ID: {id} | No category with this ID |
| 413 | Uploaded file is too large. Please upload a smaller file | File exceeds the server upload limit |
| 415 | Only image files are allowed | File is not an image, or is an SVG |
| 415 | Content type ... is not supported | Request was not multipart/form-data |

---

## 2. Get All Products

Returns all active (not deleted) products.

`GET /api/products`

**Request**

```bash
curl "http://localhost:8080/api/products"
```

**Success:** `200 OK` returns an array of product objects. Returns an empty array `[]` when there are no products.

```json
[
  {
    "productId": 15,
    "productName": "Wireless Bluetooth Headphones",
    "description": "High-quality noise-cancelling wireless headphones...",
    "shortDescription": "Premium noise-cancelling wireless headphones",
    "brand": "SoundMax",
    "category": {
      "categoryId": 3,
      "categoryName": "Electronics",
      "imageName": "electronics.png",
      "imageType": "image/png",
      "imageSize": 24567
    },
    "price": 2499.99,
    "inStock": true,
    "available": true,
    "color": "Matte Black",
    "size": "One Size",
    "warranty": "1 Year Manufacturer Warranty",
    "averageRating": 4.5,
    "totalReviews": 128,
    "imageName": "headphones.jpg",
    "imageType": "image/jpeg",
    "imageSize": 87432,
    "createdAt": "2026-12-05T10:30:00",
    "updatedAt": "2026-12-05T10:30:00"
  }
]
```

---

## 3. Get Product by ID

`GET /api/products/{productId}`

| Param | Type | Required |
|-------|------|----------|
| productId | path | yes |

**Request**

```bash
curl "http://localhost:8080/api/products/15"
```

**Success:** `200 OK` returns one product object.

**Errors**

| Status | Message | When |
|--------|---------|------|
| 400 | Parameter 'productId' must be a valid Long | `productId` is not a number |
| 404 | Product not found with ID: {id} | No product with this ID, or the product is in the Recycle Bin |

---

## 4. Get Product Image

`GET /api/products/{productId}/image`

| Param | Type | Required |
|-------|------|----------|
| productId | path | yes |

**Request**

```bash
curl "http://localhost:8080/api/products/15/image" --output headphones.jpg
```

**Success:** `200 OK` returns the raw image bytes with `Content-Type` set to the image type (for example `image/jpeg`). It can be used directly in HTML:

```html
<img src="http://localhost:8080/api/products/15/image" alt="Wireless Bluetooth Headphones" />
```

**Errors**

| Status | Message | When |
|--------|---------|------|
| 404 | Product not found with ID: {id} | No product with this ID, or the product is in the Recycle Bin |
| 404 | Image not found for product ID: {id} | The product has no image data |

---

## 5. Update Product

Updates a product. This is a **full update**: send all the product fields every time. Fields you leave out are cleared (`inStock` and `available` go back to `true`).

`PUT /api/products/{productId}`
`Content-Type: multipart/form-data` (required, even when you send no image)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| productId | path | yes | |
| productName | text | yes | not blank, max 200 characters |
| description | text | no | max 3000 characters |
| shortDescription | text | no | max 1000 characters |
| brand | text | no | |
| categoryId | text (number) | no | if sent, the product moves to this category. If left out, the current category is kept |
| price | text (number) | yes | decimal, up to 2 decimal places |
| inStock | text (true/false) | no | default `true` |
| available | text (true/false) | no | default `true` |
| color | text | no | |
| size | text | no | |
| warranty | text | no | |
| image | file | no | any image except SVG, max 10 MB. If left out, the current image is kept |

`averageRating`, `totalReviews`, `createdAt` and `isDeleted` cannot be changed through this endpoint.

**Request**

```bash
curl -X PUT "http://localhost:8080/api/products/15" \
  -F "productName=Wireless Bluetooth Headphones Pro" \
  -F "description=Updated description..." \
  -F "shortDescription=Premium noise-cancelling wireless headphones" \
  -F "brand=SoundMax" \
  -F "categoryId=3" \
  -F "price=2799.00" \
  -F "inStock=true" \
  -F "available=true" \
  -F "color=Matte Black" \
  -F "size=One Size" \
  -F "warranty=1 Year Manufacturer Warranty" \
  -F "image=@/path/to/new-headphones.png"
```

**Success:** `200 OK` returns the updated product object.

**Errors**

| Status | Message | When |
|--------|---------|------|
| 400 | Product name is required | Name is missing or blank |
| 400 | Product price is required | Price is not sent |
| 400 | Image size must not exceed 10MB | New image is too large |
| 404 | Product not found with ID: {id} | No product with this ID, or the product is in the Recycle Bin |
| 404 | Category not found with ID: {id} | The `categoryId` sent does not exist |
| 413 | Uploaded file is too large. Please upload a smaller file | File exceeds the server upload limit |
| 415 | Only image files are allowed | File is not an image, or is an SVG |
| 415 | Content type ... is not supported | Request was not multipart/form-data |

---

## 6. Delete Product (Recycle Bin)

Soft delete. The product is moved to the Recycle Bin and can be restored later.

`DELETE /api/products/{productId}`

| Param | Type | Required |
|-------|------|----------|
| productId | path | yes |

**Request**

```bash
curl -X DELETE "http://localhost:8080/api/products/15"
```

**Success:** `200 OK` returns plain text:

```
Product moved to Recycle Bin successfully
```

**Errors**

| Status | Message | When |
|--------|---------|------|
| 404 | Product not found with ID: {id} | No product with this ID, or it is already in the Recycle Bin |

---

## 7. Get Recycle Bin

Returns all deleted products.

`GET /api/products/recycle-bin`

**Request**

```bash
curl "http://localhost:8080/api/products/recycle-bin"
```

**Success:** `200 OK` returns an array of product objects (same shape as Get All Products). Returns `[]` when the Recycle Bin is empty.

---

## 8. Restore Product

Moves a product from the Recycle Bin back to the active products.

`PUT /api/products/restore/{productId}`

| Param | Type | Required |
|-------|------|----------|
| productId | path | yes |

**Request**

```bash
curl -X PUT "http://localhost:8080/api/products/restore/15"
```

**Success:** `200 OK` returns plain text:

```
Product restored successfully
```

**Errors**

| Status | Message | When |
|--------|---------|------|
| 400 | Product is not in the recycle bin | The product is already active |
| 404 | Product not found with ID: {id} | No product with this ID |

---

## 9. Permanently Delete Product

Removes the product from the database for good. This cannot be undone. Only products that are already in the Recycle Bin can be permanently deleted.

`DELETE /api/products/permanent-delete/{productId}`

| Param | Type | Required |
|-------|------|----------|
| productId | path | yes |

**Request**

```bash
curl -X DELETE "http://localhost:8080/api/products/permanent-delete/15"
```

**Success:** `200 OK` returns plain text:

```
Product permanently deleted from database
```

**Errors**

| Status | Message | When |
|--------|---------|------|
| 400 | Only deleted products can be permanently deleted | The product is not in the Recycle Bin |
| 404 | Product not found with ID: {id} | No product with this ID |

---

## Notes

- **Create the category first.** A product cannot be created until its category exists. Deleting a category fails with `409` while any product (including products in the Recycle Bin) still uses it. Permanently delete those products, or move them to another category, first.
- **Old products have no category.** Products created before categories were added show `"category": null` until you update them with a `categoryId`.
- **Sending booleans and numbers.** In `multipart/form-data` every field is sent as text, for example `price=2499.99`, `inStock=true`, `categoryId=3`.

## Frontend Flow

```
1. Product list page            -> GET    /api/products
2. Show each product picture    -> <img src="/api/products/{productId}/image">
3. Show the category badge      -> use product.category.categoryName
   (check for null first)
4. Product detail page          -> GET    /api/products/{productId}
5. Admin adds a product         -> POST   /api/products   (details + categoryId + image)
                                  (load the category dropdown from GET /api/categories)
6. Admin edits a product        -> PUT    /api/products/{productId}
7. Admin deletes a product      -> DELETE /api/products/{productId}   (goes to Recycle Bin)
8. Recycle Bin page             -> GET    /api/products/recycle-bin
9. Admin restores a product     -> PUT    /api/products/restore/{productId}
10. Admin removes it for good   -> DELETE /api/products/permanent-delete/{productId}
```