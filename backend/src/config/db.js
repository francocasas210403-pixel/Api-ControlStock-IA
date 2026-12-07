const mongoose = require('mongoose');

async function connectDB(uri) {
  if (!uri) {
    throw new Error('La variable de entorno MONGO_URI es obligatoria');
  }

  await mongoose.connect(uri);
  console.log('Conexión a MongoDB establecida');
}

module.exports = connectDB;
