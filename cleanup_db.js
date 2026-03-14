const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'server', 'database', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // Delete existing iPhone 15 records to avoid name collisions
    db.run("DELETE FROM Products WHERE product_name LIKE '%iPhone 15%'", [], (err) => {
        console.log('Deleted iPhone 15 products');
        db.run("DELETE FROM Product_Price_History WHERE product_name LIKE '%iPhone 15%'", [], (err) => {
            console.log('Deleted iPhone 15 history');
            process.exit();
        });
    });
});
