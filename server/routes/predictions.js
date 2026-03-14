const express = require('express');
const router = express.Router();
const { predictPrice } = require('../services/aiPredictionJob');

// GET prediction for a product
router.get('/:product_id', async (req, res) => {
    try {
        const { product_id } = req.params;
        const { product_name, current_price } = req.query;
        
        const prediction = await predictPrice(product_name, parseFloat(current_price));
        res.json(prediction);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to generate prediction' });
    }
});

module.exports = router;
