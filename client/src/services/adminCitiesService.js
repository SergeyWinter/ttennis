// adminCitiesService.js — сервис для управления городами в админке
import { API_BASE } from '../constants/api';
import { getToken, logout } from './authService';

async function fetchWithAuth(url, options = {}) {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
        'Authorization': `Bearer ${token}`
    };

    const res = await fetch(`${API_BASE}${url}`, { ...options, headers });

    if (res.status === 401 || res.status === 403) {
        logout();
        window.location.href = '/login';
        throw new Error('Сессия истекла');
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка запроса');
    return data;
}

export async function getAllCitiesAdmin() {
    return fetchWithAuth('/api/admin/cities');
}

export async function createCity(cityData) {
    return fetchWithAuth('/api/admin/cities', {
        method: 'POST',
        body: JSON.stringify(cityData)
    });
}

export async function updateCity(id, cityData) {
    return fetchWithAuth(`/api/admin/cities/${id}`, {
        method: 'PUT',
        body: JSON.stringify(cityData)
    });
}

export async function deleteCity(id) {
    return fetchWithAuth(`/api/admin/cities/${id}`, {
        method: 'DELETE'
    });
}