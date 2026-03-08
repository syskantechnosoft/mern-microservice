require('dotenv').config();
const express = require('express');
const Order = require('./models/Order');
const { producer } = require('./config/kafka');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.post('/api/v1/order', async (req, res) => {
    try {
        const { userId, productId, quantity, totalPrice } = req.body;

        // 1. Create Order in DB
        const order = await Order.create({
            userId,
            productId,
            quantity,
            totalPrice,
            status: 'placed'
        });

        // 2. Publish OrderPlaced Event to Kafka
        const event = {
            orderId: order.id,
            userId,
            productId,
            quantity,
            totalPrice,
            timestamp: new Date().toISOString()
        };

        await producer.send({
            topic: process.env.KAFKA_TOPIC || 'order-events',
            messages: [
                { value: JSON.stringify(event) }
            ],
        });

        res.status(201).json(order);
    } catch (error) {
        console.error('Error placing order:', error);
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/v1/order/:id', async (req, res) => {
    try {
        const order = await Order.findByPk(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = app;
