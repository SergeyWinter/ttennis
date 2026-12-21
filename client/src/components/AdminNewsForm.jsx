// AdminNewsForm.jsx — форма добавления/редактирования новости с динамическим списком городов
import React, { useState, useEffect } from 'react';
import { Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { createNews, updateNews } from '../services/adminService';
import { getAllCitiesAdmin } from '../services/adminCitiesService'; //  Импорт сервиса городов

function AdminNewsForm({ onSuccess, editingNews = null, onCancelEdit }) {
    const [formData, setFormData] = useState({
        region: 'world',
        category: '',
        date: new Date().toISOString().split('T')[0],
        title: '',
        preview: '',
        text: '',
        image: ''
    });
    const [cities, setCities] = useState([]); // 👈 Состояние для городов
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    // Загружаем города при монтировании
    useEffect(() => {
        const loadCities = async () => {
            try {
                const data = await getAllCitiesAdmin();
                setCities(data);
            } catch (err) {
                console.error('Ошибка загрузки городов:', err);
            }
        };
        loadCities();
    }, []);

    // Если передана новость для редактирования — заполняем форму
    useEffect(() => {
        if (editingNews) {
            setFormData({
                region: editingNews.region || 'world',
                category: editingNews.category || '',
                date: editingNews.date ? editingNews.date.split('T')[0] : new Date().toISOString().split('T')[0],
                title: editingNews.title || '',
                preview: editingNews.preview || '',
                text: editingNews.text || '',
                image: editingNews.image || ''
            });
        }
    }, [editingNews]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(false);
        setLoading(true);

        try {
            if (editingNews) {
                await updateNews(editingNews.id, formData);
                setSuccess(true);
                if (onSuccess) onSuccess();
            } else {
                await createNews(formData);
                setSuccess(true);
                setFormData({
                    region: 'world',
                    category: '',
                    date: new Date().toISOString().split('T')[0],
                    title: '',
                    preview: '',
                    text: '',
                    image: ''
                });
                if (onSuccess) onSuccess();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Form onSubmit={handleSubmit} className="p-4 border border-info rounded bg-dark text-light">
            <h4 style={{ color: 'rgb(56, 235, 235)' }} className="mb-4">
                {editingNews ? 'Редактировать новость' : 'Добавить новость'}
            </h4>

            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{editingNews ? 'Новость обновлена!' : 'Новость успешно добавлена!'}</Alert>}

            <Row>
                <Col md={6}>
                    <Form.Group className="mb-3">
                        <Form.Label>Регион</Form.Label>
                        <Form.Select name="region" value={formData.region} onChange={handleChange}>
                            <option value="world">🌍 Весь мир</option>
                            {/* 👇 Динамический список городов */}
                            {cities.filter(c => c.is_active).map(city => (
                                <option key={city.code} value={city.code}>
                                    {city.name}
                                </option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                </Col>
                <Col md={6}>
                    <Form.Group className="mb-3">
                        <Form.Label>Категория</Form.Label>
                        <Form.Control 
                            type="text" 
                            name="category" 
                            value={formData.category} 
                            onChange={handleChange} 
                            placeholder="Например, WTT Grand Smash" 
                        />
                    </Form.Group>
                </Col>
            </Row>

            <Form.Group className="mb-3">
                <Form.Label>Дата</Form.Label>
                <Form.Control type="date" name="date" value={formData.date} onChange={handleChange} required />
            </Form.Group>

            <Form.Group className="mb-3">
                <Form.Label>Заголовок</Form.Label>
                <Form.Control type="text" name="title" value={formData.title} onChange={handleChange} required />
            </Form.Group>

            <Form.Group className="mb-3">
                <Form.Label>Краткое описание (Preview)</Form.Label>
                <Form.Control as="textarea" rows={2} name="preview" value={formData.preview} onChange={handleChange} />
            </Form.Group>

            <Form.Group className="mb-3">
                <Form.Label>Полный текст</Form.Label>
                <Form.Control as="textarea" rows={5} name="text" value={formData.text} onChange={handleChange} />
            </Form.Group>

            <Form.Group className="mb-4">
                <Form.Label>Ссылка на картинку (URL)</Form.Label>
                <Form.Control type="text" name="image" value={formData.image} onChange={handleChange} placeholder="/image/news/photo.jpg" />
            </Form.Group>

            <div className="d-flex gap-2">
                <Button variant="info" type="submit" disabled={loading}>
                    {loading ? 'Сохранение...' : (editingNews ? 'Сохранить изменения' : 'Создать новость')}
                </Button>
                {editingNews && (
                    <Button variant="outline-secondary" type="button" onClick={onCancelEdit}>
                        Отменить
                    </Button>
                )}
            </div>
        </Form>
    );
}

export { AdminNewsForm };