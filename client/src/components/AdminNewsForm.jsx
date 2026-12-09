import React, { useState } from 'react';
import { Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { createNews } from '../services/adminService';

function AdminNewsForm({ onSuccess }) {
    const [formData, setFormData] = useState({
        region: 'world',
        category: '',
        date: new Date().toISOString().split('T')[0], // Сегодняшняя дата
        title: '',
        preview: '',
        text: '',
        image: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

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
            await createNews(formData);
            setSuccess(true);
            // Очищаем форму
            setFormData({
                region: 'world',
                category: '',
                date: new Date().toISOString().split('T')[0],
                title: '',
                preview: '',
                text: '',
                image: ''
            });
            if (onSuccess) onSuccess(); // Коллбэк для обновления списка (если нужно)
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Form onSubmit={handleSubmit} className="p-4 border border-info rounded bg-dark text-light">
            <h4 style={{ color: 'rgb(56, 235, 235)' }} className="mb-4">Добавить новость</h4>

            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">Новость успешно добавлена!</Alert>}

            <Row>
                <Col md={6}>
                    <Form.Group className="mb-3">
                        <Form.Label>Регион</Form.Label>
                        <Form.Select name="region" value={formData.region} onChange={handleChange}>
                            <option value="world">🌍 Весь мир</option>
                            <option value="moscow">Москва</option>
                            <option value="spb">Санкт-Петербург</option>
                            <option value="ekb">Екатеринбург</option>
                            {/* Добавь остальные города */}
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

            <Button variant="info" type="submit" disabled={loading}>
                {loading ? 'Создание...' : 'Создать новость'}
            </Button>
        </Form>
    );
}

export { AdminNewsForm };