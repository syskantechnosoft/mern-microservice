const { Kafka } = require('kafkajs');
require('dotenv').config();

const kafka = new Kafka({
    clientId: process.env.KAFKA_CLIENT_ID || 'shipping-service',
    brokers: [process.env.KAFKA_BROKER || 'localhost:9094'],
});

const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID || 'shipping-group' });

const connectConsumer = async (onMessage) => {
    try {
        await consumer.connect();
        await consumer.subscribe({ topic: process.env.KAFKA_TOPIC || 'order-events', fromBeginning: true });

        await consumer.run({
            eachMessage: async ({ topic, partition, message }) => {
                const payload = JSON.parse(message.value.toString());
                await onMessage(payload);
            },
        });
        console.log('Shipping Kafka Consumer connected');
    } catch (error) {
        console.error('Error in Shipping Kafka Consumer:', error);
    }
};

module.exports = { connectConsumer };
