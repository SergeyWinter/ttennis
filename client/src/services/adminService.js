import { API_BASE } from '../constants/api';
import { getToken, logout } from './authService';

// Вспомогательная функция для запросов с токеном
async function fetchWithAuth(url, options = {}) {
    const token = getToken();
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
        'Authorization': `Bearer ${token}` // Добавляем токен
    };

    const res = await fetch(`${API_BASE}${url}`, { ...options, headers });

    // Если токен протух (401) — разлогиниваем
    if (res.status === 401 || res.status === 403) {
        logout();
        window.location.href = '/login'; // Принудительный переход
        throw new Error('Сессия истекла. Войдите снова.');
    }

    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.error || 'Ошибка запроса');
    }
    return data;
}

export async function createNews(newsData) {
    return fetchWithAuth('/api/admin/news', {
        method: 'POST',
        body: JSON.stringify(newsData)
    });
}

export async function deleteNews(id) {
    return fetchWithAuth(`/api/admin/news/${id}`, {
        method: 'DELETE'
    });
}