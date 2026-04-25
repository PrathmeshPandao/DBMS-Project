// routes/suppliers.js  — GET /api/suppliers
const express = require('express');
const router  = express.Router();
const pool    = require('../db');

router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                s.SupplierID,
                s.Supplier_Name,
                s.Supplier_Email,
                s.Supplier_PhoneNumber,
                s.Supplier_Rating,
                s.City,
                s.Country,
                COUNT(sp.Product_ID)           AS product_count,
                ROUND(AVG(sp.Wholesale_Cost),2) AS avg_wholesale
            FROM Supplier s
            LEFT JOIN Supplier_Product sp ON s.SupplierID = sp.SupplierID
            GROUP BY s.SupplierID, s.Supplier_Name, s.Supplier_Email,
                     s.Supplier_PhoneNumber, s.Supplier_Rating, s.City, s.Country
            ORDER BY s.Supplier_Rating DESC
        `);
        res.json(rows);
    } catch (err) {
        console.error('[/api/suppliers]', err.message);
        res.status(500).json({ error: 'Failed to fetch suppliers' });
    }
});

module.exports = router;
