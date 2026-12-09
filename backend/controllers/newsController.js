// newsController.js
const pool = require('../config/database');
// Разрешённые регионы
const allowedRegions = ['world', 'russia','moscow', 'spb', 'ekb', 'kazan', 'novosib', 'rostov', 'krasnodar', 'nizhny'];
// Получить список новостей
const getNews = async (req, res) => {
    try {
        const region = req.query.region || 'world';
        if (region !== 'all' && !allowedRegions.includes(region)) {
            return res.status(400).json({
                error: 'Некорректный регион'
            });}
             //  Добавляем лимит (по умолчанию 20, максимум 50)
        const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);
        let query = 'SELECT * FROM homepage_news';
        let params = [];

        if (region !== 'all') {
            query += ' WHERE region = ?';
            params.push(region);
        }
        query += ' ORDER BY date DESC, id DESC LIMIT ?';
        params.push(limit); // 👈 Передаем лимит в параметрах
        const [rows] = await pool.execute(query, params);
        res.json(rows);
    } catch (err) {
        console.error('getNews error:', err);
        res.status(500).json({
            error: 'Internal server error'
        });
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
