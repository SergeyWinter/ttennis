// services/authService.js
import { API_BASE } from '../constants/api';

export async function login(username, password) {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
    });

    const data = await res.json();//token,user{id: 1, username:.... 
    // console.log('login response:', data);
    if (!res.ok) {
        throw new Error(data.error || 'Ошибка входа');
    }

    return data; // { token, user }
}

export function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

export function getToken() {
    return localStorage.getItem('token');
}

export function getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}