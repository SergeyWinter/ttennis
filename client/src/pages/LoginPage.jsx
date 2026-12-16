//LoginPage.jsx
import React, { useState } from 'react';
import { Container, Form, Button, Alert, Card, InputGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/authService';

function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false); // 👈 Состояние для видимости
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await login(username, password);
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            navigate('/admin');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <Card bg="dark" text="light" className="border-info shadow" style={{ width: '400px' }}>
                <Card.Body className="p-4">
                    <h2 className="text-center mb-4" style={{ color: 'rgb(56, 235, 235)' }}>
                        Вход в админку
                    </h2>
                    
                    {error && <Alert variant="danger">{error}</Alert>}

                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Логин</Form.Label>
                            <Form.Control
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                placeholder="admin"
                            />
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label>Пароль</Form.Label>
                            <InputGroup>
                                <Form.Control
                                    type={showPassword ? "text" : "password"} // 👈 Переключаем тип
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    placeholder="Введите пароль"
                                />
                                <Button 
                                    variant="outline-secondary" 
                                    onClick={() => setShowPassword(!showPassword)}
                                    // type="button" — важно, чтобы кнопка не отправляла форму!
                                    type="button"
                                    style={{ borderColor: 'rgb(56, 235, 235)', color: 'rgb(56, 235, 235)' }}
                                >
                                    {showPassword ? '🙈' : '👁️'}
                                </Button>
                            </InputGroup>
                        </Form.Group>

                        <Button variant="info" type="submit" className="w-100" disabled={loading}>
                            {loading ? 'Вход...' : 'Войти'}
                        </Button>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
}

export { LoginPage };