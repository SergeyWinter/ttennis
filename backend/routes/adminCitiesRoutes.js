// adminCitiesRoutes.js — роуты для управления городами в админке
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const {
    getAllCities,
    createCity,
    updateCity,
    deleteCity
} = require('../controllers/adminCitiesController');

router.use(authMiddleware);

router.get('/', getAllCities);
router.post('/', createCity);
router.put('/:id', updateCity);
router.delete('/:id', deleteCity);

module.exports = router;