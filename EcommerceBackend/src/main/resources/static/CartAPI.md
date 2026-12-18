# Cart API

Base URL: `/api/cart`

Each user has exactly one cart. The cart row's id is the `cartId`. A cart is created automatically the first time a user views it or adds a product.

## Authentication

All cart endpoints require a valid JWT in the request header:

```
Authorization: Bearer <token>
```

The user is identified **from the token**. No `userId` is sent in the URL or body, so a user can only see and change their own cart.

| Status | Reason |
|--------|--------|
| 401 | Token missing, invalid or expired |
| 401 | Token's user no longer exists |

## Data model

| Table | Column | Notes |
|-------|--------|-------|
| carts | cart_id | Primary key |
| carts | user_id | Foreign key to users, unique |
| carts | created_at / updated_at | Timestamps |

Relationships: User 1 : 1 Cart and Cart 1 : N CartItem.

## Response format (used by all cart endpoints)

```json
{
  "cartId": 101,
  "userId": 501,
  "cartItems": [
    { "productId": 15, "quantity": 3 },
    { "productId": 20, "quantity": 2 }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| cartId | Long | Id of the user's cart |
| userId | Long | Owner of the cart (from the token) |
| cartItems | Array | Products in the cart (can be empty) |

## Endpoints

### 1. Get my cart

| Property | Value |
|----------|-------|
| Method | GET |
| URL | `/api/cart` |
| Request body | None |

Returns all items in the logged-in user's cart. If the user has no cart yet, one is created and an empty list is returned. Call this right after login and on page refresh.

**Example request**

```
GET /api/cart
Authorization: Bearer <token>
```

**Success response: 200 OK**

```json
{
  "cartId": 101,
  "userId": 501,
  "cartItems": [
    { "productId": 15, "quantity": 3 },
    { "productId": 20, "quantity": 2 }
  ]
}
```

**Empty cart: 200 OK**

```json
{ "cartId": 102, "userId": 502, "cartItems": [] }
```

**Errors**

| Status | Reason |
|--------|--------|
| 401 | Not authenticated |
| 404 | User not found |

### 2. Clear my cart

| Property | Value |
|----------|-------|
| Method | DELETE |
| URL | `/api/cart/clear` |
| Request body | None |

Removes every item from the logged-in user's cart. The cart row itself stays, so the user keeps the same `cartId`.

**Example request**

```
DELETE /api/cart/clear
Authorization: Bearer <token>
```

**Success response: 200 OK**

```json
{ "cartId": 101, "userId": 501, "cartItems": [] }
```

**Errors**

| Status | Reason |
|--------|--------|
| 401 | Not authenticated |
| 404 | Cart not found for user |

## Request summary

| Action | Method | URL |
|--------|--------|-----|
| View cart | GET | `/api/cart` |
| Clear cart | DELETE | `/api/cart/clear` |

Endpoints for adding, updating and removing individual products are in `CartItemAPI.md`.

## Notes

- A GET request can create a cart row the first time it is called for a user.
- All error responses use standard HTTP status codes with the message in the response body.