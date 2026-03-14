const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const categories = ['Mobile', 'Laptop', 'Accessories', 'Tablet', 'Electronics'];
const platforms = ['Amazon', 'Flipkart'];

const productTemplates = [
    { name: 'iPhone 15 Pro Max', category: 'Mobile' },
    { name: 'Samsung Galaxy S24 Ultra', category: 'Mobile' },
    { name: 'Google Pixel 8 Pro', category: 'Mobile' },
    { name: 'OnePlus 12', category: 'Mobile' },
    { name: 'Nothing Phone (2)', category: 'Mobile' },
    { name: 'MacBook Air M3', category: 'Laptop' },
    { name: 'Dell XPS 15', category: 'Laptop' },
    { name: 'Lenovo ThinkPad X1 Carbon', category: 'Laptop' },
    { name: 'ASUS ROG Zephyrus G14', category: 'Laptop' },
    { name: 'HP Spectre x360', category: 'Laptop' },
    { name: 'Sony WH-1000XM5', category: 'Accessories' },
    { name: 'Apple AirPods Pro (2nd Gen)', category: 'Accessories' },
    { name: 'Logitech MX Master 3S', category: 'Accessories' },
    { name: 'Keychron K8 Pro Keyboard', category: 'Accessories' },
    { name: 'Samsung T7 Shield 1TB', category: 'Accessories' },
    { name: 'iPad Pro 12.9" M2', category: 'Tablet' },
    { name: 'Samsung Galaxy Tab S9 Ultra', category: 'Tablet' },
    { name: 'iPad Air (5th Gen)', category: 'Tablet' },
    { name: 'Lenovo Tab P12 Pro', category: 'Tablet' },
    { name: 'Microsoft Surface Pro 9', category: 'Tablet' },
    { name: 'LG C3 OLED 55" TV', category: 'Electronics' },
    { name: 'Sony PlayStation 5', category: 'Electronics' },
    { name: 'Xbox Series X', category: 'Electronics' },
    { name: 'Nintendo Switch OLED', category: 'Electronics' },
    { name: 'Sonos Arc Soundbar', category: 'Electronics' }
];

// Helper to generate a random price
function getRandomPrice(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Generate exactly 50 products by iterating and duplicating some templates
const products = [];
let idCounter = 101; // Start IDs at 101 as per the prompt example

for (let i = 0; i < 50; i++) {
    const template = productTemplates[i % productTemplates.length];
    
    // Vary base prices based on category
    let basePriceRange = [10000, 20000];
    if (template.category === 'Mobile') basePriceRange = [50000, 150000];
    if (template.category === 'Laptop') basePriceRange = [60000, 250000];
    if (template.category === 'Tablet') basePriceRange = [30000, 100000];
    if (template.category === 'Electronics') basePriceRange = [30000, 200000];
    if (template.category === 'Accessories') basePriceRange = [2000, 30000];

    // Calculate realistic prices
    const lowest_price = getRandomPrice(basePriceRange[0], basePriceRange[1]);
    const previous_price = lowest_price + getRandomPrice(2000, 15000); // Prev price is usually higher
    
    // Current price is occasionally lowest price (a deal!) or somewhere in between
    const isDeal = Math.random() > 0.8;
    const current_price = isDeal ? lowest_price : lowest_price + getRandomPrice(500, previous_price - lowest_price);
    
    // Lowest Price Last Year must be <= Current Price (and generally lower)
    const lowest_price_last_year = current_price - getRandomPrice(1000, 5000);
    
    const platform = platforms[i % platforms.length]; // Alternate platforms
    
    // Generate a random date within the last 30 days
    const dateObj = new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000));
    const date = dateObj.toISOString().split('T')[0]; // YYYY-MM-DD

    // Unique suffix for duplicates to simulate different variants/sellers
    const suffix = i >= productTemplates.length ? ` (Variant ${Math.floor(i/productTemplates.length) + 1})` : '';

    // Generate a simple placeholder image URL based on category
    const image_url = `https://placehold.co/400x300/f3f4f6/4f46e5?text=${encodeURIComponent(template.category)}`;

    products.push({
        name: template.name + suffix,
        category: template.category,
        platform: platform,
        image_url: image_url,
        current_price: current_price,
        previous_price: previous_price,
        lowest_price: lowest_price,
        lowest_price_last_year: lowest_price_last_year,
        date: date
    });
}

db.serialize(() => {
    // Wait for the Db initialized by init.js or run independently
    db.run("BEGIN TRANSACTION");
    const stmt = db.prepare(`
        INSERT INTO Products (product_name, category, platform, image_url, current_price, previous_price, lowest_price, lowest_price_last_year, date) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    products.forEach((p, index) => {
        const productId = idCounter + index;
        stmt.run(p.name, p.category, p.platform, p.image_url, p.current_price, p.previous_price, p.lowest_price, p.lowest_price_last_year, p.date);

        // Seed History for this product
        const historyStmt = db.prepare(`INSERT INTO Product_Price_History (product_id, product_name, price, date) VALUES (?, ?, ?, ?)`);
        
        // Generate 12 historical points (once per month for a year)
        for (let j = 12; j >= 0; j--) {
            const histDate = new Date();
            histDate.setMonth(histDate.getMonth() - j);
            
            // Random price between lowest_last_year and previous_price
            const histPrice = getRandomPrice(p.lowest_price_last_year, p.previous_price);
            historyStmt.run(productId, p.name, histPrice, histDate.toISOString().split('T')[0]);
        }
        historyStmt.finalize();
    });

    stmt.finalize();
    db.run("COMMIT", (err) => {
        if (err) {
            console.error("Error seeding products and history:", err);
        } else {
            console.log(`Successfully seeded ${products.length} products and their history.`);
        }
        db.close();
    });
});
