const express = require('express');
const router = express.Router();
const db = require('../database/init');

// Get deals (Simulate deals by picking a random set of products, or those where current_price is close to lowest)
router.get('/', (req, res) => {
    // For the prototype, we'll just grab 12 random products as "Deals" to populate the Deals page.
    const query = `
        SELECT * 
        FROM Products 
        ORDER BY RANDOM() 
        LIMIT 12
    `;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        
        // Auto-reservation logic for the prototype (User ID 1)
        const userId = 1;
        const now = new Date();
        
        rows.forEach(product => {
            // Check if already reserved
            db.get("SELECT * FROM Reservations WHERE user_id = ? AND product_id = ?", [userId, product.product_id], (err, existing) => {
                if (!existing) {
                    // Random duration: 1-2 months (30-60 days)
                    const durationDays = Math.floor(Math.random() * 31) + 30;
                    const startDate = new Date();
                    const endDate = new Date();
                    endDate.setDate(startDate.getDate() + durationDays);
                    
                    // Simulate Order placement within this period
                    // Random order date between start and end
                    const orderDate = new Date(startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime()));
                    
                    db.run(`
                        INSERT INTO Reservations (user_id, product_id, target_price, reservation_status, start_date, end_date, order_status, order_date)
                        VALUES (?, ?, ?, 'Reserved', ?, ?, ?, ?)
                    `, [
                        userId, 
                        product.product_id, 
                        product.current_price, 
                        startDate.toISOString(), 
                        endDate.toISOString(), 
                        'Order Placed', 
                        orderDate.toISOString()
                    ]);
                }
            });
        });

        // Format them similarly to how the frontend expects deals
        const formattedDeals = rows.map((item) => {
            const discount = Math.round(((item.previous_price - item.current_price) / item.previous_price) * 100);
            return {
                deal_id: item.product_id,
                product_name: item.product_name,
                platform: item.platform,
                deal_price: item.current_price,
                original_price: item.previous_price,
                discount_percentage: discount,
                image: item.image_url
            };
        });

        res.json(formattedDeals);
    });
});

module.exports = router;
