const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    // Читаем токен из заголовка Authorization
    const authHeader = req.headers['authorization'];
    
    if (!authHeader) {
        return res.status(401).json({ error: 'Требуется авторизация' });
    }

    // Извлекаем токен (убираем "Bearer ")
    const token = authHeader.split(' ')[1]; 
    
    if (!token) {
        return res.status(401).json({ error: 'Неверный формат токена' });
    }

    try {
        // Проверяем токен с помощью секретного ключа из .env
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Сохраняем данные пользователя в запрос (чтобы использовать в контроллере)
        req.user = decoded; 
        
        // Пропускаем дальше
        next();
    } catch (err) {
        return res.status(403).json({ error: 'Недействительный или истёкший токен' });
    }
};

// Экспортируем как объект (чтобы в роутах работало const { authMiddleware } = ...)
module.exports = { authMiddleware };