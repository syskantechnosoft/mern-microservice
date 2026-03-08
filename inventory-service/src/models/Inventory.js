const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Note: In this demo, we use a separate Inventory table or reuse Product concept.
// Let's assume Inventory Service manages stock by Product ID.
const Inventory = sequelize.define('Inventory', {
    productId: {
        type: DataTypes.UUID,
        primaryKey: true
    },
    stock: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    }
});

module.exports = Inventory;
