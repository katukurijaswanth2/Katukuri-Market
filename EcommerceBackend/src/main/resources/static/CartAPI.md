# Cart API

Base URL: `/api/cart`

Each user has exactly one cart. The cart row's id is the `cartId`. A cart is created automatically the first time a user views it or adds a product.

## Data model

| Table  | Column    | Notes                          |
|--------|-----------|--------------------------------|
| carts  | cart_id   | Primary key                    |
| carts  | user_id   | Foreign key to users, unique   |
| carts  | created_at / updated_at | Timestamps       |

Relationship: `User 1 : 1 Cart` and `Cart 1 : N CartItem`.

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

| Field      | Type   | Description                       |
|------------|--------|-----------------------------------|
| cartId     | Long   | Id of the user's cart             |
| userId     | Long   | Owner of the cart                 |
| cartItems  | Array  | Products in the cart (can be empty) |

---

## Endpoints

### 1. Get cart of a user

| Property     | Value                  |
|--------------|------------------------|
| Method       | `GET`                  |
| URL          | `/api/cart/{userId}`   |
| Request body | None                   |

**Description:** Returns all cart items of the given user. If the user has no cart yet, one is created and an empty list is returned.

**Example request**

```
GET /api/cart/501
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

**Empty cart response: 200 OK**

```json
{ "cartId": 102, "userId": 502, "cartItems": [] }
```

**Errors**

| Status | Reason          |
|--------|-----------------|
| 404    | User not found  |

---

### 2. Clear the whole cart

| Property     | Value                         |
|--------------|-------------------------------|
| Method       | `DELETE`                      |
| URL          | `/api/cart/{userId}/clear`    |
| Request body | None                          |

**Description:** Removes every item from the user's cart. The cart row itself stays, so the user keeps the same `cartId`.

**Example request**

```
DELETE /api/cart/501/clear
```

**Success response: 200 OK**

```json
{ "cartId": 101, "userId": 501, "cartItems": [] }
```

**Errors**

| Status | Reason                  |
|--------|-------------------------|
| 404    | Cart not found for user |

---

## Request type summary

| Action            | Method   | URL                        |
|-------------------|----------|----------------------------|
| View cart         | `GET`    | `/api/cart/{userId}`       |
| Clear cart        | `DELETE` | `/api/cart/{userId}/clear` |

Endpoints for adding, updating and removing individual products are documented in `CartItem_API.md`.

## Notes

- A `GET` request can create a cart row the first time it is called for a user.
- The `userId` currently comes from the URL, so anyone can view any cart. After adding authentication, read it from the logged-in user's token instead.