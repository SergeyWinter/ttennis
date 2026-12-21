require('dotenv').config();
const pool = require('./config/database');
const argon2 = require('argon2');

async function createAdmin() {
    try {
        const username = 'admin';
        const email = 'admin@example.com';
        const password = process.env.ADMIN_PASSWORD; // Берем из .env
        if (!password) {
            console.error('❌ Ошибка: ADMIN_PASSWORD не задан в .env');
            process.exit(1);}
        const roleId = 1; // 1 = admin

        // Хешируем пароль через Argon2id
        const hash = await argon2.hash(password, {
            type: argon2.argon2id,
            memoryCost: 2 ** 16,
            timeCost: 3,
            parallelism: 1,
        });

        const [result] = await pool.execute(
            'INSERT INTO users (username, email, password_hash, role_id) VALUES (?, ?, ?, ?)',
            [username, email, hash, roleId]
        );

        console.log(`✅ Администратор создан! ID: ${result.insertId}`);
        console.log(`Логин: ${username}`);
        console.log(`Пароль: ${password}`);
    } catch (err) {
        console.error('❌ Ошибка:', err);
    } finally {
        process.exit(0);
    }
}

createAdmin();