// adminCitiesController.js — CRUD для городов (админка)
const pool = require('../config/database');

const getAllCities = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT id, code, name, is_active FROM cities ORDER BY name'
        );
        res.json(rows);
    } catch (err) {
        console.error('getAllCities error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const createCity = async (req, res) => {
    try {
        const { code, name } = req.body;
        if (!code || !name) {
            return res.status(400).json({ error: 'Код и название обязательны' });
        }

        const [result] = await pool.execute(
            'INSERT INTO cities (code, name, is_active) VALUES (?, ?, TRUE)',
            [code.toLowerCase().trim(), name.trim()]
        );
        res.status(201).json({ id: result.insertId, message: 'Город создан' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Город с таким кодом уже существует' });
        }
        console.error('createCity error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const updateCity = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const { code, name, is_active } = req.body;
        if (isNaN(id)) return res.status(400).json({ error: 'Неверный ID' });

        const [result] = await pool.execute(
            'UPDATE cities SET code = ?, name = ?, is_active = ? WHERE id = ?',
            [code.toLowerCase().trim(), name.trim(), is_active ? 1 : 0, id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Город не найден' });
        }
        res.json({ message: 'Город обновлён' });
    } catch (err) {
        console.error('updateCity error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const deleteCity = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'Неверный ID' });

        const [result] = await pool.execute('DELETE FROM cities WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Город не найден' });
        }
        res.json({ message: 'Город удалён' });
    } catch (err) {
        console.error('deleteCity error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { getAllCities, createCity, updateCity, deleteCity };