<p align="center">
  <img src="building.svg" alt="Katukuri-Market is under construction" width="100%">
</p>

<h1 align="center">Katukuri-Market</h1>

<p align="center">
  A full-stack e-commerce app with a customer storefront and an admin dashboard.<br>
  <b>React</b> frontend &middot; <b>Java</b> REST API
</p>

<p align="center">
  <img alt="Status" src="https://img.shields.io/badge/status-work%20in%20progress-f5b700">
  <img alt="Frontend" src="https://img.shields.io/badge/frontend-React-61dafb">
  <img alt="Backend" src="https://img.shields.io/badge/backend-Java-b07219">
</p>

---

## Hi, and thanks for stopping by

This project is **still being built**, so you're looking at it mid-construction. I know a finished project needs a full README: setup steps, screenshots, API docs and a live demo. I'm saving that for when the features are done, so the docs match the final code instead of going out of date every week.

In the meantime, the code and the commit history show the work as it happens. Feel free to look around.

---

## Build progress

### Done
- [x] Navbar with logo, links, cart badge and profile card
- [x] JWT-based login state in the navbar
- [x] Live product search that filters as you type
- [x] Product list and product cards
- [x] Admin dashboard overview with stat cards and inventory report
- [x] Admin product management (add, edit, delete)
- [x] Recycle bin: restore or permanently delete products
- [x] Category management with image upload
- [x] Customer list in the admin panel

### Building now
- [ ] Home page hero section
- [ ] Shop by category section
- [ ] Shop page with filters and sorting
- [ ] Cart page

### Up next
- [ ] Checkout and payments
- [ ] Order history for customers
- [ ] Admin order management
- [ ] Product reviews and wishlist
- [ ] Deployment and live demo

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, React Router, Font Awesome, CSS |
| Backend | Java, Spring Boot, JWT authentication |
| Database | MySQL |

---

## Run it locally (quick version)

```bash
# backend
cd backend
mvn spring-boot:run

# frontend (in a second terminal)
cd frontend
npm install
npm run dev
```

You will need JDK 17+, Node 18+ and a MySQL database. Detailed setup, environment variables and API docs will be added with the full README.

---

## Coming with the full README

- Screenshots and a live demo link
- Complete setup guide and environment variables
- API reference
- Project structure walkthrough

---

<p align="center">
  Built by <b>Your Name</b> &middot; <a href="https://github.com/your-username">GitHub</a><br>
  <sub>If you have feedback or ideas, open an issue.</sub>
</p>
