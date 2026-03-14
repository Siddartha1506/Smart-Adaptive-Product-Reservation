const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const reservationRoutes = require('./routes/reservations');
const dealsRoutes = require('./routes/deals');
const productsRoutes = require('./routes/products');
const exportRoutes = require('./routes/export');
const predictionsRoutes = require('./routes/predictions');
require('./services/priceMonitorJob'); // Start background job

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/deals', dealsRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/predictions', predictionsRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'API is running' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
