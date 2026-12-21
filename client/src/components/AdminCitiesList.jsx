// AdminCitiesList.jsx — таблица городов с управлением для админки
import React, { useEffect, useState } from 'react';
import { Table, Button, Spinner, Alert, Form } from 'react-bootstrap';
import { getAllCitiesAdmin, createCity, updateCity, deleteCity } from '../services/adminCitiesService';

function AdminCitiesList() {
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [newCode, setNewCode] = useState('');
    const [newName, setNewName] = useState('');

    const loadCities = async () => {
        try {
            setLoading(true);
            const data = await getAllCitiesAdmin();
            setCities(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCities();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newCode || !newName) return;
        try {
            await createCity({ code: newCode, name: newName });
            setNewCode('');
            setNewName('');
            loadCities();
        } catch (err) {
            alert('Ошибка создания: ' + err.message);
        }
    };

    const handleToggleActive = async (city) => {
        try {
            await updateCity(city.id, {
                code: city.code,
                name: city.name,
                is_active: !city.is_active
            });
            loadCities();
        } catch (err) {
            alert('Ошибка обновления: ' + err.message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Удалить город?')) return;
        try {
            await deleteCity(id);
            loadCities();
        } catch (err) {
            alert('Ошибка удаления: ' + err.message);
        }
    };

    if (loading) return <div className="text-center p-3"><Spinner animation="border" variant="info" /></div>;
    if (error) return <Alert variant="danger">{error}</Alert>;

    return (
        <div className="mt-5">
            <h4 style={{ color: 'rgb(56, 235, 235)' }} className="mb-3">Города</h4>

            {/* Форма добавления */}
            <Form onSubmit={handleCreate} className="d-flex gap-2 mb-4 flex-wrap">
                <Form.Control
                    placeholder="Код (moscow)"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    style={{ maxWidth: '180px', backgroundColor: 'transparent', color: 'white', borderColor: 'rgb(56, 235, 235)' }}
                />
                <Form.Control
                    placeholder="Название (Москва)"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    style={{ maxWidth: '250px', backgroundColor: 'transparent', color: 'white', borderColor: 'rgb(56, 235, 235)' }}
                />
                <Button variant="info" type="submit">Добавить</Button>
            </Form>

            <Table striped bordered hover variant="dark" responsive>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Код</th>
                        <th>Название</th>
                        <th>Активен</th>
                        <th>Действия</th>
                    </tr>
                </thead>
                <tbody>
                    {cities.map(city => (
                        <tr key={city.id}>
                            <td>{city.id}</td>
                            <td>{city.code}</td>
                            <td>{city.name}</td>
                            <td>
                                <Form.Check
                                    type="switch"
                                    checked={city.is_active === 1 || city.is_active === true}
                                    onChange={() => handleToggleActive(city)}
                                />
                            </td>
                            <td>
                                <Button
                                    variant="outline-danger"
                                    size="sm"
                                    onClick={() => handleDelete(city.id)}
                                >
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

export { AdminCitiesList };