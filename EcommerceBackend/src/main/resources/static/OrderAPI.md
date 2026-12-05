# Order API

Base URL: `/api/orders`

An order is created from the user's cart (checkout). The cart items are copied into order items, the price of each product is saved at that moment, and the cart is cleared. A user can have many orders.

## Data model

| Table        | Column            | Notes                                        |
|--------------|-------------------|----------------------------------------------|
| orders       | order_id          | Primary key                                  |
| orders       | user_id           | Foreign key to users                         |
| orders       | total_amount      | Sum of price x quantity of all items         |
| orders       | status            | PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED |
| orders       | shipping_address  | Delivery address                             |
| orders       | created_at / updated_at | Timestamps                             |
| order_items  | order_item_id     | Primary key                                  |
| order_items  | order_id          | Foreign key to orders                        |
| order_items  | product_id        | Foreign key to products                      |
| order_items  | quantity          | Quantity bought                              |
| order_items  | price_at_purchase | Product price when the order was placed      |

Relationships: `User 1 : N Order`, `Order 1 : N OrderItem`, `OrderItem N : 1 Product`.

The table is named `orders` because `order` is a reserved SQL keyword.

## Order status flow

```
PENDING -> CONFIRMED -> SHIPPED -> DELIVERED
   |           |
   +-----------+--> CANCELLED
```

| Status    | Meaning                                  |
|-----------|------------------------------------------|
| PENDING   | Order placed, waiting for confirmation   |
| CONFIRMED | Order confirmed (for example after payment) |
| SHIPPED   | Order handed to delivery                 |
| DELIVERED | Order received by the customer           |
| CANCELLED | Order cancelled                          |

A user can cancel only while the order is `PENDING` or `CONFIRMED`. A `CANCELLED` or `DELIVERED` order cannot be changed.

## Response format (used by all order endpoints)

```json
{
  "orderId": 9001,
  "userId": 501,
  "status": "PENDING",
  "totalAmount": 2499.00,
  "shippingAddress": "12 MG Road, Hyderabad",
  "createdAt": "2026-12-05T11:30:00",
  "orderItems": [
    {
      "productId": 15,
      "productName": "Headphones",
      "quantity": 3,
      "priceAtPurchase": 499.00,
      "subtotal": 1497.00
    },
    {
      "productId": 20,
      "productName": "Keyboard",
      "quantity": 2,
      "priceAtPurchase": 501.00,
      "subtotal": 1002.00
    }
  ]
}
```

| Field           | Type          | Description                              |
|-----------------|---------------|------------------------------------------|
| orderId         | Long          | Id of the order                          |
| userId          | Long          | User who placed the order                |
| status          | String        | Current order status                     |
| totalAmount     | Decimal       | Total price of the order                 |
| shippingAddress | String        | Delivery address                         |
| createdAt       | DateTime      | When the order was placed                |
| orderItems      | Array         | Products in the order                    |

---

## Endpoints

### 1. Place an order from the cart

| Property     | Value               |
|--------------|---------------------|
| Method       | `POST`              |
| URL          | `/api/orders/place` |
| Request body | JSON                |

**Description:** Converts all items in the user's cart into an order, calculates the total, saves the price of each product, and clears the cart. Everything happens in one transaction, so if any product is unavailable nothing is saved and the cart stays unchanged.

**Request body**

```json
{
  "userId": 501,
  "shippingAddress": "12 MG Road, Hyderabad"
}
```

| Field           | Type   | Required | Description        |
|-----------------|--------|----------|--------------------|
| userId          | Long   | Yes      | User placing the order |
| shippingAddress | String | Yes      | Delivery address   |

**Example request**

```
POST /api/orders/place
Content-Type: application/json

{ "userId": 501, "shippingAddress": "12 MG Road, Hyderabad" }
```

**Success response: 201 Created**

```json
{
  "orderId": 9001,
  "userId": 501,
  "status": "PENDING",
  "totalAmount": 2499.00,
  "shippingAddress": "12 MG Road, Hyderabad",
  "createdAt": "2026-12-05T11:30:00",
  "orderItems": [
    { "productId": 15, "productName": "Headphones", "quantity": 3, "priceAtPurchase": 499.00, "subtotal": 1497.00 },
    { "productId": 20, "productName": "Keyboard", "quantity": 2, "priceAtPurchase": 501.00, "subtotal": 1002.00 }
  ]
}
```

**Errors**

| Status | Reason                                                  |
|--------|---------------------------------------------------------|
| 400    | Cart is empty                                           |
| 400    | A product in the cart is deleted, unavailable or out of stock |
| 404    | Cart not found for user                                 |

---

### 2. Get all orders of a user

| Property     | Value                        |
|--------------|------------------------------|
| Method       | `GET`                        |
| URL          | `/api/orders/user/{userId}`  |
| Request body | None                         |

**Description:** Returns every order placed by the user, newest first. Returns an empty list if the user has no orders.

**Example request**

```
GET /api/orders/user/501
```

**Success response: 200 OK**

```json
[
  {
    "orderId": 9001,
    "userId": 501,
    "status": "PENDING",
    "totalAmount": 2499.00,
    "shippingAddress": "12 MG Road, Hyderabad",
    "createdAt": "2026-12-05T11:30:00",
    "orderItems": [
      { "productId": 15, "productName": "Headphones", "quantity": 3, "priceAtPurchase": 499.00, "subtotal": 1497.00 }
    ]
  }
]
```

---

### 3. Get one order

| Property     | Value                  |
|--------------|------------------------|
| Method       | `GET`                  |
| URL          | `/api/orders/{orderId}`|
| Request body | None                   |

**Description:** Returns the details of a single order.

**Example request**

```
GET /api/orders/9001
```

**Success response: 200 OK** (same format as the response above)

**Errors**

| Status | Reason          |
|--------|-----------------|
| 404    | Order not found |

---

### 4. Cancel an order

| Property     | Value                          |
|--------------|--------------------------------|
| Method       | `PUT`                          |
| URL          | `/api/orders/{orderId}/cancel` |
| Request body | None                           |

**Description:** Sets the order status to `CANCELLED`. Allowed only while the order is `PENDING` or `CONFIRMED`.

**Example request**

```
PUT /api/orders/9001/cancel
```

**Success response: 200 OK**

```json
{
  "orderId": 9001,
  "userId": 501,
  "status": "CANCELLED",
  "totalAmount": 2499.00,
  "shippingAddress": "12 MG Road, Hyderabad",
  "createdAt": "2026-12-05T11:30:00",
  "orderItems": [ ... ]
}
```

**Errors**

| Status | Reason                                                  |
|--------|---------------------------------------------------------|
| 400    | Order is already shipped, delivered or cancelled        |
| 404    | Order not found                                         |

---

### 5. Update order status (admin)

| Property     | Value                          |
|--------------|--------------------------------|
| Method       | `PUT`                          |
| URL          | `/api/orders/{orderId}/status` |
| Request body | JSON                           |

**Description:** Changes the status of an order, for example from `PENDING` to `SHIPPED`. A `CANCELLED` or `DELIVERED` order cannot be changed.

**Request body**

```json
{ "status": "SHIPPED" }
```

| Field  | Type   | Required | Allowed values                                          |
|--------|--------|----------|---------------------------------------------------------|
| status | String | Yes      | PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED       |

**Example request**

```
PUT /api/orders/9001/status
Content-Type: application/json

{ "status": "SHIPPED" }
```

**Success response: 200 OK**

```json
{
  "orderId": 9001,
  "userId": 501,
  "status": "SHIPPED",
  "totalAmount": 2499.00,
  "shippingAddress": "12 MG Road, Hyderabad",
  "createdAt": "2026-12-05T11:30:00",
  "orderItems": [ ... ]
}
```

**Errors**

| Status | Reason                              |
|--------|-------------------------------------|
| 400    | Order is already cancelled or delivered |
| 404    | Order not found                     |

---

## Request type summary

| Action                 | Method | URL                            | Body |
|------------------------|--------|--------------------------------|------|
| Place order from cart  | `POST` | `/api/orders/place`            | JSON |
| Get all orders of user | `GET`  | `/api/orders/user/{userId}`    | None |
| Get one order          | `GET`  | `/api/orders/{orderId}`        | None |
| Cancel order           | `PUT`  | `/api/orders/{orderId}/cancel` | None |
| Update status (admin)  | `PUT`  | `/api/orders/{orderId}/status` | JSON |

## Checkout flow

1. The user adds products to the cart (`POST /api/cart/add`).
2. The user places the order (`POST /api/orders/place`).
3. The order is saved with status `PENDING`, with the price of each product saved as `priceAtPurchase`.
4. The cart is cleared.
5. An admin moves the order through `CONFIRMED`, `SHIPPED` and `DELIVERED`, or the user cancels it.

## Notes

- Stock is not reduced at checkout yet. Add a `stockQuantity` field to `Product` to check and reduce stock inside `placeOrder`.
- Payment is not included. After adding payment, move the order to `CONFIRMED` once payment succeeds.
- The status endpoint should be restricted to admins, and `userId` should come from the logged-in user's token once authentication is added, so users cannot view or cancel other users' orders.
- All error responses use standard HTTP status codes with the message in the response body.