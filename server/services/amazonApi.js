const axios = require('axios');

const RAPIDAPI_KEY = 'e3fb244ed4mshe5cdc2187101a2ep1d64f2jsnd494bd1e5c1d';
const RAPIDAPI_HOST = 'amazon-price-history-tracker8.p.rapidapi.com';

/**
 * Fetches the real deals from the Amazon Price History Tracker API.
 * The API requires sending specific form-urlencoded data for a product or category search.
 */
async function fetchRealAmazonDeals() {
    try {
        const options = {
            method: 'POST',
            url: `https://${RAPIDAPI_HOST}/amazon.php`,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'x-rapidapi-host': RAPIDAPI_HOST,
                'x-rapidapi-key': RAPIDAPI_KEY
            },
            data: new URLSearchParams({
                search: 'today deals', // Get live daily flash deals
                domain: 'in' // Target Amazon India (₹)
            })
        };

        const response = await axios.request(options);
        
        let rawData = [];
        if (response.data && Array.isArray(response.data)) {
            rawData = response.data;
        } else if (response.data && response.data.results) {
            rawData = response.data.results;
        }

        // Add defensive mapping since third-party API payloads vary
        if (rawData.length === 0) {
            // Fallback for demonstration if the API key is not subscribed or hits rate limits
            return generateMockFlashDeals();
        }

        return rawData.map((item, index) => {
             return {
                 deal_id: item.asin || `api_${index}`,
                 title: item.title || item.name || 'Amazon Deals',
                 price: item.price || item.current_price || "",
                 original_price: item.original_price || item.listPrice || null,
                 image: item.image || item.thumbnail || null
             };
        });
    } catch (error) {
        console.error('Error fetching real Amazon deals:', error.response?.data || error.message);
        return generateMockFlashDeals(); // Return mock data if API limits hit
    }
}

// Helper to provide realistic demo data so the app doesn't break if the API key fails
function generateMockFlashDeals() {
    return [
        { asin: 'B0CHX1W1XY', title: 'Apple iPhone 15 Pro (256 GB) - Natural Titanium', price: '128900', original_price: '134900' },
        { asin: 'B0CHX2F5QV', title: 'Apple iPhone 15 (128 GB) - Blue', price: '72999', original_price: '79900' },
        { asin: 'B0BDJG7G5T', title: 'Samsung Galaxy S23 Ultra 5G (Green, 12GB, 256GB Storage)', price: '104999', original_price: '149999' },
        { asin: 'B0CQ4KNB6T', title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones', price: '24990', original_price: '34990' },
        { asin: 'B0B8ZNGH25', title: 'MacBook Air M2 chip (2022) - Space Gray', price: '104900', original_price: '114900' },
        { asin: 'B09G9F55SS', title: 'Apple Watch Series 9 [GPS 41mm] Smartwatch', price: '41900', original_price: '44900' },
    ];
}

/**
 * Alternative function if we need to track a specific product ASIN for history
 */
async function fetchProductHistory(asin) {
    try {
        const options = {
            method: 'POST',
            url: `https://${RAPIDAPI_HOST}/amazon.php`,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'x-rapidapi-host': RAPIDAPI_HOST,
                'x-rapidapi-key': RAPIDAPI_KEY
            },
            data: new URLSearchParams({
                url: `https://www.amazon.in/dp/${asin}`,
                domain: 'in'
            })
        };

        const response = await axios.request(options);
        // If API fails or asks for subscription, use local JSON
        if (response.data && (response.data.message || response.data.error)) {
            return getSimulatedHistoryData();
        }
        return response.data;
    } catch (error) {
        return getSimulatedHistoryData();
    }
}

function getSimulatedHistoryData() {
    try {
        const data = require('../data/amazon_history');
        // Structure fake response to match RapidAPI format the prediction job expects
        const apiFormat = [];
        data[0].pricedata.forEach(item => {
            apiFormat.push({ price: item.currentprice, datec: item.datec });
        });
        return { data: apiFormat };
    } catch (e) {
        return null; // File missing
    }
}

module.exports = {
    fetchRealAmazonDeals,
    fetchProductHistory
};
