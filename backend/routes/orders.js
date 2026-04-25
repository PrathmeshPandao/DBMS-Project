// routes/orders.js  — GET /api/orders
// Returns the 10 most recent orders joined with customer name.
// Supports optional ?limit=N and ?status=X query params.

const express = require('express');
const router  = express.Router();
const pool    = require('../db');
const { createObjectCsvStringifier } = require('csv-writer');
const { buildInvoicePdf } = require('../utils/pdfGenerator');
const { sendInvoiceMail } = require('../utils/mailer');

// Helper function to fetch complete order data for PDF
async function getFullOrderData(orderId) {
    const [[orderInfo]] = await pool.query(`
        SELECT o.Order_ID, DATE_FORMAT(o.Order_Date, '%b %d, %Y') AS Order_Date, o.Order_Status, o.TotalAmount, 
               u.Email, CONCAT(u.First_Name, ' ', u.Last_Name) AS customer_name
        FROM Orders o JOIN Users u ON o.UserID = u.UserID
        WHERE o.Order_ID = ?`, [orderId]);
        
    if (!orderInfo) return null;

    const [items] = await pool.query(`
        SELECT p.Product_Name, op.Quantity_Ordered, p.Price
        FROM Order_Product op
        JOIN Product p ON op.Product_ID = p.Product_ID
        WHERE op.Order_ID = ?`, [orderId]);

    orderInfo.items = items;
    return orderInfo;
}

router.get('/', async (req, res) => {
    const limit  = Math.min(parseInt(req.query.limit)  || 10, 100);
    const status = req.query.status || null;

    try {
        let sql = `
            SELECT
                o.Order_ID,
                DATE_FORMAT(o.Order_Date, '%b %d, %Y') AS order_date,
                CONCAT(u.First_Name, ' ',
                    IFNULL(CONCAT(u.Middle_Name, ' '), ''),
                    u.Last_Name)                         AS customer_name,
                o.TotalAmount,
                o.Order_Status,
                p.PaymentMethod,
                p.PaymentStatus,
                s.TrackingNumber,
                s.Carrier
            FROM Orders o
            JOIN Users    u ON o.UserID   = u.UserID
            LEFT JOIN Payment  p ON o.Order_ID = p.Order_ID
            LEFT JOIN Shipment s ON o.Order_ID = s.Order_ID
        `;

        const params = [];
        if (status) {
            sql += ' WHERE o.Order_Status = ?';
            params.push(status);
        }

        sql += ' ORDER BY o.Order_Date DESC, o.Order_ID DESC LIMIT ?';
        params.push(limit);

        const [rows] = await pool.query(sql, params);

        // Format amount as currency string
        const orders = rows.map(r => ({
            id:            `#ORD-${String(r.Order_ID).padStart(5, '0')}`,
            date:          r.order_date,
            customer:      r.customer_name,
            amount:        `₹${parseFloat(r.TotalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            status:        r.Order_Status,
            paymentMethod: r.PaymentMethod  || 'N/A',
            paymentStatus: r.PaymentStatus  || 'Pending',
            tracking:      r.TrackingNumber || '—',
            carrier:       r.Carrier        || '—',
        }));

        res.json(orders);

    } catch (err) {
        console.error('[/api/orders]', err.message);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// PUT /api/orders/:id/status
// Updates order status. If 'Cancelled', rolls back stock via transaction.
router.put('/:id/status', async (req, res) => {
    const orderId = req.params.id;
    const { status } = req.body;

    if (!['Pending','Processing','Shipped','Delivered','Cancelled'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Update Order Status
        await connection.query('UPDATE Orders SET Order_Status = ? WHERE Order_ID = ?', [status, orderId]);

        // 2. Cascade changes based on status
        if (status === 'Cancelled') {
            await connection.query('UPDATE Payment SET PaymentStatus = "Refunded" WHERE Order_ID = ?', [orderId]);
            await connection.query('UPDATE Shipment SET ShipmentStatus = "Returned" WHERE Order_ID = ?', [orderId]);

            // Stock Rollback
            const [items] = await connection.query('SELECT Product_ID, Quantity_Ordered FROM Order_Product WHERE Order_ID = ?', [orderId]);
            for (const item of items) {
                await connection.query('UPDATE Warehouse_Product SET Stock_Level = Stock_Level + ? WHERE Product_ID = ? AND Warehouse_ID = 1', [item.Quantity_Ordered, item.Product_ID]);
                await connection.query('UPDATE Product SET Quantity = Quantity + ? WHERE Product_ID = ?', [item.Quantity_Ordered, item.Product_ID]);
            }
        } else if (status === 'Shipped' || status === 'Delivered') {
            await connection.query('UPDATE Shipment SET ShipmentStatus = ? WHERE Order_ID = ?', [status === 'Shipped' ? 'In Transit' : 'Delivered', orderId]);
            
            // --- EMAIL NOTIFICATION LOGIC ---
            if (status === 'Shipped') {
                const orderData = await getFullOrderData(orderId);
                if (orderData) {
                    buildInvoicePdf(orderData, async (pdfBuffer) => {
                        try {
                            await sendInvoiceMail(orderData.Email, orderData.customer_name, orderId, pdfBuffer);
                            console.log('Invoice email sent to:', orderData.Email);
                        } catch (e) {
                            console.error('Failed to send invoice email:', e);
                        }
                    });
                }
            }

        } else if (status === 'Processing') {
            await connection.query('UPDATE Shipment SET ShipmentStatus = "Processing" WHERE Order_ID = ?', [orderId]);
        }

        await connection.commit();
        res.json({ message: 'Order status updated successfully' });

    } catch (err) {
        await connection.rollback();
        console.error('[/api/orders/:id/status]', err.message);
        res.status(500).json({ error: 'Failed to update order status' });
    } finally {
        connection.release();
    }
});

// GET /api/orders/export/csv
// Exports all orders to CSV
router.get('/export/csv', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT o.Order_ID, DATE_FORMAT(o.Order_Date, '%Y-%m-%d') AS Order_Date, o.TotalAmount, o.Order_Status,
                   CONCAT(u.First_Name, ' ', u.Last_Name) AS Customer, u.Email,
                   p.PaymentMethod, p.PaymentStatus
            FROM Orders o
            JOIN Users u ON o.UserID = u.UserID
            LEFT JOIN Payment p ON o.Order_ID = p.Order_ID
            ORDER BY o.Order_Date DESC
        `);

        const csvStringifier = createObjectCsvStringifier({
            header: [
                { id: 'Order_ID', title: 'ORDER_ID' },
                { id: 'Order_Date', title: 'DATE' },
                { id: 'Customer', title: 'CUSTOMER_NAME' },
                { id: 'Email', title: 'EMAIL' },
                { id: 'TotalAmount', title: 'TOTAL_INR' },
                { id: 'Order_Status', title: 'ORDER_STATUS' },
                { id: 'PaymentMethod', title: 'PAYMENT_METHOD' },
                { id: 'PaymentStatus', title: 'PAYMENT_STATUS' }
            ]
        });

        const csvString = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(rows);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="ems_orders_export.csv"');
        res.send(csvString);

    } catch (err) {
        console.error('[/api/orders/export/csv]', err.message);
        res.status(500).json({ error: 'Failed to generate CSV' });
    }
});

// GET /api/orders/:id/invoice
// Generates and downloads a custom PDF invoice
router.get('/:id/invoice', async (req, res) => {
    try {
        const orderData = await getFullOrderData(req.params.id);
        if (!orderData) return res.status(404).json({ error: 'Order not found' });

        buildInvoicePdf(orderData, (pdfBuffer) => {
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="Invoice_ORD_${req.params.id}.pdf"`);
            res.send(pdfBuffer);
        });

    } catch (err) {
        console.error('[/api/orders/:id/invoice]', err.message);
        res.status(500).json({ error: 'Failed to generate PDF invoice' });
    }
});

module.exports = router;
