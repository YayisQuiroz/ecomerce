require('dotenv').config();
const app = require('./app');
const { getPool, closePool } = require('./shared/infrastructure/database');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await getPool(); // valida la conexión al iniciar
    const server = app.listen(PORT, () => {
      console.log(`🚀  API corriendo en http://localhost:${PORT}`);
      console.log(`📚  Swagger UI en  http://localhost:${PORT}/api-docs`);
    });

    // Apagado ordenado
    const shutdown = async (signal) => {
      console.log(`\n⚠️  Señal ${signal} recibida. Cerrando servidor…`);
      server.close(async () => {
        await closePool();
        console.log('✅  Servidor cerrado limpiamente.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT',  () => shutdown('SIGINT'));
  } catch (err) {
    console.error('❌  Error al iniciar la aplicación:', err.message);
    process.exit(1);
  }
}

start();
