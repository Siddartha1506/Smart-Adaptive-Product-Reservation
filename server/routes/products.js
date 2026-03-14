const express = require('express');
const router = express.Router();
const db = require('../database/init'); // Use the same initialized db instance

// GET all products or search by query
router.get('/', (req, res) => {
    const { search } = req.query;
    
    let query = `SELECT * FROM Products`;
    const params = [];

    if (search) {
        query += ` WHERE product_name LIKE ? OR category LIKE ? OR platform LIKE ?`;
        const param = `%${search}%`;
        params.push(param, param, param);
    }

    db.all(query, params, (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Failed to fetch products' });
        }
        res.json(rows);
    });
});

module.exports = router;
