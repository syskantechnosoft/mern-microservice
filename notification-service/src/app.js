require('dotenv').config();
const express = require('express');
const { connectConsumer } = require('./config/kafka');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Notification Logic (Mocking Email/SMS)
const handleOrderPlaced = async (payload) => {
    const { orderId, userId, totalPrice } = payload;
    console.log(`[NOTIFICATION] Sending order confirmation for Order: ${orderId} to User: ${userId}. Total: ${totalPrice}`);
    // In a real app, integrate with SendGrid, Twilio, etc.
};

connectConsumer(handleOrderPlaced).catch(console.error);

app.get('/health', (req, res) => {
    res.json({ status: 'Notification Service is active' });
});

module.exports = app;
