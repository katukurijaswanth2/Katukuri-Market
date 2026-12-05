# Cart Item API

Base URL: `/api/cart`

A cart item links one product to one cart with a quantity. A product can appear only once per cart (unique on `cart_id` + `product_id`). Adding the same product again increases its quantity.

## Data model

| Table       | Column       | Notes                                   |
|-------------|--------------|-----------------------------------------|
| cart_items  | cart_item_id | Primary key                             |
| cart_items  | cart_id      | Foreign key to carts                    |
| cart_items  | product_id   | Foreign key to products                 |
| cart_items  | quantity     | Must be at least 1, default 1           |

Relationship: `CartItem N : 1 Cart` and `CartItem N : 1 Product`.

## Request body (used by add and update)

```json
{
  "userId": 501,
  "productId": 15,
  "quantity": 1
}
```

| Field     | Type    | Required | Description                  |
|-----------|---------|----------|------------------------------|
| userId    | Long    | Yes      | Owner of the cart            |
| productId | Long    | Yes      | Product to add or change     |
| quantity  | Integer | Yes      | Amount of the product        |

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

---

## Endpoints

### 1. Add a product to the cart

| Property     | Value            |
|--------------|------------------|
| Method       | `POST`           |
| URL          | `/api/cart/add`  |
| Request body | JSON (see above) |

**Description:** Adds a product to the user's cart. If the user has no cart, one is created. If the product is already in the cart, the given quantity is added to the existing quantity.

**Example request**

```
POST /api/cart/add
Content-Type: application/json

{ "userId": 501, "productId": 15, "quantity": 1 }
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

| Status | Reason                                                       |
|--------|--------------------------------------------------------------|
| 400    | Quantity is missing or less than 1                           |
| 400    | Product is not available (deleted, unavailable or out of stock) |
| 404    | User not found                                               |
| 404    | Product not found                                            |

---

### 2. Update the quantity of a product

| Property     | Value              |
|--------------|--------------------|
| Method       | `PUT`              |
| URL          | `/api/cart/update` |
| Request body | JSON (see above)   |

**Description:** Sets the exact quantity of a product already in the cart. This replaces the old quantity; it does not add to it. If the quantity is 0 or less, the item is removed from the cart.

**Example request**

```
PUT /api/cart/update
Content-Type: application/json

{ "userId": 501, "productId": 15, "quantity": 5 }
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

| Status | Reason                  |
|--------|-------------------------|
| 404    | Cart not found for user |
| 404    | Item not in cart        |

---

### 3. Remove one product from the cart

| Property     | Value                                     |
|--------------|-------------------------------------------|
| Method       | `DELETE`                                  |
| URL          | `/api/cart/{userId}/items/{productId}`    |
| Request body | None                                      |

**Description:** Deletes a single product from the user's cart. Other items stay untouched.

**Example request**

```
DELETE /api/cart/501/items/15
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

| Status | Reason                  |
|--------|-------------------------|
| 404    | Cart not found for user |
| 404    | Item not in cart        |

---

## Request type summary

| Action                    | Method   | URL                                   | Body |
|---------------------------|----------|---------------------------------------|------|
| Add product               | `POST`   | `/api/cart/add`                       | JSON |
| Update quantity           | `PUT`    | `/api/cart/update`                    | JSON |
| Remove one product        | `DELETE` | `/api/cart/{userId}/items/{productId}`| None |

Endpoints for viewing and clearing the whole cart are documented in `Cart_API.md`.

## Behaviour summary

| Situation                                   | Result                                  |
|---------------------------------------------|-----------------------------------------|
| Add a product not yet in the cart           | New cart item is created                |
| Add a product already in the cart           | Quantity is increased                   |
| Update with quantity 1 or more              | Quantity is replaced                    |
| Update with quantity 0 or less              | Item is removed                         |
| Add a deleted or out-of-stock product       | Rejected with 400                       |

## Notes

- All error responses use standard HTTP status codes with the message in the response body.
- Stock quantity is not checked yet. Add a `stockQuantity` field to `Product` if you want to reject requests above the available stock.