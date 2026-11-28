const pool = require('../config/database');
const videos = require('../data/json/videos.json'); // Видео пока оставим в JSON

// Вспомогательная функция для форматирования игрока
const formatPlayer = (p) => {
    return {
        id: p.id,
        name: p.name,
        country: p.country,
        gender: p.gender,
        points: p.points,
        ranking: p.ranking,
        image: p.image,
        preview: p.preview,
        equipment: {
            blade: { name: p.blade_name, image: p.blade_image },
            forehand: { 
                name: p.fh_name, 
                image: p.fh_image,
                type: p.fh_type,
                hardness: p.fh_hardness,
                thickness: p.fh_thickness,
                color: p.fh_color
            },
            backhand: { 
                name: p.bh_name, 
                image: p.bh_image,
                type: p.bh_type,
                hardness: p.bh_hardness,
                thickness: p.bh_thickness,
                color: p.bh_color
            }
        }
    };
};

const getHomepagePlayers = async (req, res) => {
    try {
        // Получаем всех игроков с их инвентарём одним запросом
        const [players] = await pool.execute(`
            SELECT 
                p.*,
                b.name as blade_name, b.image as blade_image,
                rf.name as fh_name, rf.image as fh_image, rf.type as fh_type, rf.hardness as fh_hardness, rf.thickness as fh_thickness, rf.color as fh_color,
                rb.name as bh_name, rb.image as bh_image, rb.type as bh_type, rb.hardness as bh_hardness, rb.thickness as bh_thickness, rb.color as bh_color
            FROM players p
            LEFT JOIN player_equipment pe ON p.id = pe.player_id
            LEFT JOIN blades b ON pe.blade_id = b.id
            LEFT JOIN rubbers rf ON pe.forehand_id = rf.id
            LEFT JOIN rubbers rb ON pe.backhand_id = rb.id
        `);

        // Форматируем и разделяем
        const worldPlayers = players
            .filter(p => p.region === 'world')
            .map(formatPlayer)
            .sort((a, b) => b.points - a.points);

        const russiaPlayers = players
            .filter(p => p.region === 'russia')
            .map(formatPlayer)
            .sort((a, b) => b.points - a.points);

        res.json({
            worldPlayers,
            russiaPlayers,
            videos: videos?.videos ?? []
        });
    } catch (err) {
        console.error('getHomepagePlayers error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getPlayerById = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        
        const [players] = await pool.execute(`
            SELECT 
                p.*,
                b.name as blade_name, b.image as blade_image,
                rf.name as fh_name, rf.image as fh_image, rf.type as fh_type, rf.hardness as fh_hardness, rf.thickness as fh_thickness, rf.color as fh_color,
                rb.name as bh_name, rb.image as bh_image, rb.type as bh_type, rb.hardness as bh_hardness, rb.thickness as bh_thickness, rb.color as bh_color
            FROM players p
            LEFT JOIN player_equipment pe ON p.id = pe.player_id
            LEFT JOIN blades b ON pe.blade_id = b.id
            LEFT JOIN rubbers rf ON pe.forehand_id = rf.id
            LEFT JOIN rubbers rb ON pe.backhand_id = rb.id
            WHERE p.id = ?
        `, [id]);

        if (players.length === 0) {
            return res.status(404).json({ error: 'Игрок не найден' });
        }

        res.json(formatPlayer(players[0]));
    } catch (err) {
        console.error('getPlayerById error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getPlayerNews = (req, res) => {
    try {
        // Пока оставляем в JSON, так как новости игроков мы еще не мигрировали
        const playerNews = require('../data/json/playerNews.json');
        const playerId = parseInt(req.params.id);
        const allNews = playerNews?.news ?? [];
        const filteredNews = allNews.filter(n => n.playerId === playerId);
        res.json(filteredNews);
    } catch (err) {
        console.error('getPlayerNews error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    getHomepagePlayers,
    getPlayerById,
    getPlayerNews
};