const express = require('express');
const router = express.Router();
const {authMiddleware} = require('../middleware/authMiddleware');
const { createNews, updateNews, deleteNews } = require('../controllers/adminNewsController');


// Все роуты ниже защищены authMiddleware
router.use(authMiddleware);

router.post('/', createNews);
router.put('/:id', updateNews);
router.delete('/:id', deleteNews);

module.exports = router;