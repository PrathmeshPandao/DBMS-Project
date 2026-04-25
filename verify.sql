USE dbmscp;
SELECT 'Users'             AS tbl, COUNT(*) AS row_count FROM Users
UNION ALL SELECT 'User_PhoneNumbers', COUNT(*) FROM User_PhoneNumbers
UNION ALL SELECT 'Supplier',          COUNT(*) FROM Supplier
UNION ALL SELECT 'Warehouse',         COUNT(*) FROM Warehouse
UNION ALL SELECT 'Product',           COUNT(*) FROM Product
UNION ALL SELECT 'Supplier_Product',  COUNT(*) FROM Supplier_Product
UNION ALL SELECT 'Product_Images',    COUNT(*) FROM Product_Images
UNION ALL SELECT 'Orders',            COUNT(*) FROM Orders
UNION ALL SELECT 'Payment',           COUNT(*) FROM Payment
UNION ALL SELECT 'Shipment',          COUNT(*) FROM Shipment
UNION ALL SELECT 'Order_Product',     COUNT(*) FROM Order_Product
UNION ALL SELECT 'Warehouse_Product', COUNT(*) FROM Warehouse_Product;

-- Sample data spot-checks
SELECT '--- Sample Orders ---' AS info;
SELECT Order_ID, Order_Date, Order_Status, TotalAmount, UserID FROM Orders;

SELECT '--- Sample Products ---' AS info;
SELECT Product_ID, Product_Name, Quantity, Price FROM Product;

SELECT '--- Low Stock Items (qty < 10) ---' AS info;
SELECT p.Product_Name, wp.Stock_Level, w.Warehouse_name
FROM Warehouse_Product wp
JOIN Product   p ON wp.Product_ID   = p.Product_ID
JOIN Warehouse w ON wp.Warehouse_ID = w.Warehouse_ID
WHERE wp.Stock_Level < 10
ORDER BY wp.Stock_Level;
