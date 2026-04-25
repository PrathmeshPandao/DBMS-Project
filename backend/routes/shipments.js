// routes/shipments.js  — GET /api/shipments
const express = require('express');
const router  = express.Router();
const pool    = require('../db');

router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                sh.ShipmentID,
                sh.TrackingNumber,
                sh.Carrier,
                DATE_FORMAT(sh.ShippedDate,      '%b %d, %Y') AS shipped_date,
                DATE_FORMAT(sh.EstimatedArrival, '%b %d, %Y') AS eta,
                sh.ShipmentStatus,
                o.Order_ID,
                o.Order_Status,
                CONCAT(u.First_Name,' ',u.Last_Name) AS customer,
                w.Warehouse_name AS warehouse
            FROM Shipment sh
            JOIN Orders    o  ON sh.Order_ID     = o.Order_ID
            JOIN Users     u  ON o.UserID         = u.UserID
            LEFT JOIN Warehouse w ON sh.Warehouse_ID = w.Warehouse_ID
            ORDER BY sh.ShipmentID DESC
        `);
        res.json(rows);
    } catch (err) {
        console.error('[/api/shipments]', err.message);
        res.status(500).json({ error: 'Failed to fetch shipments' });
    }
});

module.exports = router;
