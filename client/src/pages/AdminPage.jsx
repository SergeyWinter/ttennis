// AdminPage.jsx — панель управления с вкладками (новости и города)
import React, { useState } from 'react';
import { Container, Button, Nav, Tab } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { logout, getUser } from '../services/authService';
import { AdminNewsForm } from '../components/AdminNewsForm';
import { AdminNewsList } from '../components/AdminNewsList';
import { AdminCitiesList } from '../components/AdminCitiesList'; // 👈 Импорт

function AdminPage() {
    const navigate = useNavigate();
    const user = getUser();
    const [editingNews, setEditingNews] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleEdit = (newsItem) => {
        setEditingNews(newsItem);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingNews(null);
    };

    const handleSuccess = () => {
        setEditingNews(null);
        setRefreshKey(prev => prev + 1);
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

            <Tab.Container defaultActiveKey="news">
                <Nav variant="pills" className="mb-4">
                    <Nav.Item className="me-2">
                        <Nav.Link eventKey="news" className="text-info border border-info">📰 Новости</Nav.Link>
                    </Nav.Item>
                    <Nav.Item>
                        <Nav.Link eventKey="cities" className="text-info border border-info">🏙 Города</Nav.Link>
                    </Nav.Item>
                </Nav>

                <Tab.Content>
                    <Tab.Pane eventKey="news">
                        <AdminNewsForm 
                            onSuccess={handleSuccess} 
                            editingNews={editingNews}
                            onCancelEdit={handleCancelEdit}
                        />
                        <hr className="border-info my-5" />
                        <AdminNewsList key={refreshKey} onEdit={handleEdit} />
                    </Tab.Pane>

                    <Tab.Pane eventKey="cities">
                        <AdminCitiesList />
                    </Tab.Pane>
                </Tab.Content>
            </Tab.Container>
        </Container>
    );
}

export { AdminPage };