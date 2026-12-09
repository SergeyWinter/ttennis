import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getToken } from '../services/authService';

function ProtectedRoute() {
    const token = getToken();

    // Если токена нет, перенаправляем на страницу входа
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // Если токен есть, показываем вложенный компонент (страницу админки)
    return <Outlet />;
}

export { ProtectedRoute };