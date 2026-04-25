-- =============================================================
--  EMS — E-Commerce Management System
--  Complete Database Setup: Schema + Dummy Data
--  MySQL 8.0  |  Database: dbmscp
-- =============================================================

DROP DATABASE IF EXISTS dbmscp;
CREATE DATABASE dbmscp
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;
USE dbmscp;

-- =============================================================
--  TABLE DEFINITIONS  (11 tables, fully normalised to 3NF)
-- =============================================================

-- 1. Users
CREATE TABLE Users (
    UserID          INT PRIMARY KEY,
    First_Name      VARCHAR(50)  NOT NULL,
    Middle_Name     VARCHAR(50),
    Last_Name       VARCHAR(50)  NOT NULL,
    Email           VARCHAR(100) UNIQUE NOT NULL,
    Age             INT          CHECK (Age >= 18),
    Street          VARCHAR(100),
    City            VARCHAR(50),
    State           VARCHAR(50),
    Zip_Code        VARCHAR(20)
);

-- 2. User Phone Numbers (multi-valued attribute → separate table)
CREATE TABLE User_PhoneNumbers (
    UserID      INT,
    PhoneNumber VARCHAR(20) NOT NULL,
    PRIMARY KEY (UserID, PhoneNumber),
    FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE
);

-- 3. Supplier
CREATE TABLE Supplier (
    SupplierID            INT PRIMARY KEY,
    Supplier_Name         VARCHAR(100) NOT NULL,
    Supplier_Rating       DECIMAL(3,2) CHECK (Supplier_Rating BETWEEN 0.00 AND 5.00),
    Supplier_Email        VARCHAR(100) UNIQUE NOT NULL,
    Supplier_PhoneNumber  VARCHAR(20)  NOT NULL,
    Street                VARCHAR(100),
    City                  VARCHAR(50),
    State                 VARCHAR(50),
    Country               VARCHAR(50)  NOT NULL
);

-- 4. Warehouse
CREATE TABLE Warehouse (
    Warehouse_ID           INT PRIMARY KEY,
    Warehouse_name         VARCHAR(100) NOT NULL UNIQUE,
    Warehouse_Capacity     INT          CHECK (Warehouse_Capacity > 0),
    Warehouse_PhoneNumber  VARCHAR(20)  NOT NULL,
    Street                 VARCHAR(100),
    City                   VARCHAR(50),
    State                  VARCHAR(50),
    Zip_Code               VARCHAR(20)
);

-- 5. Product
CREATE TABLE Product (
    Product_ID    INT PRIMARY KEY,
    Product_Name  VARCHAR(100)   NOT NULL,
    Quantity      INT            NOT NULL CHECK (Quantity >= 0),
    Price         DECIMAL(10,2)  NOT NULL CHECK (Price >= 0.00),
    Dimensions    VARCHAR(100),
    Weight        DECIMAL(10,2)  CHECK (Weight > 0.00)
);

-- 6. Supplier_Product  (which supplier provides which product)
CREATE TABLE Supplier_Product (
    SupplierID      INT,
    Product_ID      INT,
    Wholesale_Cost  DECIMAL(10,2) NOT NULL CHECK (Wholesale_Cost >= 0.00),
    PRIMARY KEY (SupplierID, Product_ID),
    FOREIGN KEY (SupplierID)  REFERENCES Supplier(SupplierID) ON DELETE CASCADE,
    FOREIGN KEY (Product_ID)  REFERENCES Product(Product_ID)  ON DELETE CASCADE
);

-- 7. Product_Images  (multi-valued attribute)
CREATE TABLE Product_Images (
    Product_ID    INT,
    ProductImage  VARCHAR(255) NOT NULL,
    PRIMARY KEY (Product_ID, ProductImage),
    FOREIGN KEY (Product_ID) REFERENCES Product(Product_ID) ON DELETE CASCADE
);

-- 8. Orders
CREATE TABLE Orders (
    Order_ID      INT PRIMARY KEY,
    Order_Date    DATE         NOT NULL DEFAULT (CURRENT_DATE),
    Order_Status  VARCHAR(50)  NOT NULL DEFAULT 'Pending'
                  CHECK (Order_Status IN ('Pending','Processing','Shipped','Delivered','Cancelled')),
    TotalAmount   DECIMAL(12,2) CHECK (TotalAmount >= 0.00),
    UserID        INT          NOT NULL,
    FOREIGN KEY (UserID) REFERENCES Users(UserID)
);

-- 9. Payment  (1-to-1 with Orders)
CREATE TABLE Payment (
    Payment_ID            INT PRIMARY KEY,
    PaymentTransactionID  VARCHAR(100)  UNIQUE NOT NULL,
    PaymentAmount         DECIMAL(12,2) NOT NULL CHECK (PaymentAmount > 0.00),
    PaymentCurrency       VARCHAR(10)   DEFAULT 'INR',
    PaymentDate           DATE          NOT NULL DEFAULT (CURRENT_DATE),
    PaymentMethod         VARCHAR(50)   NOT NULL
                          CHECK (PaymentMethod IN ('Credit Card','Debit Card','UPI','PayPal','Cash on Delivery')),
    PaymentStatus         VARCHAR(50)   NOT NULL DEFAULT 'Pending'
                          CHECK (PaymentStatus IN ('Success','Failed','Pending','Refunded')),
    Order_ID              INT           UNIQUE NOT NULL,
    FOREIGN KEY (Order_ID) REFERENCES Orders(Order_ID) ON DELETE CASCADE
);

-- 10. Shipment  (1-to-1 with Orders)
CREATE TABLE Shipment (
    ShipmentID        INT PRIMARY KEY,
    TrackingNumber    VARCHAR(100) UNIQUE,
    Carrier           VARCHAR(100) NOT NULL,
    ShippedDate       DATE,
    EstimatedArrival  DATE,
    ShipmentStatus    VARCHAR(50)  NOT NULL DEFAULT 'Processing'
                      CHECK (ShipmentStatus IN ('Processing','Dispatched','In Transit','Delivered','Returned')),
    Order_ID          INT          UNIQUE NOT NULL,
    Warehouse_ID      INT,
    FOREIGN KEY (Order_ID)     REFERENCES Orders(Order_ID)       ON DELETE CASCADE,
    FOREIGN KEY (Warehouse_ID) REFERENCES Warehouse(Warehouse_ID) ON DELETE SET NULL
);

-- 11. Order_Product  (M:N Orders ↔ Product)
CREATE TABLE Order_Product (
    Order_ID          INT,
    Product_ID        INT,
    Quantity_Ordered  INT NOT NULL DEFAULT 1 CHECK (Quantity_Ordered > 0),
    PRIMARY KEY (Order_ID, Product_ID),
    FOREIGN KEY (Order_ID)   REFERENCES Orders(Order_ID)   ON DELETE CASCADE,
    FOREIGN KEY (Product_ID) REFERENCES Product(Product_ID) ON DELETE CASCADE
);

-- 12. Warehouse_Product  (M:N Warehouse ↔ Product — stock levels)
CREATE TABLE Warehouse_Product (
    Warehouse_ID  INT,
    Product_ID    INT,
    Stock_Level   INT NOT NULL DEFAULT 0 CHECK (Stock_Level >= 0),
    PRIMARY KEY (Warehouse_ID, Product_ID),
    FOREIGN KEY (Warehouse_ID) REFERENCES Warehouse(Warehouse_ID) ON DELETE CASCADE,
    FOREIGN KEY (Product_ID)   REFERENCES Product(Product_ID)      ON DELETE CASCADE
);


-- =============================================================
--  DUMMY DATA  (realistic, self-consistent across all tables)
-- =============================================================

-- ─── Users (8 customers) ────────────────────────────────────
INSERT INTO Users VALUES
(1, 'Alice',   'Marie',  'Freeman',   'alice.freeman@email.com',  29, '142 Maple Ave',     'Chicago',      'IL', '60601'),
(2, 'Marcus',  NULL,     'Chen',      'marcus.chen@email.com',    34, '88 Ocean Drive',     'Los Angeles',  'CA', '90001'),
(3, 'Sarah',   'Anne',   'Jenkins',   'sarah.jenkins@email.com',  27, '5 Elm Street',       'New York',     'NY', '10001'),
(4, 'James',   NULL,     'Wilson',    'james.wilson@email.com',   45, '320 Oak Boulevard',  'Houston',      'TX', '77001'),
(5, 'Priya',   'Rao',    'Sharma',    'priya.sharma@email.com',   31, '99 Lotus Lane',      'Austin',       'TX', '78701'),
(6, 'Chen',    NULL,     'Wei',       'chen.wei@business.com',    38, '7 Harbour Road',     'Seattle',      'WA', '98101'),
(7, 'Laura',   'Jane',   'Mitchell',  'laura.mitchell@email.com', 26, '230 Birch Street',   'Atlanta',      'GA', '30301'),
(8, 'Robert',  NULL,     'Patel',     'robert.patel@corp.com',    52, '10 Commerce Park',   'Dallas',       'TX', '75201');

-- ─── User Phone Numbers ──────────────────────────────────────
INSERT INTO User_PhoneNumbers VALUES
(1, '+1-312-555-0101'),
(1, '+1-312-555-0199'),   -- Alice has 2 numbers
(2, '+1-213-555-0202'),
(3, '+1-212-555-0303'),
(4, '+1-713-555-0404'),
(5, '+1-512-555-0505'),
(6, '+1-206-555-0606'),
(7, '+1-404-555-0707'),
(8, '+1-214-555-0808');

-- ─── Suppliers (5 vendors) ──────────────────────────────────
INSERT INTO Supplier VALUES
(1, 'Dhwani Electronics', 4.70, 'contact@dhwani.in',      '+91-800-555-1001', '500 Tech Park Blvd', 'Mumbai',     'MH', 'India'),
(2, 'Vidyut Source Pvt Ltd', 4.30, 'sales@vidyutsource.in', '+91-800-555-1002', '200 Industry Ave',   'Bangalore',  'KA', 'India'),
(3, 'Bharat Ergonomics', 4.85, 'info@bharatergo.in',      '+91-20-7946-0001', '12 Business Quarter','New Delhi',  'DL', 'India'),
(4, 'Shikhar Tech Solutions', 4.55, 'supply@shikhartech.in', '+91-800-555-1004', '88 Innovation Way',  'Hyderabad',  'TS', 'India'),
(5, 'Shanti Logistics', 3.90, 'orders@shantilogistics.in', '+91-800-555-1005', '77 Logistics Blvd',  'Chennai',    'TN', 'India');

-- ─── Warehouses (3 facilities) ───────────────────────────────
INSERT INTO Warehouse VALUES
(1, 'Chicago Hub',        5000, '+1-312-555-9001', '1400 W Fulton Market', 'Chicago',     'IL', '60607'),
(2, 'Dallas Fulfillment', 8000, '+1-214-555-9002', '8900 Diplomacy Row',   'Dallas',      'TX', '75247'),
(3, 'New York Central',   6500, '+1-212-555-9003', '55 Water Street',      'New York',    'NY', '10041');

-- ─── Products (10 SKUs) ──────────────────────────────────────
INSERT INTO Product VALUES
(1,  'MacBook Pro 16"',          42,  200000.00, '35.57×24.59×1.68 cm', 2.15),
(2,  'Wireless Earbuds Pro',      3,    7500.00, '6×3×3 cm',            0.06),
(3,  'Mechanical Keyboard TKL',  128,  10500.00, '36×13×4 cm',          0.90),
(4,  'USB-C Hub 7-Port',          8,    4000.00, '11×4×2 cm',           0.15),
(5,  '4K Ultra Monitor 27"',     18,   45000.00, '61.5×52×22 cm',       5.80),
(6,  'Laptop Stand Aluminium',   11,    3200.00, '28×21×3 cm',          0.80),
(7,  'Webcam 4K HDR',            55,    8000.00, '10×7×7 cm',           0.22),
(8,  'Ergonomic Office Chair',   22,   28000.00, '70×70×115 cm',       14.50),
(9,  'Smart LED Desk Lamp',      67,    4800.00, '15×15×50 cm',         1.10),
(10, 'Gaming Mouse Pro',         200,   6500.00, '13×7×4 cm',           0.12);

-- ─── Supplier_Product (which supplier → which product) ───────
INSERT INTO Supplier_Product VALUES
(1, 2,  4200.00),   -- AudioMax  → Wireless Earbuds
(1, 7,  5200.00),   -- AudioMax  → Webcam
(2, 4,  2300.00),   -- ElectraSource → USB-C Hub
(2, 9,  2600.00),   -- ElectraSource → Smart LED Lamp
(2,10,  3600.00),   -- ElectraSource → Gaming Mouse
(3, 6,  1800.00),   -- ErgoGoods → Laptop Stand
(3, 8, 16000.00),   -- ErgoGoods → Ergonomic Chair
(4, 1,140000.00),   -- ApexTech  → MacBook Pro
(4, 5, 25000.00),   -- ApexTech  → 4K Monitor
(5, 3,  5800.00);   -- ZenDistrib → Mechanical Keyboard

-- ─── Product_Images ──────────────────────────────────────────
INSERT INTO Product_Images VALUES
(1,  '/images/products/macbook-pro-16-front.jpg'),
(1,  '/images/products/macbook-pro-16-side.jpg'),
(2,  '/images/products/wireless-earbuds-case.jpg'),
(3,  '/images/products/mech-keyboard-tkl.jpg'),
(4,  '/images/products/usbc-hub-7port.jpg'),
(5,  '/images/products/4k-monitor-27.jpg'),
(6,  '/images/products/laptop-stand-alu.jpg'),
(7,  '/images/products/webcam-4k-hdr.jpg'),
(8,  '/images/products/ergonomic-chair-front.jpg'),
(8,  '/images/products/ergonomic-chair-back.jpg'),
(9,  '/images/products/smart-desk-lamp.jpg'),
(10, '/images/products/gaming-mouse-pro.jpg');

-- ─── Orders (10 orders across users) ────────────────────────
INSERT INTO Orders VALUES
(1001, '2026-04-01', 'Delivered',  200000.00, 1),
(1002, '2026-04-05', 'Delivered',   18000.00, 2),
(1003, '2026-04-10', 'Shipped',    373000.00, 3),   -- B2B large order
(1004, '2026-04-12', 'Processing',   7500.00, 4),
(1005, '2026-04-14', 'Processing',  45000.00, 5),
(1006, '2026-04-16', 'Pending',      4000.00, 1),
(1007, '2026-04-17', 'Cancelled',   13700.00, 6),
(1008, '2026-04-18', 'Shipped',     28000.00, 7),
(1009, '2026-04-19', 'Pending',     11300.00, 8),
(1010, '2026-04-19', 'Processing',  53000.00, 2);

-- ─── Order_Product  (line items) ─────────────────────────────
INSERT INTO Order_Product VALUES
(1001, 1,  1),   -- 1× MacBook Pro
(1002, 2,  1),   -- 1× Wireless Earbuds
(1002, 3,  1),   -- 1× Mechanical Keyboard (same order)
(1003, 5,  8),   -- 8× 4K Monitor (bulk B2B)
(1003,10,  2),   -- 2× Gaming Mouse
(1004, 2,  1),   -- 1× Wireless Earbuds
(1005, 5,  1),   -- 1× 4K Monitor
(1006, 4,  1),   -- 1× USB-C Hub
(1007, 3,  1),   -- 1× Keyboard (cancelled)
(1007, 6,  1),   -- 1× Laptop Stand (cancelled)
(1008, 8,  1),   -- 1× Ergonomic Chair
(1009, 9,  1),   -- 1× LED Lamp
(1009,10,  1),   -- 1× Gaming Mouse
(1010, 7,  1),   -- 1× Webcam
(1010, 5,  1);   -- 1× 4K Monitor

-- ─── Payment ─────────────────────────────────────────────────
INSERT INTO Payment VALUES
(1, 'TXN-20260401-AA001', 200000.00, 'INR', '2026-04-01', 'Credit Card',       'Success',  1001),
(2, 'TXN-20260405-MC002', 18000.00,  'INR', '2026-04-05', 'PayPal',            'Success',  1002),
(3, 'TXN-20260410-SJ003', 373000.00, 'INR', '2026-04-10', 'Credit Card',       'Success',  1003),
(4, 'TXN-20260412-JW004', 7500.00,   'INR', '2026-04-12', 'Debit Card',        'Pending',  1004),
(5, 'TXN-20260414-PS005', 45000.00,  'INR', '2026-04-14', 'UPI',               'Pending',  1005),
(6, 'TXN-20260416-AF006', 4000.00,   'INR', '2026-04-16', 'Credit Card',       'Pending',  1006),
(7, 'TXN-20260417-CW007', 13700.00,  'INR', '2026-04-17', 'Cash on Delivery',  'Refunded', 1007),
(8, 'TXN-20260418-LM008', 28000.00,  'INR', '2026-04-18', 'Debit Card',        'Success',  1008),
(9, 'TXN-20260419-RP009', 11300.00,  'INR', '2026-04-19', 'PayPal',            'Pending',  1009),
(10,'TXN-20260419-MC010', 53000.00,  'INR', '2026-04-19', 'Credit Card',       'Pending',  1010);

-- ─── Shipment ────────────────────────────────────────────────
INSERT INTO Shipment VALUES
(1, 'FEDEX-1001-AA', 'FedEx',   '2026-04-02', '2026-04-06', 'Delivered',  1001, 1),
(2, 'UPS-1002-MC',   'UPS',     '2026-04-06', '2026-04-10', 'Delivered',  1002, 3),
(3, 'DHL-1003-SJ',   'DHL',     '2026-04-11', '2026-04-16', 'In Transit', 1003, 2),
(4,  NULL,           'FedEx',    NULL,          NULL,        'Processing', 1004, 1),
(5,  NULL,           'UPS',      NULL,          NULL,        'Processing', 1005, 3),
(6,  NULL,           'USPS',     NULL,          NULL,        'Processing', 1006, 2),
(7, 'USPS-1007-CW',  'USPS',    '2026-04-17', '2026-04-20', 'Returned',   1007, 1),
(8, 'DHL-1008-LM',   'DHL',     '2026-04-18', '2026-04-22', 'Dispatched', 1008, 2),
(9,  NULL,           'FedEx',    NULL,          NULL,        'Processing', 1009, 3),
(10, NULL,           'UPS',      NULL,          NULL,        'Processing', 1010, 1);

-- ─── Warehouse_Product  (stock per location) ─────────────────
INSERT INTO Warehouse_Product VALUES
-- Chicago Hub (Warehouse 1)
(1, 1,  15),   -- MacBook Pro
(1, 2,   3),   -- Wireless Earbuds  ← critically low
(1, 3,  50),   -- Mechanical Keyboard
(1, 7,  25),   -- Webcam
(1, 9,  30),   -- Smart Lamp
(1,10,  80),   -- Gaming Mouse
-- Dallas Fulfillment (Warehouse 2)
(2, 4,   4),   -- USB-C Hub  ← low
(2, 5,  10),   -- 4K Monitor
(2, 6,   7),   -- Laptop Stand  ← low
(2, 8,  15),   -- Ergonomic Chair
(2, 9,  37),   -- Smart Lamp
-- New York Central (Warehouse 3)
(3, 1,  27),   -- MacBook Pro
(3, 3,  78),   -- Mechanical Keyboard
(3, 5,   8),   -- 4K Monitor
(3, 7,  30),   -- Webcam
(3,10, 120);   -- Gaming Mouse


-- =============================================================
--  VERIFICATION — quick sanity queries
-- =============================================================

SELECT CONCAT('Users               : ', COUNT(*)) AS verification_summary FROM Users;
SELECT CONCAT('User_PhoneNumbers   : ', COUNT(*)) AS verification_summary FROM User_PhoneNumbers;
SELECT CONCAT('Supplier            : ', COUNT(*)) AS verification_summary FROM Supplier;
SELECT CONCAT('Warehouse           : ', COUNT(*)) AS verification_summary FROM Warehouse;
SELECT CONCAT('Product             : ', COUNT(*)) AS verification_summary FROM Product;
SELECT CONCAT('Supplier_Product    : ', COUNT(*)) AS verification_summary FROM Supplier_Product;
SELECT CONCAT('Product_Images      : ', COUNT(*)) AS verification_summary FROM Product_Images;
SELECT CONCAT('Orders              : ', COUNT(*)) AS verification_summary FROM Orders;
SELECT CONCAT('Payment             : ', COUNT(*)) AS verification_summary FROM Payment;
SELECT CONCAT('Shipment            : ', COUNT(*)) AS verification_summary FROM Shipment;
SELECT CONCAT('Order_Product       : ', COUNT(*)) AS verification_summary FROM Order_Product;
SELECT CONCAT('Warehouse_Product   : ', COUNT(*)) AS verification_summary FROM Warehouse_Product;
