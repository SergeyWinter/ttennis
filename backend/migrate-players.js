const fs = require('fs');
const path = require('path');
const pool = require('./config/database');

const jsonFiles = [
    { path: 'data/json/players_men_top30_2026.json', region: 'world', gender: 'men' },
    { path: 'data/json/players_women_top30_2026.json', region: 'world', gender: 'women' },
    { path: 'data/json/players_russia_men.json', region: 'russia', gender: 'men' },
    { path: 'data/json/players_russia_women.json', region: 'russia', gender: 'women' }
];

async function migrate() {
    try {
        // Очищаем таблицы перед миграцией (в правильном порядке из-за связей)
        // Отключаем проверку внешних ключей на время очистки
        await pool.execute('SET FOREIGN_KEY_CHECKS = 0');
        await pool.execute('DELETE FROM player_equipment');
        await pool.execute('DELETE FROM players');
        await pool.execute('DELETE FROM blades');
        await pool.execute('DELETE FROM rubbers');
        await pool.execute('SET FOREIGN_KEY_CHECKS = 1');
        
        // Сбрасываем AUTO_INCREMENT
        await pool.execute('ALTER TABLE players AUTO_INCREMENT = 1');
        await pool.execute('ALTER TABLE blades AUTO_INCREMENT = 1');
        await pool.execute('ALTER TABLE rubbers AUTO_INCREMENT = 1');
        await pool.execute('ALTER TABLE player_equipment AUTO_INCREMENT = 1');

        console.log('Таблицы очищены. Начинаем миграцию...');

        for (const file of jsonFiles) {
            const filePath = path.join(__dirname, file.path);
            const rawData = fs.readFileSync(filePath, 'utf8');
            const data = JSON.parse(rawData);
            const players = data.players || [];

            console.log(`Файл: ${file.path} (${players.length} игроков)`);

            for (const p of players) {
                // 1. Вставляем игрока
                const playerSql = `
                    INSERT INTO players 
                    (name, country, gender, region, points, ranking, image, preview)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `;
                const [playerResult] = await pool.execute(playerSql, [
                    p.name, p.country, file.gender, file.region,
                    p.points || 0, p.ranking || null,
                    p.image, p.preview || ''
                ]);
                
                const playerId = playerResult.insertId;

                // 2. Обрабатываем инвентарь
                if (p.equipment) {
                    let bladeId = null;
                    let forehandId = null;
                    let backhandId = null;

                    // --- Основание (blade) ---
                    if (p.equipment.blade && p.equipment.blade.name) {
                        const eq = p.equipment.blade;
                        const [bladeResult] = await pool.execute(
                            `INSERT INTO blades (name, image, price, stock) 
                             VALUES (?, ?, ?, ?) 
                             ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
                            [eq.name, eq.image || null, 10000.00, 5]
                        );
                        bladeId = bladeResult.insertId;
                    }

                    // --- Накладка FH ---
                    if (p.equipment.forehand && p.equipment.forehand.name) {
                        const eq = p.equipment.forehand;
                        const rubberType = eq.type || 'гладкая';
                        const rubberHardness = eq.hardness || 'hard';
                        const rubberThickness = eq.thickness || 'max';
                        const rubberColor = eq.color || 'black';

                        const [rubberResult] = await pool.execute(
                            `INSERT INTO rubbers (name, image, type, hardness, thickness, color, price, stock) 
                             VALUES (?, ?, ?, ?, ?, ?, ?, ?) 
                             ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
                            [eq.name, eq.image || null, rubberType, rubberHardness, rubberThickness, rubberColor, 5000.00, 10]
                        );
                        forehandId = rubberResult.insertId;
                    }

                    // --- Накладка BH ---
                    if (p.equipment.backhand && p.equipment.backhand.name) {
                        const eq = p.equipment.backhand;
                        const rubberType = eq.type || 'гладкая';
                        const rubberHardness = eq.hardness || 'hard';
                        const rubberThickness = eq.thickness || 'max';
                        const rubberColor = eq.color || 'red';

                        const [rubberResult] = await pool.execute(
                            `INSERT INTO rubbers (name, image, type, hardness, thickness, color, price, stock) 
                             VALUES (?, ?, ?, ?, ?, ?, ?, ?) 
                             ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
                            [eq.name, eq.image || null, rubberType, rubberHardness, rubberThickness, rubberColor, 5000.00, 10]
                        );
                        backhandId = rubberResult.insertId;
                    }

                    // --- Вставляем связь в player_equipment ---
                    await pool.execute(
                        'INSERT INTO player_equipment (player_id, blade_id, forehand_id, backhand_id) VALUES (?, ?, ?, ?)',
                        [playerId, bladeId, forehandId, backhandId]
                    );
                }
            }
        }
        console.log('✅ Миграция завершена успешно!');
    } catch (err) {
        console.error('❌ Ошибка миграции:', err);
    } finally {
        process.exit(0);
    }
}

migrate();