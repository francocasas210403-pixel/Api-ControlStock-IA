require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

const port = process.env.PORT || 3000;

async function startServer() {
  await connectDB(process.env.MONGO_URI);
  app.listen(port, () => {
    console.log(`Servidor escuchando en el puerto ${port}`);
  });
}

startServer().catch((error) => {
  console.error('No se pudo iniciar el servidor:', error);
  process.exitCode = 1;
});
