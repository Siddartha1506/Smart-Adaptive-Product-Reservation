const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to SQLite:', err);
    } else {
        console.log('Connected to SQLite database.');
        initDb();
    }
});

function initDb() {
    db.serialize(() => {
        // Users
        db.run(`
            CREATE TABLE IF NOT EXISTS Users (
                user_id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Products
        db.run(`
            CREATE TABLE IF NOT EXISTS Products (
                product_id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_name TEXT NOT NULL,
                category TEXT NOT NULL,
                platform TEXT NOT NULL,
                image_url TEXT,
                current_price REAL NOT NULL,
                previous_price REAL NOT NULL,
                lowest_price REAL NOT NULL,
                lowest_price_last_year REAL NOT NULL,
                date TEXT NOT NULL -- To simulate 'Date' of price update
            )
        `);

        // Reservations
        db.run(`
            CREATE TABLE IF NOT EXISTS Reservations (
                reservation_id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                product_id INTEGER NOT NULL,
                target_price REAL NOT NULL,
                reservation_status TEXT DEFAULT 'Pending', -- Pending, Reserved, Cancelled, Completed
                reservation_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                start_date DATETIME,
                end_date DATETIME,
                order_status TEXT, -- e.g., 'Order Placed'
                order_date DATETIME,
                FOREIGN KEY (user_id) REFERENCES Users(user_id),
                FOREIGN KEY (product_id) REFERENCES Products(product_id)
            )
        `);

        // Product Price History
        db.run(`
            CREATE TABLE IF NOT EXISTS Product_Price_History (
                history_id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER,
                product_name TEXT,
                price REAL NOT NULL,
                date TEXT NOT NULL,
                FOREIGN KEY (product_id) REFERENCES Products(product_id)
            )
        `);

        console.log('Database schema reconfigured.');
    });
}

module.exports = db;
