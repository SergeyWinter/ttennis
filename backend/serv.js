const express = require('express');
const cors = require('cors');
require('dotenv').config();
const path = require('path');
const testRoutes=require('./routes/testRoutes');
const homepageRoutes = require('./routes/homepageRoutes');
const videosRoutes = require('./routes/videosRoutes');
const citiesRoutes = require('./routes/citiesRoutes');
const newsRoutes = require('./routes/newsRoutes');
const eventsRoutes = require('./routes/eventsRoutes');
const fntrRoutes = require('./routes/fntrRoutes');
const adminNewsRoutes = require('./routes/adminNewsRoutes');
const authRoutes = require('./routes/authRoutes');
const adminCitiesRoutes = require('./routes/adminCitiesRoutes');
const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({ origin: "*" }));
app.use(express.json());

// тест API   //http://localhost:5001/api/test
// app.get('/api/test', (req, res) => { 
//   res.json({ message: 'API работает' });
// });
app.use('/api',testRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/homepage', homepageRoutes);// API временный для client   //http://localhost:5001/api/homepage
app.use('/api/videos', videosRoutes);
app.use('/api/cities', citiesRoutes);
app.use('/api/admin/cities', adminCitiesRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/fntr', fntrRoutes);
app.use('/api/admin/news', adminNewsRoutes);// Админские роуты (защищённые)
app.use('/image', express.static('media/image'));
app.use('/videos', express.static('media/videos'));
// подключение build
app.use(express.static(path.join(__dirname, '../client/build')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

app.listen(PORT, () => {
  console.log('serv works on ' + PORT);
});
