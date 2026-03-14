const api = require('./services/amazonApi');
api.fetchRealAmazonDeals().then(console.log).catch(console.error);
