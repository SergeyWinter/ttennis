// newsController.js
const pool = require('../config/database');
// Разрешённые регионы
const allowedRegions = ['world', 'russia','moscow', 'spb', 'ekb', 'kazan', 'novosib', 'rostov', 'krasnodar', 'nizhny'];
// Получить список новостей
const getNews = async (req, res) => {
    try {
        const region = req.query.region || 'world';
        const search = req.query.search || ''; // 👈 Новый параметр
        
        if (region !== 'all' && !allowedRegions.includes(region)) {
            return res.status(400).json({ error: 'Некорректный регион' });
        }

        const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);

        let query = 'SELECT * FROM homepage_news';
        let params = [];
        let conditions = [];

        if (region !== 'all') {
            conditions.push('region = ?');
            params.push(region);
        }

        if (search) {
            conditions.push('title LIKE ?'); // 👈 Поиск по заголовку
            params.push(`%${search}%`);       // % означает "любые символы до и после"
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY date DESC, id DESC LIMIT ?';
        params.push(limit);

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
    const id = parseInt(req.params.id, 10);
        if (isNaN(id) || id <= 0) {
        return res.status(400).json({ error: 'Некорректный ID новости' });
        }
        const [rows] = await pool.execute(
            'SELECT * FROM homepage_news WHERE id = ?',
            [id]);
        if (rows.length === 0) {
            return res.status(404).json({
                error: 'Новость не найдена'
            });}
        res.json(rows[0]);
    } catch (err) {
        console.error('getNewsById error:', err);
        res.status(500).json({
            error: 'Internal server error'
        });
    }
};

module.exports = {
    getNews,
    getNewsById
};
