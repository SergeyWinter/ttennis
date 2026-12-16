import React, { useEffect, useState } from 'react';
import { Table, Button, Spinner, Alert, Form } from 'react-bootstrap';
import { getAllNewsAdmin, deleteNews } from '../services/adminService';

function AdminNewsList({ onEdit }) {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    const loadNews = async () => {
        try {
            setLoading(true);
            setError('');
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

    // 👇 Фильтрация на фронтенде (без учета регистра)
    const filteredNews = news.filter(item =>
        item.title.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="mt-5">
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h4 style={{ color: 'rgb(56, 235, 235)' }} className="mb-0">
                    Список новостей
                </h4>
                <Form.Control
                    type="text"
                    placeholder="Поиск по заголовку..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        maxWidth: '300px',
                        backgroundColor: 'transparent',
                        color: 'white',
                        borderColor: 'rgb(56, 235, 235)'
                    }}
                />
            </div>

            {loading && (
                <div className="text-center p-3">
                    <Spinner animation="border" variant="info" />
                </div>
            )}

            {error && <Alert variant="danger">{error}</Alert>}

            {!loading && !error && filteredNews.length === 0 && (
                <Alert variant="secondary">Новостей не найдено.</Alert>
            )}

            {!loading && !error && filteredNews.length > 0 && (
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
                        {filteredNews.map(item => (
                            <tr key={item.id}>
                                <td>{item.id}</td>
                                <td>{item.region}</td>
                                <td>{item.title}</td>
                                <td>{item.date}</td>
                                <td>
                                    <Button
                                        variant="outline-info"
                                        size="sm"
                                        className="me-2"
                                        onClick={() => onEdit(item)}
                                    >
                                        Ред.
                                    </Button>
                                    <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={() => handleDelete(item.id)}
                                    >
                                        Удалить
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </div>
    );
}

export { AdminNewsList };