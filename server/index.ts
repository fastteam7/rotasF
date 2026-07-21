import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/database.js';
import empresaRoutes from './routes/empresaRoutes.js';
import rotaRoutes from './routes/rotaRoutes.js';

const app = express();
const PORT = process.env.PORT || 3002;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Rotas
app.use('/api/empresas', empresaRoutes);
app.use('/api/rotas', rotaRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Rota 404
app.use((_req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' });
});

// Inicia o servidor
async function startServer() {
  await connectDatabase();

  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`API: http://localhost:${PORT}/api`);
  });
}

startServer();
