// server.js — EMS Backend API  (Express + MySQL2)
// Start with:  node server.js  OR  npm run dev
//
// API Routes:
//   GET /api/stats                  → KPI card values
//   GET /api/orders?limit=N         → recent orders
//   GET /api/warehouse              → warehouse capacity
//   GET /api/inventory/lowstock     → low-stock products
//   GET /api/inventory              → full product list
//   GET /health                     → server health check

const express = require('express');
const cors    = require('cors');
const pool    = require('./db');

// Route modules
const statsRouter     = require('./routes/stats');
const ordersRouter    = require('./routes/orders');
const warehouseRouter = require('./routes/warehouse');
const inventoryRouter = require('./routes/inventory');
const suppliersRouter = require('./routes/suppliers');
const shipmentsRouter = require('./routes/shipments');
const customerRouter  = require('./routes/customer');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────
app.use(cors());                        // Allow all origins (dev only)
app.use(express.json());                // Parse JSON request bodies
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// ── Routes ────────────────────────────────────────────────────
app.use('/api/stats',     statsRouter);
app.use('/api/orders',    ordersRouter);
app.use('/api/warehouse', warehouseRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/shipments', shipmentsRouter);
app.use('/api/customer', customerRouter);

// Health check
app.get('/health', async (_req, res) => {
    try {
        const [[row]] = await pool.query('SELECT 1 AS ok');
        res.json({ status: 'ok', db: row.ok === 1 ? 'connected' : 'error', ts: new Date() });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
});

// 404 fallback
app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
    console.error('[Unhandled Error]', err);
    res.status(500).json({ error: 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, async () => {
    try {
        await pool.query('SELECT 1');
        console.log('\n✅  EMS Backend running on http://localhost:' + PORT);
        console.log('📊  Database: dbmscp  →  connected successfully\n');
        console.log('   Available endpoints:');
        console.log('   GET  http://localhost:' + PORT + '/health');
        console.log('   GET  http://localhost:' + PORT + '/api/stats');
        console.log('   GET  http://localhost:' + PORT + '/api/orders');
        console.log('   GET  http://localhost:' + PORT + '/api/warehouse');
        console.log('   GET  http://localhost:' + PORT + '/api/inventory/lowstock');
        console.log('   GET  http://localhost:' + PORT + '/api/inventory');
        console.log('   GET  http://localhost:' + PORT + '/api/customer/products');
        console.log('   POST http://localhost:' + PORT + '/api/customer/cart\n');
    } catch (err) {
        console.error('❌  DB connection failed:', err.message);
        process.exit(1);
    }
});
