const express = require('express');
const cors = require('cors');
const productoRoutes = require('./routes/productoRoutes');
const AppError = require('./utils/AppError');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const frontendOrigin =
  process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, origin === frontendOrigin);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    optionsSuccessStatus: 204
  })
);
app.use(express.json());
app.use('/api/productos', productoRoutes);
app.use((req, res, next) => {
  next(new AppError(404, 'Ruta no encontrada'));
});
app.use(errorHandler);

module.exports = app;
