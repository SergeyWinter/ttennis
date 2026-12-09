const pool = require('../config/database');
const argon2 = require('argon2');
const jwt = require('jsonwebtoken');

const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Введите логин и пароль' });
        }

        // Ищем пользователя
        const [users] = await pool.execute(
            'SELECT u.*, r.name as role_name FROM users u JOIN roles r ON u.role_id = r.id WHERE u.username = ?',
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Неверный логин или пароль' });
        }

        const user = users[0];

        if (!user.is_active) {
            return res.status(403).json({ error: 'Аккаунт заблокирован' });
        }

        // Проверяем пароль через Argon2id
        const isValid = await argon2.verify(user.password_hash, password);
        if (!isValid) {
            return res.status(401).json({ error: 'Неверный логин или пароль' });
        }

        // Создаём JWT-токен (живёт 24 часа)
        const token = jwt.sign(
            { id: user.id, username: user.username, role_id: user.role_id, role_name: user.role_name },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role_name
            }
        });
    } catch (err) {
        console.error('login error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { login };