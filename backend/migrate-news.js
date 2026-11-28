const fs = require('fs');
const path = require('path');
const pool = require('./config/database');

async function migrateNews() {
    try {
        // Очищаем таблицы перед миграцией
        await pool.execute('DELETE FROM homepage_news');
        await pool.execute('DELETE FROM player_news');
        await pool.execute('ALTER TABLE homepage_news AUTO_INCREMENT = 1');
        await pool.execute('ALTER TABLE player_news AUTO_INCREMENT = 1');

        console.log('Таблицы новостей очищены. Начинаем миграцию...');

        // --- 1. Миграция главных новостей ---
        const homepagePath = path.join(__dirname, 'data/json/homepageNews.json');
        const homepageRaw = fs.readFileSync(homepagePath, 'utf8');
        const homepageData = JSON.parse(homepageRaw);
        const homepageNews = homepageData.news || [];

        console.log(`Главные новости: ${homepageNews.length} шт.`);

        for (const item of homepageNews) {
            await pool.execute(
                `INSERT INTO homepage_news 
                (region, category, date, title, preview, text, image) 
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    item.region || 'world',
                    item.category || '',
                    item.date || null,
                    item.title,
                    item.preview || '',
                    item.text || '',
                    item.image || null
                ]
            );
        }

        // --- 2. Миграция новостей игроков ---
        const playerNewsPath = path.join(__dirname, 'data/json/playerNews.json');
        const playerNewsRaw = fs.readFileSync(playerNewsPath, 'utf8');
        const playerNewsData = JSON.parse(playerNewsRaw);
        const playerNews = playerNewsData.news || [];

        console.log(`Новости игроков: ${playerNews.length} шт.`);

        for (const item of playerNews) {
            // Проверяем, существует ли игрок с таким ID
            const [playerCheck] = await pool.execute(
                'SELECT id FROM players WHERE id = ?', 
                [item.playerId]
            );

            if (playerCheck.length === 0) {
                console.warn(`⚠️ Игрок с ID ${item.playerId} не найден. Новость "${item.title}" пропущена.`);
                continue;
            }

            await pool.execute(
                `INSERT INTO player_news (player_id, date, title, text) 
                VALUES (?, ?, ?, ?)`,
                [
                    item.playerId,
                    item.date || null,
                    item.title,
                    item.text || ''
                ]
            );
        }

        console.log('✅ Миграция новостей завершена успешно!');
    } catch (err) {
        console.error('❌ Ошибка миграции новостей:', err);
    } finally {
        process.exit(0);
    }
}

migrateNews();