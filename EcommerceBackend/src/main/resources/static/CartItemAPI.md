# Cart Item API

Base URL: `/api/cart`

A cart item links one product to one cart with a quantity. A product can appear only once per cart (unique on `cart_id` + `product_id`). Adding the same product again increases its quantity.

## Authentication

All endpoints require a valid JWT in the request header:

```
Authorization: Bearer <token>
```

The user is identified **from the token**. The request body and URLs contain no `userId`.

| Status | Reason |
|--------|--------|
| 401 | Token missing, invalid or expired |
| 401 | Token's user no longer exists |

## Data model

| Table | Column | Notes |
|-------|--------|-------|
| cart_items | cart_item_id | Primary key |
| cart_items | cart_id | Foreign key to carts |
| cart_items | product_id | Foreign key to products |
| cart_items | quantity | Must be at least 1, default 1 |

Relationships: CartItem N : 1 Cart and CartItem N : 1 Product. The owner of a cart item is found through its cart (`cart.user_id`).

## Request body (used by add and update)

```json
{
  "productId": 15,
  "quantity": 1
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| productId | Long | Yes | Product to add or change |
| quantity | Integer | Yes | Amount of the product |

## Response format (all endpoints return the full cart)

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

## Endpoints

### 1. Add a product to the cart

| Property | Value |
|----------|-------|
| Method | POST |
| URL | `/api/cart/add` |
| Request body | JSON (see above) |

Adds a product to the logged-in user's cart. If the user has no cart, one is created (only after the product is validated). If the product is already in the cart, the given quantity is added to the existing quantity.

**Example request**

```
POST /api/cart/add
Authorization: Bearer <token>
Content-Type: application/json

{ "productId": 15, "quantity": 1 }
```

**Success response: 200 OK**

```json
{
  "cartId": 101,
  "userId": 501,
  "cartItems": [
    { "productId": 15, "quantity": 4 }
  ]
}
```

**Errors**

| Status | Reason |
|--------|--------|
| 400 | Product id is missing |
| 400 | Quantity is missing or less than 1 |
| 400 | Product is not available (deleted, unavailable or out of stock) |
| 401 | Not authenticated |
| 404 | Product not found |
| 404 | User not found |

### 2. Update the quantity of a product

| Property | Value |
|----------|-------|
| Method | PUT |
| URL | `/api/cart/update` |
| Request body | JSON (see above) |

Sets the exact quantity of a product already in the cart. This replaces the old quantity; it does not add to it. If the quantity is 0 or less, the item is removed from the cart.

**Example request**

```
PUT /api/cart/update
Authorization: Bearer <token>
Content-Type: application/json

{ "productId": 15, "quantity": 5 }
```

**Success response: 200 OK**

```json
{
  "cartId": 101,
  "userId": 501,
  "cartItems": [
    { "productId": 15, "quantity": 5 }
  ]
}
```

**Errors**

| Status | Reason |
|--------|--------|
| 400 | Product id or quantity is missing |
| 401 | Not authenticated |
| 404 | Cart not found for user |
| 404 | Item not in cart |

### 3. Remove one product from the cart

| Property | Value |
|----------|-------|
| Method | DELETE |
| URL | `/api/cart/items/{productId}` |
| Request body | None |

Deletes a single product from the logged-in user's cart. Other items stay untouched.

**Example request**

```
DELETE /api/cart/items/15
Authorization: Bearer <token>
```

**Success response: 200 OK**

```json
{
  "cartId": 101,
  "userId": 501,
  "cartItems": [
    { "productId": 20, "quantity": 2 }
  ]
}
```

**Errors**

| Status | Reason |
|--------|--------|
| 401 | Not authenticated |
| 404 | Cart not found for user |
| 404 | Item not in cart |

## Request summary

| Action | Method | URL | Body |
|--------|--------|-----|------|
| Add product | POST | `/api/cart/add` | JSON |
| Update quantity | PUT | `/api/cart/update` | JSON |
| Remove one product | DELETE | `/api/cart/items/{productId}` | None |

Endpoints for viewing and clearing the whole cart are in `CartAPI.md`.

## Behaviour summary

| Situation | Result |
|-----------|--------|
| Add a product not yet in the cart | New cart item is created |
| Add a product already in the cart | Quantity is increased |
| Update with quantity 1 or more | Quantity is replaced |
| Update with quantity 0 or less | Item is removed |
| Add a deleted, unavailable or out-of-stock product | Rejected with 400 |
| Request without a valid token | Rejected with 401 |

## Notes

- All error responses use standard HTTP status codes with the message in the response body.
- Stock quantity is not checked yet. Add a `stockQuantity` field to Product if you want to reject requests above the available stock.
- A user can only change their own cart, because the cart is always looked up from the token.