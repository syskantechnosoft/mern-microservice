require('dotenv').config();
const express = require('express');
const Shipping = require('./models/Shipping');
const { connectConsumer } = require('./config/kafka');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Shipping Logic
const handleOrderPlaced = async (payload) => {
    try {
        const { orderId } = payload;
        console.log(`[SHIPPING] Creating shipment for Order: ${orderId}`);

        await Shipping.create({
            orderId,
            status: 'pending',
            trackingNumber: `TRK-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
        });
    } catch (error) {
        console.error('Error creating shipment:', error);
    }
};

connectConsumer(handleOrderPlaced).catch(console.error);

app.get('/api/v1/shipping/:orderId', async (req, res) => {
    try {
        const shipping = await Shipping.findOne({ where: { orderId: req.params.orderId } });
        if (!shipping) return res.status(404).json({ message: 'Shipment not found' });
        res.json(shipping);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = app;
