require('dotenv').config();
const express = require('express');
const Inventory = require('./models/Inventory');
const { connectConsumer } = require('./config/kafka');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Stock Update Logic
const handleOrderPlaced = async (payload) => {
    try {
        const { productId, quantity } = payload;
        console.log(`Processing order for product: ${productId}, quantity: ${quantity}`);

        const inventory = await Inventory.findByPk(productId);
        if (inventory) {
            inventory.stock -= quantity;
            await inventory.save();
            console.log(`Updated stock for ${productId}. New stock: ${inventory.stock}`);
        } else {
            console.warn(`Inventory not found for product: ${productId}`);
        }
    } catch (error) {
        console.error('Error updating inventory:', error);
    }
};

// Start Kafka Consumer
connectConsumer(handleOrderPlaced).catch(console.error);

// REST Routes (e.g. for checking stock or manual updates)
app.get('/api/v1/inventory/:productId', async (req, res) => {
    try {
        const inventory = await Inventory.findByPk(req.params.productId);
        if (!inventory) return res.status(404).json({ message: 'Stock not found' });
        res.json(inventory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [POST] To initialize stock (for testing/admin)
app.post('/api/v1/inventory', async (req, res) => {
    try {
        const { productId, stock } = req.body;
        const inventory = await Inventory.create({ productId, stock });
        res.status(201).json(inventory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = app;
