import React, { useEffect, useState } from 'react';
import { Table, Button, Spinner, Alert } from 'react-bootstrap';
import { getAllNewsAdmin, deleteNews } from '../services/adminService';

function AdminNewsList({ onEdit }) {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadNews = async () => {
        try {
            setLoading(true);
            const data = await getAllNewsAdmin();
            setNews(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNews();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Точно удалить эту новость?')) return;
        try {
            await deleteNews(id);
            setNews(prev => prev.filter(n => n.id !== id));
        } catch (err) {
            alert('Ошибка удаления: ' + err.message);
        }
    };

    if (loading) return <div className="text-center p-3"><Spinner animation="border" variant="info" /></div>;
    if (error) return <Alert variant="danger">{error}</Alert>;

    return (
        <div className="mt-5">
            <h4 style={{ color: 'rgb(56, 235, 235)' }} className="mb-3">Список новостей</h4>
            <Table striped bordered hover variant="dark" responsive>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Регион</th>
                        <th>Заголовок</th>
                        <th>Дата</th>
                        <th>Действия</th>
                    </tr>
                </thead>
                <tbody>
                    {news.map(item => (
                        <tr key={item.id}>
                            <td>{item.id}</td>
                            <td>{item.region}</td>
                            <td>{item.title}</td>
                            <td>{item.date}</td>
                            <td>
                                <Button variant="outline-info" size="sm" className="me-2" onClick={() => onEdit(item)}>
                                    Ред.
                                </Button>
                                <Button variant="outline-danger" size="sm" onClick={() => handleDelete(item.id)}>
                                    Удалить
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    );
}

export { AdminNewsList };