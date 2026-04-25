// routes/customer.js — Customer-facing API endpoints
// All routes are prefixed with /api/customer in server.js

const express = require('express');
const router  = express.Router();
const pool    = require('../db');
const { buildInvoicePdf } = require('../utils/pdfGenerator');
const { sendInvoiceMail } = require('../utils/mailer');

// ─── POST /api/customer/login ───────────────────────────────
// Expects: { name: "...", email: "..." }
// Returns user profile if name+email match, or error
router.post('/login', async (req, res) => {
    const { name, email } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });

    try {
        const [users] = await pool.query(`
            SELECT
                u.UserID,
                u.First_Name,
                u.Middle_Name,
                u.Last_Name,
                u.Email,
                u.Age,
                u.Street,
                u.City,
                u.State,
                u.Zip_Code,
                GROUP_CONCAT(up.PhoneNumber SEPARATOR ', ') AS phones
            FROM Users u
            LEFT JOIN User_PhoneNumbers up ON u.UserID = up.UserID
            WHERE u.Email = ?
            GROUP BY u.UserID
        `, [email.trim().toLowerCase()]);

        if (users.length === 0) {
            return res.status(404).json({ error: 'No account found with this email. Please sign up.' });
        }

        const u = users[0];
        // Verify name matches (compare lowercase, ignore extra spaces)
        const dbName = `${u.First_Name} ${u.Middle_Name ? u.Middle_Name + ' ' : ''}${u.Last_Name}`.replace(/\s+/g, ' ').trim().toLowerCase();
        const inputName = name.trim().replace(/\s+/g, ' ').toLowerCase();
        if (dbName !== inputName) {
            return res.status(401).json({ error: 'Name does not match our records for this email.' });
        }


        res.json({
            id:      u.UserID,
            name:    `${u.First_Name} ${u.Middle_Name ? u.Middle_Name + ' ' : ''}${u.Last_Name}`,
            first:   u.First_Name,
            last:    u.Last_Name,
            email:   u.Email,
            age:     u.Age,
            address: [u.Street, u.City, u.State, u.Zip_Code].filter(Boolean).join(', '),
            phones:  u.phones || '',
        });
    } catch (err) {
        console.error('[/api/customer/login]', err.message);
        res.status(500).json({ error: 'Login failed' });
    }
});

// ─── POST /api/customer/signup ──────────────────────────────
// Expects: { firstName, middleName?, lastName, email, age, phone, street?, city?, state?, zipCode? }
router.post('/signup', async (req, res) => {
    const { firstName, middleName, lastName, email, age, phone, street, city, state, zipCode } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !age || !phone) {
        return res.status(400).json({ error: 'First name, last name, email, age, and phone are required' });
    }
    if (parseInt(age) < 18) {
        return res.status(400).json({ error: 'You must be at least 18 years old' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // Check if email already exists
        const [existing] = await conn.query('SELECT UserID FROM Users WHERE Email = ?', [email.trim().toLowerCase()]);
        if (existing.length > 0) {
            await conn.rollback();
            return res.status(409).json({ error: 'An account with this email already exists. Please login instead.' });
        }

        // Generate new UserID
        const [[maxUser]] = await conn.query('SELECT IFNULL(MAX(UserID), 0) AS maxId FROM Users');
        const newUserId = maxUser.maxId + 1;

        // Insert user
        await conn.query(
            `INSERT INTO Users (UserID, First_Name, Middle_Name, Last_Name, Email, Age, Street, City, State, Zip_Code)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [newUserId, firstName.trim(), middleName?.trim() || null, lastName.trim(), email.trim().toLowerCase(), parseInt(age), street?.trim() || null, city?.trim() || null, state?.trim() || null, zipCode?.trim() || null]
        );

        // Insert phone number
        await conn.query(
            'INSERT INTO User_PhoneNumbers (UserID, PhoneNumber) VALUES (?, ?)',
            [newUserId, phone.trim()]
        );

        await conn.commit();

        res.status(201).json({
            success: true,
            id:      newUserId,
            name:    `${firstName.trim()} ${middleName ? middleName.trim() + ' ' : ''}${lastName.trim()}`,
            email:   email.trim().toLowerCase(),
            message: 'Account created successfully!',
        });
    } catch (err) {
        await conn.rollback();
        console.error('[/api/customer/signup]', err.message);
        res.status(500).json({ error: 'Signup failed' });
    } finally {
        conn.release();
    }
});

// ─── GET /api/customer/products ─────────────────────────────
// Returns all products with total warehouse stock for the storefront
router.get('/products', async (_req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                p.Product_ID,
                p.Product_Name,
                p.Price,
                p.Dimensions,
                p.Weight,
                IFNULL(SUM(wp.Stock_Level), 0) AS total_stock,
                (SELECT pi.ProductImage
                 FROM Product_Images pi
                 WHERE pi.Product_ID = p.Product_ID
                 LIMIT 1)                       AS image
            FROM Product p
            LEFT JOIN Warehouse_Product wp ON p.Product_ID = wp.Product_ID
            GROUP BY p.Product_ID, p.Product_Name, p.Price, p.Dimensions, p.Weight
            ORDER BY p.Product_Name ASC
        `);

        const products = rows.map(r => ({
            id:          r.Product_ID,
            name:        r.Product_Name,
            price:       parseFloat(r.Price),
            dimensions:  r.Dimensions,
            weight:      r.Weight ? parseFloat(r.Weight) : null,
            stock:       r.total_stock,
            inStock:     r.total_stock > 0,
            image:       r.image || null,
        }));

        res.json(products);
    } catch (err) {
        console.error('[/api/customer/products]', err.message);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// ─── GET /api/customer/user/:userId ─────────────────────────
// Returns user profile for the customer portal
router.get('/user/:userId', async (req, res) => {
    const userId = parseInt(req.params.userId);
    if (isNaN(userId)) return res.status(400).json({ error: 'Invalid user ID' });

    try {
        const [users] = await pool.query(`
            SELECT
                u.UserID,
                u.First_Name,
                u.Middle_Name,
                u.Last_Name,
                u.Email,
                u.Age,
                u.Street,
                u.City,
                u.State,
                u.Zip_Code,
                GROUP_CONCAT(up.PhoneNumber SEPARATOR ', ') AS phones
            FROM Users u
            LEFT JOIN User_PhoneNumbers up ON u.UserID = up.UserID
            WHERE u.UserID = ?
            GROUP BY u.UserID
        `, [userId]);

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const u = users[0];
        res.json({
            id:      u.UserID,
            name:    `${u.First_Name} ${u.Middle_Name ? u.Middle_Name + ' ' : ''}${u.Last_Name}`,
            first:   u.First_Name,
            last:    u.Last_Name,
            email:   u.Email,
            age:     u.Age,
            address: `${u.Street}, ${u.City}, ${u.State} ${u.Zip_Code}`,
            phones:  u.phones || '',
        });
    } catch (err) {
        console.error('[/api/customer/user]', err.message);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
});

// ─── GET /api/customer/orders/:userId ───────────────────────
// Returns a user's order history with payment & shipment info
router.get('/orders/:userId', async (req, res) => {
    const userId = parseInt(req.params.userId);
    if (isNaN(userId)) return res.status(400).json({ error: 'Invalid user ID' });

    try {
        const [rows] = await pool.query(`
            SELECT
                o.Order_ID,
                DATE_FORMAT(o.Order_Date, '%b %d, %Y')  AS order_date,
                o.Order_Status,
                o.TotalAmount,
                p.PaymentMethod,
                p.PaymentStatus,
                s.TrackingNumber,
                s.Carrier,
                s.ShipmentStatus,
                DATE_FORMAT(s.EstimatedArrival, '%b %d, %Y') AS eta
            FROM Orders o
            LEFT JOIN Payment  p ON o.Order_ID = p.Order_ID
            LEFT JOIN Shipment s ON o.Order_ID = s.Order_ID
            WHERE o.UserID = ?
            ORDER BY o.Order_Date DESC
        `, [userId]);

        // For each order, also get the line items
        const orders = [];
        for (const row of rows) {
            const [items] = await pool.query(`
                SELECT
                    pr.Product_Name,
                    op.Quantity_Ordered,
                    pr.Price
                FROM Order_Product op
                JOIN Product pr ON op.Product_ID = pr.Product_ID
                WHERE op.Order_ID = ?
            `, [row.Order_ID]);

            orders.push({
                id:             `#ORD-${String(row.Order_ID).padStart(5, '0')}`,
                rawId:          row.Order_ID,
                date:           row.order_date,
                status:         row.Order_Status,
                total:          `₹${parseFloat(row.TotalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
                paymentMethod:  row.PaymentMethod  || 'N/A',
                paymentStatus:  row.PaymentStatus  || 'Pending',
                tracking:       row.TrackingNumber || '—',
                carrier:        row.Carrier        || '—',
                shipmentStatus: row.ShipmentStatus || '—',
                eta:            row.eta            || '—',
                items:          items.map(i => ({
                    name:     i.Product_Name,
                    qty:      i.Quantity_Ordered,
                    price:    parseFloat(i.Price),
                })),
            });
        }

        res.json(orders);
    } catch (err) {
        console.error('[/api/customer/orders]', err.message);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// ─── POST /api/customer/cart ────────────────────────────────
// Place a new order.  Expects JSON body:
// {
//   userId: 1,
//   items: [ { productId: 3, qty: 2 }, ... ],
//   paymentMethod: "Credit Card"
// }
router.post('/cart', async (req, res) => {
    const { userId, items, paymentMethod } = req.body;

    if (!userId || !items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'userId and items[] required' });
    }

    const validMethods = ['Credit Card', 'Debit Card', 'UPI', 'PayPal', 'Cash on Delivery'];
    const method = validMethods.includes(paymentMethod) ? paymentMethod : 'Credit Card';

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // 1. Calculate total & validate stock
        let totalAmount = 0;
        for (const item of items) {
            const [[product]] = await conn.query(
                'SELECT Price, Quantity FROM Product WHERE Product_ID = ?',
                [item.productId]
            );
            if (!product) throw new Error(`Product ${item.productId} not found`);

            // Check total warehouse stock
            const [[stockRow]] = await conn.query(
                'SELECT IFNULL(SUM(Stock_Level), 0) AS stock FROM Warehouse_Product WHERE Product_ID = ?',
                [item.productId]
            );
            if (stockRow.stock < item.qty) {
                throw new Error(`Insufficient stock for product ${item.productId} (available: ${stockRow.stock})`);
            }

            totalAmount += product.Price * item.qty;
        }

        // 2. Generate new Order_ID
        const [[maxOrder]] = await conn.query('SELECT IFNULL(MAX(Order_ID), 1000) AS maxId FROM Orders');
        const newOrderId = maxOrder.maxId + 1;

        // 3. Insert Order
        await conn.query(
            'INSERT INTO Orders (Order_ID, Order_Date, Order_Status, TotalAmount, UserID) VALUES (?, CURDATE(), ?, ?, ?)',
            [newOrderId, 'Pending', totalAmount, userId]
        );

        // 4. Insert Order_Product rows
        for (const item of items) {
            await conn.query(
                'INSERT INTO Order_Product (Order_ID, Product_ID, Quantity_Ordered) VALUES (?, ?, ?)',
                [newOrderId, item.productId, item.qty]
            );
        }

        // 5. Insert Payment (Pending)
        const [[maxPayment]] = await conn.query('SELECT IFNULL(MAX(Payment_ID), 0) AS maxId FROM Payment');
        const newPaymentId = maxPayment.maxId + 1;
        const txnId = `TXN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(newPaymentId).padStart(3, '0')}`;

        await conn.query(
            `INSERT INTO Payment (Payment_ID, PaymentTransactionID, PaymentAmount, PaymentCurrency, PaymentDate, PaymentMethod, PaymentStatus, Order_ID)
             VALUES (?, ?, ?, 'INR', CURDATE(), ?, 'Pending', ?)`,
            [newPaymentId, txnId, totalAmount, method, newOrderId]
        );

        // 6. Insert Shipment (Processing)
        const [[maxShipment]] = await conn.query('SELECT IFNULL(MAX(ShipmentID), 0) AS maxId FROM Shipment');
        const newShipmentId = maxShipment.maxId + 1;
        const carriers = ['FedEx', 'UPS', 'DHL', 'USPS'];
        const carrier = carriers[Math.floor(Math.random() * carriers.length)];

        // Pick a random warehouse that has stock of the first item
        const [[warehouse]] = await conn.query(
            'SELECT Warehouse_ID FROM Warehouse_Product WHERE Product_ID = ? AND Stock_Level > 0 LIMIT 1',
            [items[0].productId]
        );

        await conn.query(
            `INSERT INTO Shipment (ShipmentID, TrackingNumber, Carrier, ShippedDate, EstimatedArrival, ShipmentStatus, Order_ID, Warehouse_ID)
             VALUES (?, NULL, ?, NULL, NULL, 'Processing', ?, ?)`,
            [newShipmentId, carrier, newOrderId, warehouse ? warehouse.Warehouse_ID : 1]
        );

        // 7. Deduct stock from warehouse
        for (const item of items) {
            let remainingQty = item.qty;
            const [warehouses] = await conn.query(
                'SELECT Warehouse_ID, Stock_Level FROM Warehouse_Product WHERE Product_ID = ? AND Stock_Level > 0 ORDER BY Stock_Level DESC',
                [item.productId]
            );
            for (const wh of warehouses) {
                if (remainingQty <= 0) break;
                const deduct = Math.min(remainingQty, wh.Stock_Level);
                await conn.query(
                    'UPDATE Warehouse_Product SET Stock_Level = Stock_Level - ? WHERE Warehouse_ID = ? AND Product_ID = ?',
                    [deduct, wh.Warehouse_ID, item.productId]
                );
                remainingQty -= deduct;
            }
        }

        await conn.commit();

        // Send Email Receipt
        try {
            const [[orderInfo]] = await pool.query(`
                SELECT o.Order_ID, DATE_FORMAT(o.Order_Date, '%b %d, %Y') AS Order_Date, o.Order_Status, o.TotalAmount, 
                       u.Email, CONCAT(u.First_Name, ' ', IFNULL(u.Last_Name, '')) AS customer_name
                FROM Orders o JOIN Users u ON o.UserID = u.UserID
                WHERE o.Order_ID = ?`, [newOrderId]);
                
            const [orderItems] = await pool.query(`
                SELECT p.Product_Name, op.Quantity_Ordered, p.Price
                FROM Order_Product op
                JOIN Product p ON op.Product_ID = p.Product_ID
                WHERE op.Order_ID = ?`, [newOrderId]);

            if (orderInfo && orderItems) {
                orderInfo.items = orderItems;
                buildInvoicePdf(orderInfo, async (pdfBuffer) => {
                    try {
                        await sendInvoiceMail(orderInfo.Email, orderInfo.customer_name, newOrderId, pdfBuffer);
                        console.log('Order confirmation email sent to:', orderInfo.Email);
                    } catch(e) { console.error('Email error:', e); }
                });
            }
        } catch(e) { console.error('Failed to prepare order placement email', e); }

        res.status(201).json({
            success: true,
            orderId: `#ORD-${String(newOrderId).padStart(5, '0')}`,
            total:   `₹${totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            message: 'Order placed successfully!',
        });

    } catch (err) {
        await conn.rollback();
        console.error('[/api/customer/cart]', err.message);
        res.status(500).json({ error: err.message || 'Failed to place order' });
    } finally {
        conn.release();
    }
});

module.exports = router;
