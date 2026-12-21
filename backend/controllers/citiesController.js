// citiesController.js — API для работы с городами
const pool = require('../config/database');

const getCities = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT code as value, name as label FROM cities WHERE is_active = TRUE ORDER BY name'
        );
        res.json(rows);
    } catch (err) {
        console.error('getCities error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { getCities };