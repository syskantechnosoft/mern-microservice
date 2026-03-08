require('dotenv').config();
const express = require('express');
const redis = require('redis');
const Product = require('./models/Product');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Redis Connection
const redisClient = redis.createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
redisClient.connect().catch(console.error);

// Routes
// [GET] /api/v1/product
app.get('/api/v1/product', async (req, res) => {
    try {
        const cacheKey = 'all_products';
        const cachedProducts = await redisClient.get(cacheKey);

        if (cachedProducts) {
            console.log('Serving from cache');
            return res.json(JSON.parse(cachedProducts));
        }

        const products = await Product.findAll();
        await redisClient.set(cacheKey, JSON.stringify(products), { EX: 3600 });

        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [GET] /api/v1/product/:id
app.get('/api/v1/product/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const cacheKey = `product_${id}`;

        const cachedProduct = await redisClient.get(cacheKey);
        if (cachedProduct) {
            console.log('Serving from cache');
            return res.json(JSON.parse(cachedProduct));
        }

        const product = await Product.findByPk(id);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        await redisClient.set(cacheKey, JSON.stringify(product), { EX: 3600 });
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [POST] /api/v1/product (Admin only - assumed validated by gateway)
app.post('/api/v1/product', async (req, res) => {
    try {
        const { name, description, price, stock } = req.body;
        const product = await Product.create({ name, description, price, stock });

        // Invalidate cache
        await redisClient.del('all_products');

        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = app;
