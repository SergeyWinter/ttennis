// middleware/authMiddleware.js
const authMiddleware = (req, res, next) => {
    // Читаем токен из заголовка Authorization
    const authHeader = req.headers['authorization'];
    
    // Пока для теста: ожидаем строку "Bearer my-secret-admin-key"
    const adminKey = 'my-secret-admin-key'; // В будущем вынести в .env!

    if (!authHeader) {
        return res.status(401).json({ error: 'Требуется авторизация' });
    }

    const token = authHeader.split(' ')[1]; // Убираем "Bearer "

    if (token !== adminKey) {
        return res.status(403).json({ error: 'Доступ запрещён. Неверный ключ' });
    }

    // Если всё ок — пропускаем дальше
    next();
};

module.exports = authMiddleware;