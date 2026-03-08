require('dotenv').config();
const app = require('./app');
const sequelize = require('./config/database');
const { connectProducer } = require('./config/kafka');

const PORT = process.env.PORT || 5002;

const start = async () => {
    try {
        await sequelize.authenticate();
        await sequelize.sync({ alter: true });

        await connectProducer();

        app.listen(PORT, () => {
            console.log(`Order Service running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Unable to connect to the database/kafka:', error);
        process.exit(1);
    }
};

start();
