const pool = require('../config/database');

// Получить список новостей (с фильтром по региону)
const getNews = async (req, res) => {
    try {
        const region = req.query.region || 'world';
        
        let query = 'SELECT * FROM homepage_news';
        let params = [];

        if (region !== 'all') {
            query += ' WHERE region = ?';
            params.push(region);
        }

        query += ' ORDER BY date DESC, id DESC';

        const [rows] = await pool.execute(query, params);
        res.json(rows);
    } catch (err) {
        console.error('getNews error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Получить одну новость по ID
const getNewsById = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const [rows] = await pool.execute('SELECT * FROM homepage_news WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Новость не найдена' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error('getNewsById error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    getNews,
    getNewsById
};