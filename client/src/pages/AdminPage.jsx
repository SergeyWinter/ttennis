//AdminPage.jsx
import React, { useState } from 'react';
import { Container, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { logout, getUser } from '../services/authService';
import { AdminNewsForm } from '../components/AdminNewsForm';
import { AdminNewsList } from '../components/AdminNewsList';

function AdminPage() {
    const navigate = useNavigate();
    const user = getUser();
    const [editingNews, setEditingNews] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0); // Ключ для принудительного обновления списка

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleEdit = (newsItem) => {
        setEditingNews(newsItem);
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Прокрутка к форме
    };

    const handleCancelEdit = () => {
        setEditingNews(null);
    };

    const handleSuccess = () => {
        setEditingNews(null); // Закрываем режим редактирования
        setRefreshKey(prev => prev + 1); // Обновляем список
    };

    return (
        <Container className="py-5 text-light">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 style={{ color: 'rgb(56, 235, 235)' }}>Панель управления</h1>
                <div>
                    <span className="me-3 text-secondary">
                        Вы вошли как: <strong>{user?.username}</strong>
                    </span>
                    <Button variant="outline-danger" onClick={handleLogout}>
                        Выйти
                    </Button>
                </div>
            </div>

            {/* Форма (создание или редактирование) */}
            <AdminNewsForm 
                onSuccess={handleSuccess} 
                editingNews={editingNews}
                onCancelEdit={handleCancelEdit}
            />
            
            <hr className="border-info my-5" />
            
            {/* Список новостей */}
            <AdminNewsList 
                key={refreshKey} // При изменении ключа компонент перемонтируется и перезапросит данные
                onEdit={handleEdit} 
            />
        </Container>
    );
}

export { AdminPage };