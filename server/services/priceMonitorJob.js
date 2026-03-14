const cron = require('node-cron');
const db = require('../database/init');

console.log('Starting background Price Monitoring Job (10s interval)...');

cron.schedule('*/10 * * * * *', () => {
    // Check all Pending reservations
    db.all(`
        SELECT r.reservation_id, r.target_price, p.current_price, p.product_name, u.email 
        FROM Reservations r 
        JOIN Products p ON r.product_id = p.product_id 
        JOIN Users u ON r.user_id = u.user_id
        WHERE r.reservation_status = 'Pending'
    `, [], (err, reservations) => {
        if (err || !reservations) return;

        reservations.forEach(res => {
            console.log(`[Monitor] Checking ${res.product_name}: Target ${res.target_price}, Current ${res.current_price}`);
            
            if (res.current_price <= res.target_price) {
                console.log(`[Notification] Target price reached for ${res.product_name}! Marking as Reserved.`);
                db.run(`UPDATE Reservations SET reservation_status = 'Reserved' WHERE reservation_id = ?`, [res.reservation_id]);
                // In a real app we would send an email notification here
            }
        });
    });
});

module.exports = {};
