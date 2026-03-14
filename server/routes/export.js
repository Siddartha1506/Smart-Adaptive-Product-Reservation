const express = require('express');
const router = express.Router();
const db = require('../database/init');
const XLSX = require('xlsx');

// Export Excel report
router.get('/excel', (req, res) => {
    const query = `
        SELECT r.*, p.product_name, p.platform, p.current_price, p.lowest_price_last_year
        FROM Reservations r
        JOIN Products p ON r.product_id = p.product_id
        WHERE r.user_id = ?
    `;
    
    // User ID 1 for prototype
    const userId = req.headers['user-id'] || 1;

    db.all(query, [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });

        const excelData = rows.map(row => {
            // Requirement logic: Suggested frequent price (Lowest + 25% of range)
            const range = row.current_price - row.lowest_price_last_year;
            const mostFrequentPrice = Math.floor(row.lowest_price_last_year + (range * 0.25));
            
            // Notification logic
            const isTargetReached = row.current_price <= row.target_price;
            const notification = isTargetReached ? '✅ Target Reached' : '⏳ Tracking';

            return {
                'Product Name': row.product_name,
                'Platform': row.platform,
                'Current Price': row.current_price,
                'Lowest Price Last Year': row.lowest_price_last_year,
                'Most Frequent Price': mostFrequentPrice,
                'Target Price': row.target_price,
                'Reservation Start': row.start_date ? new Date(row.start_date).toLocaleDateString() : 'N/A',
                'Reservation End': row.end_date ? new Date(row.end_date).toLocaleDateString() : 'N/A',
                'Order Date': row.order_date ? new Date(row.order_date).toLocaleDateString() : 'N/A',
                'Order Status': row.order_status || 'Pending',
                'Notification': notification
            };
        });

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(excelData);
        XLSX.utils.book_append_sheet(wb, ws, 'Reservations Report');

        const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
        
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=reservations_report.xlsx');
        res.send(buffer);
    });
});

module.exports = router;
