const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'server', 'database', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('--- Products ---');
db.all('SELECT * FROM Products', [], (err, rows) => {
    console.log(rows);
    console.log('--- Product_Price_History ---');
    db.all('SELECT * FROM Product_Price_History', [], (err, rows) => {
        console.log(rows);
        process.exit();
    });
});
