// routes/inventory.js  — GET /api/inventory/lowstock
// Returns products whose total stock across ALL warehouses is below threshold.
// Also returns the supplier name so the frontend can show "Contact Supplier".

const express = require('express');
const router  = express.Router();
const pool    = require('../db');

// GET /api/inventory/lowstock?threshold=15&limit=5
router.get('/lowstock', async (req, res) => {
    const threshold = parseInt(req.query.threshold) || 15;
    const limit     = Math.min(parseInt(req.query.limit) || 5, 50);

    try {
        const [rows] = await pool.query(`
            SELECT
                p.Product_ID,
                p.Product_Name                          AS name,
                p.Price,
                SUM(wp.Stock_Level)                     AS total_stock,
                GROUP_CONCAT(DISTINCT w.Warehouse_name
                    ORDER BY wp.Stock_Level ASC
                    SEPARATOR ', ')                     AS warehouses,
                MIN(wp.Stock_Level)                     AS min_stock,
                s.Supplier_Name                         AS supplier,
                s.Supplier_Email                        AS supplier_email,
                sp.Wholesale_Cost
            FROM Product p
            JOIN Warehouse_Product wp
                ON p.Product_ID = wp.Product_ID
            JOIN Warehouse w
                ON wp.Warehouse_ID = w.Warehouse_ID
            LEFT JOIN Supplier_Product sp
                ON p.Product_ID = sp.Product_ID
            LEFT JOIN Supplier s
                ON sp.SupplierID = s.SupplierID
            GROUP BY
                p.Product_ID, p.Product_Name, p.Price,
                s.Supplier_Name, s.Supplier_Email, sp.Wholesale_Cost
            HAVING SUM(wp.Stock_Level) < ?
            ORDER BY total_stock ASC
            LIMIT ?
        `, [threshold, limit]);

        const items = rows.map(r => ({
            id:             r.Product_ID,
            name:           r.name,
            sku:            `SKU-${String(r.Product_ID).padStart(4, '0')}`,
            price:          parseFloat(r.Price),
            total_stock:    r.total_stock,
            min_stock:      r.min_stock,
            warehouses:     r.warehouses,
            supplier:       r.supplier       || 'Unknown',
            supplier_email: r.supplier_email || '',
            wholesale_cost: r.Wholesale_Cost ? parseFloat(r.Wholesale_Cost) : null,
            urgency:        r.total_stock <= 5 ? 'critical' : 'warning',
        }));

        res.json(items);

    } catch (err) {
        console.error('[/api/inventory/lowstock]', err.message);
        res.status(500).json({ error: 'Failed to fetch low stock inventory' });
    }
});

// GET /api/inventory — all products with total stock
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT
                p.Product_ID,
                p.Product_Name,
                p.Price,
                p.Quantity                  AS catalog_qty,
                IFNULL(SUM(wp.Stock_Level), 0) AS warehouse_stock,
                COUNT(DISTINCT wp.Warehouse_ID) AS in_warehouses
            FROM Product p
            LEFT JOIN Warehouse_Product wp ON p.Product_ID = wp.Product_ID
            GROUP BY p.Product_ID, p.Product_Name, p.Price, p.Quantity
            ORDER BY warehouse_stock ASC
        `);

        res.json(rows);

    } catch (err) {
        console.error('[/api/inventory]', err.message);
        res.status(500).json({ error: 'Failed to fetch inventory' });
    }
});

// POST /api/inventory/product
// Adds a new product, assigns to warehouses, and links to supplier
router.post('/product', async (req, res) => {
    const { name, price, dimensions, weight, supplierId, wholesaleCost, warehouses } = req.body;

    if (!name || isNaN(price)) {
        return res.status(400).json({ error: 'Missing name or invalid price' });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Calculate total quantity
        const totalQuantity = (warehouses || []).reduce((sum, w) => sum + parseInt(w.stock || 0), 0);

        // Get max Product_ID
        const [[{ nextId }]] = await connection.query('SELECT IFNULL(MAX(Product_ID), 0) + 1 AS nextId FROM Product');

        // 1. Insert Product
        await connection.query(
            'INSERT INTO Product (Product_ID, Product_Name, Quantity, Price, Dimensions, Weight) VALUES (?, ?, ?, ?, ?, ?)',
            [nextId, name, totalQuantity, parseFloat(price), dimensions || null, weight ? parseFloat(weight) : null]
        );

        // 2. Insert Supplier_Product
        if (supplierId && wholesaleCost) {
            await connection.query(
                'INSERT INTO Supplier_Product (SupplierID, Product_ID, Wholesale_Cost) VALUES (?, ?, ?)',
                [parseInt(supplierId), nextId, parseFloat(wholesaleCost)]
            );
        }

        // 3. Insert Warehouse_Product for each warehouse
        if (warehouses && warehouses.length > 0) {
            for (const wh of warehouses) {
                if (parseInt(wh.stock) > 0) {
                    await connection.query(
                        'INSERT INTO Warehouse_Product (Warehouse_ID, Product_ID, Stock_Level) VALUES (?, ?, ?)',
                        [parseInt(wh.id), nextId, parseInt(wh.stock)]
                    );
                }
            }
        }

        await connection.commit();
        res.json({ message: 'Product added successfully', productId: nextId });

    } catch (err) {
        await connection.rollback();
        console.error('[/api/inventory/product]', err.message);
        res.status(500).json({ error: 'Failed to add product' });
    } finally {
        connection.release();
    }
});

module.exports = router;
