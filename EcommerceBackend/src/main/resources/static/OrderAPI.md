# Order API
 
Base URL: `/api/orders`
 
All endpoints require a valid JWT in the header: `Authorization: Bearer <token>`. The user is identified from the token, so `userId` is never sent in a request body.
 
An order is created from the logged-in user's cart (checkout). The cart items are copied into order items, the price of each product is saved at that moment, the cart is cleared, and an email with the order details is sent to the admin. A user can have many orders.
 
## Access rules
 
| Role | Can do |
|------|--------|
| USER | Place orders, view and cancel **their own** orders |
| ADMIN | Everything a user can, plus view all orders, view any user's orders, and update order status |
 
| Status | Meaning |
|--------|---------|
| 401 | Missing, invalid or expired token |
| 403 | Logged in, but not allowed (for example, viewing another user's order, or a non-admin calling an admin endpoint) |
 
## Data model
 
| Table | Column | Notes |
|-------|--------|-------|
| orders | order_id | Primary key |
| orders | user_id | Foreign key to users |
| orders | total_amount | Sum of price x quantity of all items |
| orders | status | PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED |
| orders | shipping_address | Delivery address |
| orders | created_at / updated_at | Timestamps |
| order_items | order_item_id | Primary key |
| order_items | order_id | Foreign key to orders |
| order_items | product_id | Foreign key to products |
| order_items | quantity | Quantity bought |
| order_items | price_at_purchase | Product price when the order was placed |
 
Relationships: User 1 : N Order, Order 1 : N OrderItem, OrderItem N : 1 Product.
 
The table is named `orders` because `order` is a reserved SQL keyword.
 
## Order status flow
 
```
PENDING -> CONFIRMED -> SHIPPED -> DELIVERED
   |           |
   +-----------+--> CANCELLED
```
 
| Status | Meaning |
|--------|---------|
| PENDING | Order placed, waiting for confirmation |
| CONFIRMED | Order confirmed (for example after payment) |
| SHIPPED | Order handed to delivery |
| DELIVERED | Order received by the customer |
| CANCELLED | Order cancelled |
 
A user can cancel only while the order is PENDING or CONFIRMED. A CANCELLED or DELIVERED order cannot be changed.
 
## Response format (used by all order endpoints)
 
```json
{
  "orderId": 9001,
  "userId": 501,
  "status": "PENDING",
  "totalAmount": 2499.00,
  "shippingAddress": "12 MG Road, Hyderabad",
  "createdAt": "2026-12-20T11:30:00",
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
 
| Field | Type | Description |
|-------|------|-------------|
| orderId | Long | Id of the order |
| userId | Long | User who placed the order |
| status | String | Current order status |
| totalAmount | Decimal | Total price of the order |
| shippingAddress | String | Delivery address |
| createdAt | DateTime | When the order was placed |
| orderItems | Array | Products in the order |
 
## Endpoints
 
### 1. Place an order from the cart
 
| Property | Value |
|----------|-------|
| Method | POST |
| URL | `/api/orders/place` |
| Auth | Any logged-in user |
| Request body | JSON |
 
**Description:** Converts all items in the logged-in user's cart into an order, calculates the total, saves the price of each product, and clears the cart. Everything happens in one transaction, so if any product is unavailable nothing is saved and the cart stays unchanged. After the transaction commits, an email with the customer details, shipping address, items and total is sent to the admin in the background. A failed email never cancels the order.
 
**Request body**
 
```json
{
  "shippingAddress": "12 MG Road, Hyderabad"
}
```
 
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| shippingAddress | String | Yes | Delivery address |
 
**Example request**
 
```
POST /api/orders/place
Authorization: Bearer <token>
Content-Type: application/json
 
{ "shippingAddress": "12 MG Road, Hyderabad" }
```
 
**Success response:** `201 Created` (response format above)
 
**Errors**
 
| Status | Reason |
|--------|--------|
| 400 | Shipping address is missing or blank |
| 400 | Cart is empty |
| 400 | A product in the cart is deleted, unavailable or out of stock |
| 401 | Missing, invalid or expired token |
| 404 | User or cart not found |
 
### 2. Get my orders
 
| Property | Value |
|----------|-------|
| Method | GET |
| URL | `/api/orders/my` |
| Auth | Any logged-in user |
| Request body | None |
 
**Description:** Returns every order placed by the logged-in user, newest first. Returns an empty list if there are none.
 
**Example request**
 
```
GET /api/orders/my
Authorization: Bearer <token>
```
 
**Success response:** `200 OK`
 
```json
[
  {
    "orderId": 9001,
    "userId": 501,
    "status": "PENDING",
    "totalAmount": 2499.00,
    "shippingAddress": "12 MG Road, Hyderabad",
    "createdAt": "2026-12-20T11:30:00",
    "orderItems": [
      { "productId": 15, "productName": "Headphones", "quantity": 3, "priceAtPurchase": 499.00, "subtotal": 1497.00 }
    ]
  }
]
```
 
**Errors**
 
| Status | Reason |
|--------|--------|
| 401 | Missing, invalid or expired token |
 
### 3. Get all orders of a user
 
| Property | Value |
|----------|-------|
| Method | GET |
| URL | `/api/orders/user/{userId}` |
| Auth | That user, or an admin |
| Request body | None |
 
**Description:** Returns every order placed by the given user, newest first. A normal user can only request their own `userId`.
 
**Example request**
 
```
GET /api/orders/user/501
Authorization: Bearer <token>
```
 
**Success response:** `200 OK` (list, same format as endpoint 2)
 
**Errors**
 
| Status | Reason |
|--------|--------|
| 401 | Missing, invalid or expired token |
| 403 | A normal user requested another user's orders |
 
### 4. Get all orders in the shop (admin)
 
| Property | Value |
|----------|-------|
| Method | GET |
| URL | `/api/orders` |
| Auth | ADMIN only |
| Request body | None |
 
**Description:** Returns every order from every customer, newest first.
 
**Example request**
 
```
GET /api/orders
Authorization: Bearer <admin-token>
```
 
**Success response:** `200 OK` (list, same format as endpoint 2)
 
**Errors**
 
| Status | Reason |
|--------|--------|
| 401 | Missing, invalid or expired token |
| 403 | The user is not an admin |
 
### 5. Get one order
 
| Property | Value |
|----------|-------|
| Method | GET |
| URL | `/api/orders/{orderId}` |
| Auth | The order's owner, or an admin |
| Request body | None |
 
**Description:** Returns the details of a single order.
 
**Example request**
 
```
GET /api/orders/9001
Authorization: Bearer <token>
```
 
**Success response:** `200 OK` (response format above)
 
**Errors**
 
| Status | Reason |
|--------|--------|
| 401 | Missing, invalid or expired token |
| 403 | The order belongs to another user |
| 404 | Order not found |
 
### 6. Cancel an order
 
| Property | Value |
|----------|-------|
| Method | PUT |
| URL | `/api/orders/{orderId}/cancel` |
| Auth | The order's owner, or an admin |
| Request body | None |
 
**Description:** Sets the order status to CANCELLED. Allowed only while the order is PENDING or CONFIRMED.
 
**Example request**
 
```
PUT /api/orders/9001/cancel
Authorization: Bearer <token>
```
 
**Success response:** `200 OK`
 
```json
{
  "orderId": 9001,
  "userId": 501,
  "status": "CANCELLED",
  "totalAmount": 2499.00,
  "shippingAddress": "12 MG Road, Hyderabad",
  "createdAt": "2026-12-20T11:30:00",
  "orderItems": [ ... ]
}
```
 
**Errors**
 
| Status | Reason |
|--------|--------|
| 400 | Order is already shipped, delivered or cancelled |
| 401 | Missing, invalid or expired token |
| 403 | The order belongs to another user |
| 404 | Order not found |
 
### 7. Update order status (admin)
 
| Property | Value |
|----------|-------|
| Method | PUT |
| URL | `/api/orders/{orderId}/status` |
| Auth | ADMIN only |
| Request body | JSON |
 
**Description:** Changes the status of an order, for example from PENDING to SHIPPED. A CANCELLED or DELIVERED order cannot be changed.
 
**Request body**
 
```json
{ "status": "SHIPPED" }
```
 
| Field | Type | Required | Allowed values |
|-------|------|----------|----------------|
| status | String | Yes | PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED |
 
**Example request**
 
```
PUT /api/orders/9001/status
Authorization: Bearer <admin-token>
Content-Type: application/json
 
{ "status": "SHIPPED" }
```
 
**Success response:** `200 OK`
 
```json
{
  "orderId": 9001,
  "userId": 501,
  "status": "SHIPPED",
  "totalAmount": 2499.00,
  "shippingAddress": "12 MG Road, Hyderabad",
  "createdAt": "2026-12-20T11:30:00",
  "orderItems": [ ... ]
}
```
 
**Errors**
 
| Status | Reason |
|--------|--------|
| 400 | Status is missing |
| 400 | Order is already cancelled or delivered |
| 401 | Missing, invalid or expired token |
| 403 | The user is not an admin |
| 404 | Order not found |
 
## Request type summary
 
| Action | Method | URL | Auth | Body |
|--------|--------|-----|------|------|
| Place order from cart | POST | `/api/orders/place` | Logged-in user | JSON |
| Get my orders | GET | `/api/orders/my` | Logged-in user | None |
| Get orders of a user | GET | `/api/orders/user/{userId}` | That user or admin | None |
| Get all orders | GET | `/api/orders` | Admin | None |
| Get one order | GET | `/api/orders/{orderId}` | Owner or admin | None |
| Cancel order | PUT | `/api/orders/{orderId}/cancel` | Owner or admin | None |
| Update status | PUT | `/api/orders/{orderId}/status` | Admin | JSON |
 
## Checkout flow
 
1. The user logs in and receives a JWT.
2. The user adds products to the cart (`POST /api/cart/add`).
3. The user places the order (`POST /api/orders/place`) with the shipping address.
4. The order is saved with status PENDING, and the price of each product is saved as `priceAtPurchase`.
5. The cart is cleared.
6. After the database commit, the admin receives an email with the customer, address, items and total.
7. An admin moves the order through CONFIRMED, SHIPPED and DELIVERED, or the user cancels it.
 
## Admin email
 
Sent to the address in the `admin.email` property (`ADMIN_EMAIL` environment variable).
 
| Part | Content |
|------|---------|
| Subject | `New order #<orderId> from <customer name>` |
| Reply-To | The customer's email, so the admin can reply directly |
| Body | Order id and date, customer name, email, phone, shipping address, a table of items (name, quantity, price, subtotal) and the total |
 
The email is sent asynchronously (`@EnableAsync`) and only after the order transaction commits. If sending fails, the error is logged and the order is not affected.
 
## Notes
 
- Stock is not reduced at checkout yet. Add a `stockQuantity` field to `Product` to check and reduce stock inside `placeOrder`.
- Payment is not included. After adding payment, move the order to CONFIRMED once payment succeeds.
- The JWT `sub` claim holds the user's email, and `CurrentUser.id(jwt)` turns it into the user id. Tokens expire after `jwt.expiry-seconds` (10000 seconds, about 2.8 hours), after which the user must log in again.
- All error responses use standard HTTP status codes with the message in the response body.
 