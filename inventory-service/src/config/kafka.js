const { Kafka } = require('kafkajs');
require('dotenv').config();

const kafka = new Kafka({
    clientId: process.env.KAFKA_CLIENT_ID || 'inventory-service',
    brokers: [process.env.KAFKA_BROKER || 'localhost:9094'],
});

const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID || 'inventory-group' });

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
        console.log('Kafka Consumer connected and running');
    } catch (error) {
        console.error('Error in Kafka Consumer:', error);
    }
};

module.exports = { connectConsumer };
