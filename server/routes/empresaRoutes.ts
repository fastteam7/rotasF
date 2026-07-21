import { Router } from 'express';
import {
  listarEmpresas,
  buscarEmpresaPorId,
  criarEmpresa,
  atualizarEmpresa,
  excluirEmpresa,
  obterEstatisticas,
  marcarVisita,
} from '../controllers/empresaController.js';

const router = Router();

/**
 * Rotas da API de Empresas
 */

// Estatísticas do dashboard (deve vir antes de /:id para não conflitar)
router.get('/stats', obterEstatisticas);

// CRUD
router.get('/', listarEmpresas);
router.get('/:id', buscarEmpresaPorId);
router.post('/', criarEmpresa);
router.put('/:id', atualizarEmpresa);
router.delete('/:id', excluirEmpresa);

// Ações especiais
router.patch('/:id/visita', marcarVisita);

export default router;
