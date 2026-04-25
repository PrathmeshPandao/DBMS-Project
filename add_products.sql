-- =============================================================
--  EMS — Add More Products + Real Product Images
--  Run this AFTER the initial dbmscp_setup.sql
--  This adds 20 new products and updates all images to real URLs
-- =============================================================

USE dbmscp;

-- ─── Update existing Product_Images to use real Unsplash URLs ───
DELETE FROM Product_Images;

INSERT INTO Product_Images VALUES
-- Existing products (1–10)
(1,  'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&q=80'),
(2,  'https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=400&h=300&fit=crop&q=80'),
(3,  'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=300&fit=crop&q=80'),
(4,  'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=400&h=300&fit=crop&q=80'),
(5,  'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop&q=80'),
(6,  'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=400&h=300&fit=crop&q=80'),
(7,  'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=400&h=300&fit=crop&q=80'),
(8,  'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&h=300&fit=crop&q=80'),
(9,  'https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=400&h=300&fit=crop&q=80'),
(10, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop&q=80');

-- ─── 20 New Products (IDs 11–30) ────────────────────────────
INSERT INTO Product VALUES
(11, 'Bluetooth Speaker Portable',    85,   6500.00, '18×8×8 cm',          0.54),
(12, 'Smart Watch Ultra',             35,  32000.00, '4.5×3.8×1.2 cm',     0.06),
(13, 'Noise Cancelling Headphones',   60,  20000.00, '20×18×8 cm',         0.25),
(14, 'Portable SSD 1TB',             120,   7500.00, '10×5×1 cm',          0.10),
(15, 'Tablet Air 10.9"',              28,  48000.00, '24.8×17.9×0.6 cm',   0.46),
(16, 'Wireless Charging Pad',        150,   2400.00, '10×10×0.8 cm',       0.08),
(17, 'Smart Home Speaker',            45,   8000.00, '14.4×14.4×12 cm',    0.34),
(18, 'Ring Light 12"',                90,   3600.00, '31×31×3 cm',         0.65),
(19, 'USB Condenser Microphone',      70,   5600.00, '16×5×5 cm',          0.36),
(20, 'Graphics Card RTX 4060',        15,  24000.00, '24×12×4 cm',         1.05),
(21, 'Wireless Mechanical Numpad',   110,   3200.00, '15×8×2 cm',          0.20),
(22, 'Smart Thermostat',              40,  10500.00, '8.3×8.3×2.1 cm',     0.14),
(23, 'Mini Portable Projector',       25,  16000.00, '11.5×11.5×5 cm',     0.78),
(24, 'Fitness Tracker Band',         180,   4000.00, '21×1.8×1.0 cm',      0.03),
(25, 'Desk Mat XXL',                  95,   2800.00, '90×40×0.3 cm',       0.38),
(26, 'Digital Drawing Tablet',        32,  14500.00, '28×17×0.9 cm',       0.42),
(27, 'Smart Door Lock',               20,  12000.00, '15×7×7 cm',          0.52),
(28, 'Power Bank 20000mAh',          200,   3200.00, '15×7×2.5 cm',        0.35),
(29, 'Cable Management Kit',         300,   1600.00, '25×15×5 cm',         0.30),
(30, 'Adjustable Monitor Arm',        55,   7500.00, '45×12×12 cm',        2.10);

-- ─── Product Images for new products ────────────────────────
INSERT INTO Product_Images VALUES
(11, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop&q=80'),
(12, 'https://images.unsplash.com/photo-1546868871-af0de0ae72be?w=400&h=300&fit=crop&q=80'),
(13, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop&q=80'),
(14, 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&h=300&fit=crop&q=80'),
(15, 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&q=80'),
(16, 'https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?w=400&h=300&fit=crop&q=80'),
(17, 'https://images.unsplash.com/photo-1543512214-318c7553f230?w=400&h=300&fit=crop&q=80'),
(18, 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&h=300&fit=crop&q=80'),
(19, 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=400&h=300&fit=crop&q=80'),
(20, 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=400&h=300&fit=crop&q=80'),
(21, 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=400&h=300&fit=crop&q=80'),
(22, 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=300&fit=crop&q=80'),
(23, 'https://images.unsplash.com/photo-1626379953822-baec19c3accd?w=400&h=300&fit=crop&q=80'),
(24, 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400&h=300&fit=crop&q=80'),
(25, 'https://images.unsplash.com/photo-1616628188550-808682f3926d?w=400&h=300&fit=crop&q=80'),
(26, 'https://images.unsplash.com/photo-1626785774625-ddcddc3445e9?w=400&h=300&fit=crop&q=80'),
(27, 'https://images.unsplash.com/photo-1558002038-1055907df827?w=400&h=300&fit=crop&q=80'),
(28, 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&h=300&fit=crop&q=80'),
(29, 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=400&h=300&fit=crop&q=80'),
(30, 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?w=400&h=300&fit=crop&q=80');

-- ─── Supplier-Product Mappings (spread across 5 suppliers) ──
INSERT INTO Supplier_Product VALUES
-- Dhwani Electronics (Supplier 1) → audio gear
(1, 11,  3400.00),   -- Bluetooth Speaker
(1, 13, 11200.00),   -- Noise Cancelling Headphones
(1, 19,  3000.00),   -- USB Condenser Microphone
-- Vidyut Source Pvt Ltd (Supplier 2) → electronics & accessories
(2, 16,  1200.00),   -- Wireless Charging Pad
(2, 20, 16800.00),   -- Graphics Card RTX 4060
(2, 21,  1800.00),   -- Wireless Mechanical Numpad
(2, 28,  1600.00),   -- Power Bank 20000mAh
(2, 29,   760.00),   -- Cable Management Kit
-- Bharat Ergonomics (Supplier 3) → office & ergonomics
(3, 18,  1900.00),   -- Ring Light 12"
(3, 25,  1400.00),   -- Desk Mat XXL
(3, 30,  3800.00),   -- Adjustable Monitor Arm
-- Shikhar Tech Solutions (Supplier 4) → premium tech
(4, 12, 20800.00),   -- Smart Watch Ultra
(4, 14,  4000.00),   -- Portable SSD 1TB
(4, 15, 30400.00),   -- Tablet Air 10.9"
(4, 23,  9200.00),   -- Mini Portable Projector
(4, 26,  7600.00),   -- Digital Drawing Tablet
-- Shanti Logistics (Supplier 5) → smart home & wearables
(5, 17,  4400.00),   -- Smart Home Speaker
(5, 22,  5800.00),   -- Smart Thermostat
(5, 24,  2000.00),   -- Fitness Tracker Band
(5, 27,  6600.00);   -- Smart Door Lock

-- ─── Warehouse Stock for new products ───────────────────────
INSERT INTO Warehouse_Product VALUES
-- Chicago Hub (Warehouse 1)
(1, 11,  30),   -- Bluetooth Speaker
(1, 13,  20),   -- Headphones
(1, 14,  45),   -- SSD
(1, 16,  60),   -- Wireless Charger
(1, 19,  25),   -- Microphone
(1, 21,  40),   -- Numpad
(1, 24,  70),   -- Fitness Tracker
(1, 28,  80),   -- Power Bank
(1, 29, 120),   -- Cable Kit
-- Dallas Fulfillment (Warehouse 2)
(2, 12,  15),   -- Smart Watch
(2, 15,  10),   -- Tablet
(2, 17,  20),   -- Smart Speaker
(2, 18,  35),   -- Ring Light
(2, 20,   8),   -- Graphics Card
(2, 22,  18),   -- Thermostat
(2, 25,  40),   -- Desk Mat
(2, 27,  12),   -- Smart Lock
(2, 30,  22),   -- Monitor Arm
-- New York Central (Warehouse 3)
(3, 11,  55),   -- Bluetooth Speaker
(3, 12,  20),   -- Smart Watch
(3, 13,  40),   -- Headphones
(3, 14,  75),   -- SSD
(3, 15,  18),   -- Tablet
(3, 16,  90),   -- Wireless Charger
(3, 17,  25),   -- Smart Speaker
(3, 20,   7),   -- Graphics Card
(3, 23,  25),   -- Projector
(3, 24, 110),   -- Fitness Tracker
(3, 26,  32),   -- Drawing Tablet
(3, 28, 120),   -- Power Bank
(3, 29, 180);   -- Cable Kit

-- ─── Verification ───────────────────────────────────────────
SELECT CONCAT('Total Products          : ', COUNT(*)) AS result FROM Product;
SELECT CONCAT('Total Product Images    : ', COUNT(*)) AS result FROM Product_Images;
SELECT CONCAT('Total Supplier-Products : ', COUNT(*)) AS result FROM Supplier_Product;
SELECT CONCAT('Total Warehouse Stock   : ', COUNT(*)) AS result FROM Warehouse_Product;
