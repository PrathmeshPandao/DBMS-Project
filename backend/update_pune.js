const pool = require('./db');

async function updateDB() {
    try {
        // Update currency related columns across the database. (e.g., Payment tables, but Payment Currency is USD, we'll change it to INR)
        await pool.query("UPDATE Payment SET PaymentCurrency = 'INR'");
        
        // Update Warehouses
        await pool.query("UPDATE Warehouse SET Warehouse_name='Pune Hub', City='Pune', State='Maharashtra', Zip_Code='411001' WHERE Warehouse_ID=1");
        await pool.query("UPDATE Warehouse SET Warehouse_name='Mumbai Central', City='Mumbai', State='Maharashtra', Zip_Code='400001' WHERE Warehouse_ID=2");
        await pool.query("UPDATE Warehouse SET Warehouse_name='Nagpur Warehouse', City='Nagpur', State='Maharashtra', Zip_Code='440001' WHERE Warehouse_ID=3");

        console.log("Warehouses & Payments successfully updated to Maharashtra & INR!");
    } catch(err) {
        console.error(err);
    } finally {
        process.exit();
    }
}
updateDB();
