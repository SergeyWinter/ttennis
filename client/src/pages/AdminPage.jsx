import React from 'react';
import { Container, Button, Card, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { logout, getUser } from '../services/authService';

function AdminPage() {
    const navigate = useNavigate();
    const user = getUser();

    const handleLogout = () => {
        logout(); // Очищаем localStorage
        navigate('/login'); // Кидаем на страницу входа
    };

    return (
        <Container className="py-5 text-light">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 style={{ color: 'rgb(56, 235, 235)' }}>Панель управления</h1>
                <div>
                    <span className="me-3 text-secondary">
                        Вы вошли как: <strong>{user?.username}</strong> ({user?.role})
                    </span>
                    <Button variant="outline-danger" onClick={handleLogout}>
                        Выйти
                    </Button>
                </div>
            </div>

            <Alert variant="info">
                Здесь будет форма добавления новостей и управление контентом.
            </Alert>
        </Container>
    );
}

export { AdminPage };