const express = require('express');
const router = express.Router();
const db = require('../database/init');

// Middleware to mock auth for MVP (in a real app, verify JWT here)
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    req.userId = req.headers['user-id'] || 1; // Default to 1 if testing without proper token
    next();
};

// Create a new reservation
router.post('/', authMiddleware, (req, res) => {
    const { product_id, target_price, duration_days = 30 } = req.body;
    
    const now = new Date();
    const endDate = new Date();
    endDate.setDate(now.getDate() + parseInt(duration_days));

    db.run(`INSERT INTO Reservations (user_id, product_id, target_price, start_date, end_date) VALUES (?, ?, ?, ?, ?)`,
        [req.userId, product_id, target_price, now.toISOString(), endDate.toISOString()],
        function(err) {
            if (err) return res.status(500).json({ error: 'Error creating reservation' });
            res.status(201).json({ message: 'Reservation created', reservationId: this.lastID });
        }
    );
});

// Get user reservations
router.get('/', authMiddleware, (req, res) => {
    const query = `
        SELECT r.*, p.product_name, p.category, p.platform, p.current_price 
        FROM Reservations r
        JOIN Products p ON r.product_id = p.product_id
        WHERE r.user_id = ?
    `;
    db.all(query, [req.userId], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(rows);
    });
});

// Cancel a reservation
router.delete('/:id', authMiddleware, (req, res) => {
    db.run(`UPDATE Reservations SET reservation_status = 'Cancelled' WHERE reservation_id = ? AND user_id = ?`, 
        [req.params.id, req.userId], 
        function(err) {
            if (err) return res.status(500).json({ error: 'Database error' });
            res.json({ message: 'Reservation cancelled' });
    });
});

module.exports = router;
