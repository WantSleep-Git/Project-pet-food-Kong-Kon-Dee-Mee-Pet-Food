# 🐾 Kong Kon Dee Mee Pet Food — Full-Stack Web Application

A full-stack organic pet food catalog and admin management system developed as a university team project (ITDS242). The platform allows users to browse, search, and filter pet food products by category and rating, while providing staff and administrators with a role-based portal for full CRUD management of inventory and user accounts.

> **Portfolio Note:** This repository is maintained for internship application review. Please check the **Setup & Installation** section below to run the project locally.

---

## ✨ Key Features

### Public Catalog (Customer View)
* **Home Page:** Features a hero banner, quick category navigation (`Cats`, `Dogs`, `Birds`, `Exotics`), randomized featured products from the database, and a live **Random Dog Photo** widget powered by the **Dog CEO Public API** with graceful image fallback.
* **Search & Filter:** Dynamic keyword search (by product name or ID), multi-criteria filtering (animal category and minimum rating), and client-side pagination.
* **Product Details:** Dedicated detail view displaying product image, category, status, star rating, price, net contents, ingredients, origin, and image source link.
* **About Us / Team Page:** Displays team member profiles, roles, contact emails, and external Facebook links.

### Staff & Admin Portal (Authenticated View)
* **Session-Based Authentication:** Secure admin login (`Email` & `Password`) with show/hide password toggle and route protection in the frontend.
* **Product Inventory Management:** View all products in a paginated table, filter by category/status, and perform full **CRUD** operations (`Add`, `Update`, `Delete`) with live image preview when adding new products.
* **User & Access Management:** Search and filter staff/admin accounts by role (`Owner`, `Manager`, `Stock`, `IT Support`), and manage accounts (`Add`, `Update`, `Delete`) including optional Facebook profile links.

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React (Create React App), JavaScript (ES6+), Vanilla CSS (CSS `:root` variables), Axios, Fetch API, Font Awesome |
| **Backend** | Node.js, Express.js |
| **Database** | MySQL |
| **External API** | [Dog CEO API](https://dog.ceo/dog-api/) (Public REST API for random dog images) |

---

## 📂 Project Structure

```text
691-itds242-project-phase-ii-group-14/
├── sec1_gr1_fe_src/
│   ├── FrontEnd/                 # React Frontend application
│   │   ├── public/               # Static assets & fallback images
│   │   └── src/
│   │       ├── components/       # Reusable UI components (e.g., Navbar)
│   │       ├── pages/            # HomePage, SearchProduct, ProductDetail,
│   │       │                     # ProductManagement, AddProduct, UserManagement,
│   │       │                     # AboutTeam, AdminLogin
│   │       ├── services/         # Centralized API service (apiService.js)
│   │       ├── styles/           # Modular CSS files & theme variables
│   │       └── App.jsx           # Main routing & auth state controller
│   └── BackEnd/                  # Node.js / Express server
│       ├── backend.js            # REST API endpoints & DB connection
│       └── .env                  # Environment variables (DB credentials, port)
├── sec1_gr1_ws_src/              # Web service source (apiService.js)
├── sec1_gr1_database.sql         # MySQL schema & seed data
└── README.md
```
