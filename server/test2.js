const api = require('./services/amazonApi');
api.fetchProductHistory('B0CQ4KNB6T').then(console.log).catch(console.error);
