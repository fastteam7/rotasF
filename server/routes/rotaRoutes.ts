import { Router } from 'express';
import {
  listarRotas,
  buscarRotaPorId,
  criarRota,
  atualizarRota,
  excluirRota,
  toggleFavorita,
  executarRota,
  duplicarRota,
  obterEstatisticasRotas,
} from '../controllers/rotaController.js';

const router = Router();

/**
 * Rotas da API de Rotas
 */

// Estatísticas (deve vir antes de /:id para não conflitar)
router.get('/stats', obterEstatisticasRotas);

// CRUD
router.get('/', listarRotas);
router.get('/:id', buscarRotaPorId);
router.post('/', criarRota);
router.put('/:id', atualizarRota);
router.delete('/:id', excluirRota);

// Ações especiais
router.patch('/:id/favorita', toggleFavorita);
router.patch('/:id/executar', executarRota);
router.post('/:id/duplicar', duplicarRota);

export default router;
