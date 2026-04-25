// routes/stats.js  — GET /api/stats
// Returns the 4 KPI card values for the dashboard overview.

const express = require('express');
const router  = express.Router();
const pool    = require('../db');

router.get('/', async (req, res) => {
    try {
        const [[revRow]]    = await pool.query(`
            SELECT IFNULL(SUM(PaymentAmount), 0) AS total_revenue
            FROM Payment
            WHERE PaymentStatus = 'Success'
        `);

        const [[ordersRow]] = await pool.query(`
            SELECT COUNT(*) AS active_orders
            FROM Orders
            WHERE Order_Status NOT IN ('Delivered', 'Cancelled')
        `);

        const [[shipRow]]   = await pool.query(`
            SELECT COUNT(*) AS pending_shipments
            FROM Shipment
            WHERE ShipmentStatus IN ('Processing', 'Dispatched')
        `);

        const [[stockRow]]  = await pool.query(`
            SELECT COUNT(DISTINCT Product_ID) AS low_stock_count
            FROM Warehouse_Product
            WHERE Stock_Level < 15
        `);

        res.json({
            total_revenue:     parseFloat(revRow.total_revenue),
            active_orders:     ordersRow.active_orders,
            pending_shipments: shipRow.pending_shipments,
            low_stock_alerts:  stockRow.low_stock_count,
        });

    } catch (err) {
        console.error('[/api/stats]', err.message);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// GET /api/stats/revenue - Revenue by day
router.get('/revenue', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                DATE_FORMAT(PaymentDate, '%b %d') AS date,
                SUM(PaymentAmount) AS revenue
            FROM Payment
            WHERE PaymentStatus = 'Success'
            GROUP BY PaymentDate
            ORDER BY PaymentDate ASC
            LIMIT 14
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch revenue stats' });
    }
});

// GET /api/stats/top-products - Top selling products
router.get('/top-products', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                p.Product_Name AS name,
                SUM(op.Quantity_Ordered) AS total_sold
            FROM Order_Product op
            JOIN Product p ON op.Product_ID = p.Product_ID
            JOIN Orders o ON op.Order_ID = o.Order_ID
            WHERE o.Order_Status != 'Cancelled'
            GROUP BY p.Product_ID, p.Product_Name
            ORDER BY total_sold DESC
            LIMIT 5
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch top products stats' });
    }
});

// GET /api/stats/order-trends - Orders by status
router.get('/order-trends', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                Order_Status AS status,
                COUNT(*) AS count
            FROM Orders
            GROUP BY Order_Status
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch order trends stats' });
    }
});

module.exports = router;
