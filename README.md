# EMS — E-Commerce Management System

EMS is a powerful, modern E-Commerce Management System designed for internal administration. It provides a centralized dashboard to manage orders, track inventory across multiple warehouses, coordinate with suppliers, and monitor shipments in real-time.

---

## 🚀 Features

### 🔐 Admin Dashboard (`dashboard.html`)
- **Dashboard Overview**: Key performance indicators (Total Revenue, Active Orders, Pending Shipments, Low Stock Alerts).
- **Order Management**: Real-time tracking of customer orders and payment statuses.
- **Inventory Control**: Comprehensive view of product stock levels with automated low-stock flagging.
- **Warehouse Management**: Monitor capacity utilization (%) and SKU distribution across facilities.
- **Supplier Directory**: Manage supplier relationships, ratings, and wholesale costs.
- **Shipment Tracking**: Track carrier information, tracking numbers, and ETAs.

### 🛒 Customer Portal (`customer.html`)
- **Product Catalog**: Browse all products with prices, stock levels, and sorting options.
- **Shopping Cart**: Add/remove items, adjust quantities, select payment method.
- **Place Orders**: Full transactional checkout that creates Order, Payment, and Shipment records and deducts stock.
- **My Orders**: View personal order history with line items, payment status, and shipment tracking.
- **User Profile**: View account details and shipping address.
- **Multi-User Support**: Switch between existing users via dropdown.

---

## 🛠️ Tech Stack

### Frontend
- **HTML5 & Vanilla CSS**: Core structure and design.
- **Tailwind CSS**: Utility-first styling for a premium UI.
- **Alpine.js**: Lightweight JavaScript framework for reactive components and state management.
- **Font Awesome 6**: Rich iconography.
- **Google Fonts (Inter)**: Modern, clean typography.

### Backend
- **Node.js & Express**: High-performance REST API.
- **MySQL**: Relational database for structured data storage.
- **CORS**: Secure cross-origin resource sharing for frontend-backend communication.

---

## 📦 Project Structure

```text
DBMS/
├── backend/                # Express API Server
│   ├── routes/             # API Endpoints
│   │   ├── orders.js       # Admin order listing
│   │   ├── inventory.js    # Inventory & low-stock alerts
│   │   ├── warehouse.js    # Warehouse capacity
│   │   ├── suppliers.js    # Supplier directory
│   │   ├── shipments.js    # Shipment tracking
│   │   ├── stats.js        # KPI stats
│   │   └── customer.js     # Customer portal API (products, cart, orders)
│   ├── db.js               # Database Connection Pool
│   ├── server.js           # Entry point for backend
│   └── package.json        # Backend dependencies
├── index_old.html          # Landing Page
├── dashboard.html          # Admin Dashboard Interface
├── customer.html           # Customer Portal / Storefront
├── dbmscp_setup.sql        # Database initialization script
├── verify.sql              # SQL for data verification
└── README.md               # Project documentation
```

---

## ⚙️ Setup & Installation

Follow these steps to get the project running on your local machine.

### 1. Prerequisites
- **Node.js** (v16.x or higher)
- **MySQL Server** (v8.0 or higher)

### 2. Database Setup
1. Open your MySQL client (Workbench, Terminal, etc.).
2. Run the commands in `dbmscp_setup.sql`. This will:
   - Create the `dbmscp` database.
   - Setup all necessary tables (Users, Orders, Products, Warehouses, etc.).
   - Populate them with sample data for exploration.

### 3. Backend Configuration
1. Navigate to the `backend/` directory.
2. Edit `db.js` and update your database credentials:
   ```javascript
   const pool = mysql.createPool({
       host:     'localhost',
       user:     'YOUR_MYSQL_USERNAME',
       password: 'YOUR_MYSQL_PASSWORD',
       database: 'dbmscp',
       port:     3306
   });
   ```

### 4. Install Dependencies & Start Server
Open your terminal in the `backend/` directory:
```bash
# Install required Node.js packages
npm install

# Start the server (Development mode with --watch)
npm run dev
```
The server will start at `http://localhost:3000`.

### 5. Launch the Dashboard
Simply open `dashboard.html` in any modern web browser (Chrome, Edge, Firefox, etc.).

---

## 🐞 Troubleshooting

- **Backend Offline Banner**: If the dashboard shows a "Backend offline" message at the bottom right, ensure your Node.js server is running via `npm run dev`.
- **Database Connection Error**: Double-check your credentials in `backend/db.js` and ensure the MySQL service is active.
- **CORS Issues**: The backend is pre-configured with CORS for development. Ensure you are not blocking cross-site requests in your browser settings.

---

## 📜 License
This project is for internal use. Distributed for development and management purposes.
