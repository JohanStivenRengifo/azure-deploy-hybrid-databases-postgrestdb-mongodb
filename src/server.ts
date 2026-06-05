import { createApp } from './app';
import { env } from './config/env';
import { connectPostgres, closePostgres } from './config/postgres';
import { connectMongo, closeMongo } from './config/mongo';

async function bootstrap(): Promise<void> {
  const app = createApp();

  const server = app.listen(Number(env.PORT), () => {
    console.log(`API escuchando en puerto ${env.PORT}`);
  });

  const [pgResult, mongoResult] = await Promise.allSettled([
    connectPostgres(),
    connectMongo(),
  ]);
  if (pgResult.status === 'fulfilled' && mongoResult.status === 'fulfilled') {
    console.log('Bases de datos conectadas');
  } else {
    if (pgResult.status === 'rejected') {
      console.error('PostgreSQL:', pgResult.reason);
    }
    if (mongoResult.status === 'rejected') {
      console.error('MongoDB:', mongoResult.reason);
    }
  }

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`\nRecibido ${signal}. Cerrando servidor...`);
    server.close(async () => {
      await closePostgres();
      await closeMongo();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((error) => {
  console.error('Error al iniciar la aplicación:', error);
  process.exit(1);
});
