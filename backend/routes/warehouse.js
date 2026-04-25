// routes/warehouse.js  — GET /api/warehouse
// Returns each warehouse with its capacity utilisation % and SKU count.

const express = require('express');
const router  = express.Router();
const pool    = require('../db');

router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                w.Warehouse_ID,
                w.Warehouse_name                           AS name,
                w.Warehouse_Capacity                       AS capacity,
                w.City,
                w.State,
                COUNT(wp.Product_ID)                       AS sku_count,
                IFNULL(SUM(wp.Stock_Level), 0)             AS total_stock,
                ROUND(
                    IFNULL(SUM(wp.Stock_Level), 0)
                    / w.Warehouse_Capacity * 100, 1
                )                                          AS used_pct
            FROM Warehouse w
            LEFT JOIN Warehouse_Product wp
                   ON w.Warehouse_ID = wp.Warehouse_ID
            GROUP BY
                w.Warehouse_ID,
                w.Warehouse_name,
                w.Warehouse_Capacity,
                w.City,
                w.State
            ORDER BY used_pct DESC
        `);

        const warehouses = rows.map(r => ({
            id:          r.Warehouse_ID,
            name:        r.name,
            city:        r.City,
            state:       r.State,
            capacity:    r.capacity,
            total_stock: r.total_stock,
            sku:         r.sku_count,
            used:        parseFloat(r.used_pct),
        }));

        res.json(warehouses);

    } catch (err) {
        console.error('[/api/warehouse]', err.message);
        res.status(500).json({ error: 'Failed to fetch warehouses' });
    }
});

module.exports = router;
