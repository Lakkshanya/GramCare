const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const sequelize = require('./config/database');
const redisClient = require('./config/redis');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database Sync
const models = require('./models'); // Import all models with associations

sequelize.authenticate()
  .then(() => {
    console.log('PostgreSQL connected.');
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log('Database synced.');
  })
  .catch(err => {
    console.error('Database connection error:', err);
  });

// Redis Connect
redisClient.connect()
  .then(() => console.log('Redis connected.'))
  .catch(err => console.error('Redis connection error:', err));

// Routes
const authRoutes = require('./routes/authRoutes');
const patientRoutes = require('./routes/patientRoutes');
const visitRoutes = require('./routes/visitRoutes');
const adminRoutes = require('./routes/adminRoutes'); // Includes emergency logs

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/visits', visitRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.send('MediCare Link API is running.');
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
