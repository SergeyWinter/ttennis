const pool = require('../config/database');

// Создать новость
const createNews = async (req, res) => {
    try {
        const { region, category, date, title, preview, text, image } = req.body;

        // Валидация
        if (!title || !region) {
            return res.status(400).json({ error: 'Заголовок и регион обязательны' });
        }

        const [result] = await pool.execute(
            `INSERT INTO homepage_news (region, category, date, title, preview, text, image) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [region, category || '', date || null, title, preview || '', text || '', image || null]
        );

        res.status(201).json({ id: result.insertId, message: 'Новость создана' });
    } catch (err) {
        console.error('createNews error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Обновить новость
const updateNews = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'Неверный ID' });

        const { region, category, date, title, preview, text, image } = req.body;

        const [result] = await pool.execute(
            `UPDATE homepage_news 
             SET region = ?, category = ?, date = ?, title = ?, preview = ?, text = ?, image = ?
             WHERE id = ?`,
            [region, category, date, title, preview, text, image, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Новость не найдена' });
        }

        res.json({ message: 'Новость обновлена' });
    } catch (err) {
        console.error('updateNews error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Удалить новость
const deleteNews = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'Неверный ID' });

        const [result] = await pool.execute('DELETE FROM homepage_news WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Новость не найдена' });
        }

        res.json({ message: 'Новость удалена' });
    } catch (err) {
        console.error('deleteNews error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { createNews, updateNews, deleteNews };