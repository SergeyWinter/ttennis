const db = require('./config/database');

async function testConnection() {
    try {
        const [rows] = await db.query('SELECT 1 + 1 AS result');
        console.log('✅ Подключение к MySQL успешно!');
        console.log('Результат тестового запроса:', rows[0].result);
    } catch (err) {
        console.error('❌ Ошибка подключения:', err.message);
    } finally {
        process.exit(0);
    }
}

testConnection();