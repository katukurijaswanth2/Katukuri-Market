# Category API Documentation

Base URL: `http://localhost:8080/api/categories`

| # | Method | Endpoint | Purpose | Content type |
|---|--------|----------|---------|--------------|
| 1 | POST | `/` | Create a category | `multipart/form-data` |
| 2 | GET | `/` | Get all categories | none |
| 3 | GET | `/{id}` | Get one category | none |
| 4 | GET | `/{id}/image` | Get the category image | none |
| 5 | PUT | `/{id}` | Update the category name | query / form param |
| 6 | PUT | `/{id}/image` | Change the category image | `multipart/form-data` |
| 7 | DELETE | `/{id}` | Delete a category | none |

**Image rules:** JPEG, PNG or WEBP, smaller than 2 MB.
**Name rules:** required, maximum 100 characters, must be unique (upper/lower case is ignored). Leading and trailing spaces are removed.

---

## Response Object: Category

| Field | Type | Description |
|-------|------|-------------|
| `categoryId` | number | Unique ID |
| `categoryName` | string | Category name |
| `imageName` | string or null | Original file name of the image |
| `imageType` | string or null | Image MIME type (`image/jpeg`, `image/png`, `image/webp`) |
| `imageSize` | number or null | Image size in bytes |

The image bytes are never included in the JSON. Use the image endpoint (`GET /{id}/image`) to display the picture.

```json
{
  "categoryId": 1,
  "categoryName": "Shoes",
  "imageName": "shoes.jpg",
  "imageType": "image/jpeg",
  "imageSize": 48213
}
```

## Error Response Format

Every error uses the same shape (from `GlobalExceptionHandler`):

```json
{
  "timestamp": "2026-12-05T10:30:00",
  "status": 409,
  "error": "Conflict",
  "message": "Category already exists",
  "path": "/api/categories",
  "method": "POST",
  "errors": null
}
```

---

## 1. Create Category

Creates a new category. The image is optional.

`POST /api/categories`
`Content-Type: multipart/form-data`

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `categoryName` | text | yes | max 100 characters, unique |
| `image` | file | no | JPEG, PNG or WEBP, max 2 MB |

**Request**

```bash
curl -X POST "http://localhost:8080/api/categories" \
  -F "categoryName=Shoes" \
  -F "image=@/path/to/shoes.jpg"
```

**Success: `201 Created`**

```json
{
  "categoryId": 1,
  "categoryName": "Shoes",
  "imageName": "shoes.jpg",
  "imageType": "image/jpeg",
  "imageSize": 48213
}
```

**Errors**

| Status | Message | When |
|--------|---------|------|
| 400 | Category name is required | Name is missing or blank |
| 400 | Required parameter 'categoryName' is missing | `categoryName` field not sent |
| 400 | Category name must be at most 100 characters | Name too long |
| 400 | Only JPEG, PNG and WEBP images are allowed | Wrong image type |
| 400 | Category image must be smaller than 2 MB | Image too large |
| 400 | Unable to read category image | File could not be read |
| 409 | Category already exists | A category with this name exists |
| 413 | Uploaded file is too large. Please upload a smaller file | File exceeds the server upload limit |
| 415 | Content type ... is not supported | Request was not `multipart/form-data` |

---

## 2. Get All Categories

`GET /api/categories`

**Request**

```bash
curl "http://localhost:8080/api/categories"
```

**Success: `200 OK`** returns an array of category objects, sorted by `categoryId`. Returns an empty array `[]` when there are no categories.

```json
[
  {
    "categoryId": 1,
    "categoryName": "Shoes",
    "imageName": "shoes.jpg",
    "imageType": "image/jpeg",
    "imageSize": 48213
  },
  {
    "categoryId": 2,
    "categoryName": "Watches",
    "imageName": null,
    "imageType": null,
    "imageSize": null
  }
]
```

---

## 3. Get Category by ID

`GET /api/categories/{id}`

| Param | Type | Required |
|-------|------|----------|
| `id` | path | yes |

**Request**

```bash
curl "http://localhost:8080/api/categories/1"
```

**Success: `200 OK`** returns one category object.

**Errors**

| Status | Message | When |
|--------|---------|------|
| 400 | Parameter 'id' must be a valid Long | `id` is not a number |
| 404 | Category not found | No category with this ID |

---

## 4. Get Category Image

`GET /api/categories/{id}/image`

| Param | Type | Required |
|-------|------|----------|
| `id` | path | yes |

**Request**

```bash
curl "http://localhost:8080/api/categories/1/image" --output shoes.jpg
```

**Success: `200 OK`** returns the raw image bytes with `Content-Type` set to `image/jpeg`, `image/png` or `image/webp`. It can be used directly in HTML:

```html
<img src="http://localhost:8080/api/categories/1/image" alt="Shoes" />
```

**Errors**

| Status | Message | When |
|--------|---------|------|
| 404 | Category not found | No category with this ID |
| 404 | Category image not found | The category has no image |

---

## 5. Update Category Name

`PUT /api/categories/{id}`

| Param | Type | Required | Rules |
|-------|------|----------|-------|
| `id` | path | yes | |
| `categoryName` | query or form | yes | max 100 characters, unique |

**Request**

```bash
curl -X PUT "http://localhost:8080/api/categories/1?categoryName=Sneakers"
```

**Success: `200 OK`** returns the updated category object.

```json
{
  "categoryId": 1,
  "categoryName": "Sneakers",
  "imageName": "shoes.jpg",
  "imageType": "image/jpeg",
  "imageSize": 48213
}
```

**Errors**

| Status | Message | When |
|--------|---------|------|
| 400 | Category name is required | Name is blank |
| 400 | Required parameter 'categoryName' is missing | `categoryName` not sent |
| 400 | Category name must be at most 100 characters | Name too long |
| 404 | Category not found | No category with this ID |
| 409 | Category already exists | Another category already has this name |

Renaming a category to its own current name (even with different upper/lower case) is allowed.

---

## 6. Update Category Image

Replaces the existing image, or adds one if the category had none.

`PUT /api/categories/{id}/image`
`Content-Type: multipart/form-data`

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `id` | path | yes | |
| `image` | file | yes | JPEG, PNG or WEBP, max 2 MB |

**Request**

```bash
curl -X PUT "http://localhost:8080/api/categories/1/image" \
  -F "image=@/path/to/new-photo.png"
```

**Success: `200 OK`** returns the updated category object.

```json
{
  "categoryId": 1,
  "categoryName": "Sneakers",
  "imageName": "new-photo.png",
  "imageType": "image/png",
  "imageSize": 91520
}
```

**Errors**

| Status | Message | When |
|--------|---------|------|
| 400 | Required part 'image' is missing | No `image` file sent |
| 400 | Please choose an image to upload | The file is empty |
| 400 | Only JPEG, PNG and WEBP images are allowed | Wrong image type |
| 400 | Category image must be smaller than 2 MB | Image too large |
| 400 | Unable to read category image | File could not be read |
| 404 | Category not found | No category with this ID |
| 413 | Uploaded file is too large. Please upload a smaller file | File exceeds the server upload limit |

---

## 7. Delete Category

`DELETE /api/categories/{id}`

| Param | Type | Required |
|-------|------|----------|
| `id` | path | yes |

**Request**

```bash
curl -X DELETE "http://localhost:8080/api/categories/1"
```

**Success: `204 No Content`** (empty body).

**Errors**

| Status | Message | When |
|--------|---------|------|
| 404 | Category not found | No category with this ID |
| 409 | This data conflicts with an existing record ... | Other records (such as products) still reference this category |

---

## Frontend Flow

```
1. Category list page          -> GET  /api/categories
2. Show each picture           -> <img src="/api/categories/{categoryId}/image">
3. Admin adds a category       -> POST /api/categories   (name + optional image)
4. Admin renames a category    -> PUT  /api/categories/{id}?categoryName=...
5. Admin changes the picture   -> PUT  /api/categories/{id}/image
6. Admin deletes a category    -> DELETE /api/categories/{id}
```

If a category has no image (`imageType` is `null`), show a placeholder instead of calling the image endpoint, because it returns 404.