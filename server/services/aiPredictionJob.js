const db = require('../database/init');

async function predictPrice(productName, currentPrice, asin = null) {
    return new Promise((resolve, reject) => {
        // Query historical data for this product
        db.all(`SELECT price, date FROM Product_Price_History WHERE product_name LIKE ? ORDER BY date ASC`, [`%${productName}%`], (err, rows) => {
            if (err) return reject(err);

            let historyData = rows.map(r => ({ price: r.price, date: r.date }));
            let actualCurrentPrice = currentPrice;

            if (historyData.length > 0) {
                // Use the latest historical price as current if not provided
                if (!actualCurrentPrice) {
                    actualCurrentPrice = historyData[historyData.length - 1].price;
                }

                // Simple Trend Prediction: Moving Average / Linear Trend
                // For this MVP, we'll calculate the average change per month
                const firstPrice = historyData[0].price;
                const lastPrice = historyData[historyData.length - 1].price;
                const totalChange = lastPrice - firstPrice;
                const avgChange = totalChange / (historyData.length > 1 ? historyData.length - 1 : 1);

                // Predict price in 30 days
                const predictedMin = Math.round(lastPrice + avgChange - (lastPrice * 0.02));
                const predictedMax = Math.round(lastPrice + avgChange + (lastPrice * 0.02));

                // Predicted lowest possible (historical min)
                const possibleLowest = Math.min(...historyData.map(h => h.price));

                resolve({
                    productName,
                    currentPrice: actualCurrentPrice,
                    predictedPriceRange: {
                        min: predictedMin,
                        max: predictedMax
                    },
                    possibleLowestYear: possibleLowest,
                    recommendation: predictedMin < actualCurrentPrice ? "Wait for drop" : "Buy now",
                    history: historyData // Return history for graph
                });
            } else {
                // If no history exists, return error or message instead of random
                resolve({
                    productName,
                    currentPrice: actualCurrentPrice || 0,
                    error: "No historical data found for this product. AI prediction requires prior price history.",
                    recommendation: "Check back later"
                });
            }
        });
    });
}

module.exports = {
    predictPrice
};
