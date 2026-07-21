import type { Request, Response } from 'express';
import { Rota } from '../models/Rota.js';

/**
 * Lista todas as rotas
 * GET /api/rotas
 */
export async function listarRotas(req: Request, res: Response): Promise<void> {
  try {
    const { favoritas } = req.query;

    const filtro: Record<string, unknown> = {};

    if (favoritas === 'true') {
      filtro.favorita = true;
    }

    const rotas = await Rota.find(filtro).sort({ dataCriacao: -1 });

    res.json({
      success: true,
      data: rotas,
      total: rotas.length,
    });
  } catch (error) {
    console.error('Erro ao listar rotas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao listar rotas',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Busca uma rota por ID
 * GET /api/rotas/:id
 */
export async function buscarRotaPorId(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const rota = await Rota.findById(id);

    if (!rota) {
      res.status(404).json({
        success: false,
        message: 'Rota não encontrada',
      });
      return;
    }

    res.json({
      success: true,
      data: rota,
    });
  } catch (error) {
    console.error('Erro ao buscar rota:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar rota',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Cria uma nova rota
 * POST /api/rotas
 */
export async function criarRota(req: Request, res: Response): Promise<void> {
  try {
    const novaRota = new Rota({
      ...req.body,
      dataCriacao: new Date(),
    });
    await novaRota.save();

    res.status(201).json({
      success: true,
      data: novaRota,
      message: 'Rota criada com sucesso',
    });
  } catch (error) {
    console.error('Erro ao criar rota:', error);
    res.status(400).json({
      success: false,
      message: 'Erro ao criar rota',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Atualiza uma rota
 * PUT /api/rotas/:id
 */
export async function atualizarRota(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const rotaAtualizada = await Rota.findByIdAndUpdate(
      id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!rotaAtualizada) {
      res.status(404).json({
        success: false,
        message: 'Rota não encontrada',
      });
      return;
    }

    res.json({
      success: true,
      data: rotaAtualizada,
      message: 'Rota atualizada com sucesso',
    });
  } catch (error) {
    console.error('Erro ao atualizar rota:', error);
    res.status(400).json({
      success: false,
      message: 'Erro ao atualizar rota',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Exclui uma rota
 * DELETE /api/rotas/:id
 */
export async function excluirRota(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const rotaExcluida = await Rota.findByIdAndDelete(id);

    if (!rotaExcluida) {
      res.status(404).json({
        success: false,
        message: 'Rota não encontrada',
      });
      return;
    }

    res.json({
      success: true,
      data: rotaExcluida,
      message: 'Rota excluída com sucesso',
    });
  } catch (error) {
    console.error('Erro ao excluir rota:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao excluir rota',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Marca/desmarca rota como favorita
 * PATCH /api/rotas/:id/favorita
 */
export async function toggleFavorita(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const rota = await Rota.findById(id);

    if (!rota) {
      res.status(404).json({
        success: false,
        message: 'Rota não encontrada',
      });
      return;
    }

    rota.favorita = !rota.favorita;
    await rota.save();

    res.json({
      success: true,
      data: rota,
      message: rota.favorita ? 'Rota favoritada' : 'Rota removida dos favoritos',
    });
  } catch (error) {
    console.error('Erro ao favoritar rota:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao favoritar rota',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Registra execução de rota
 * PATCH /api/rotas/:id/executar
 */
export async function executarRota(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const rota = await Rota.findByIdAndUpdate(
      id,
      { ultimaExecucao: new Date() },
      { new: true }
    );

    if (!rota) {
      res.status(404).json({
        success: false,
        message: 'Rota não encontrada',
      });
      return;
    }

    res.json({
      success: true,
      data: rota,
      message: 'Execução registrada',
    });
  } catch (error) {
    console.error('Erro ao executar rota:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao executar rota',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Duplica uma rota
 * POST /api/rotas/:id/duplicar
 */
export async function duplicarRota(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const rotaOriginal = await Rota.findById(id);

    if (!rotaOriginal) {
      res.status(404).json({
        success: false,
        message: 'Rota não encontrada',
      });
      return;
    }

    const novaRota = new Rota({
      ...rotaOriginal.toObject(),
      _id: undefined,
      nome: `${rotaOriginal.nome} (cópia)`,
      dataCriacao: new Date(),
      ultimaExecucao: undefined,
      favorita: false,
    });

    await novaRota.save();

    res.status(201).json({
      success: true,
      data: novaRota,
      message: 'Rota duplicada com sucesso',
    });
  } catch (error) {
    console.error('Erro ao duplicar rota:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao duplicar rota',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Estatísticas de rotas
 * GET /api/rotas/stats
 */
export async function obterEstatisticasRotas(_req: Request, res: Response): Promise<void> {
  try {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const [
      totalRotas,
      rotasFavoritas,
      rotasHoje,
      ultimaRota,
    ] = await Promise.all([
      Rota.countDocuments(),
      Rota.countDocuments({ favorita: true }),
      Rota.countDocuments({ dataCriacao: { $gte: hoje } }),
      Rota.findOne().sort({ dataCriacao: -1 }).select('nome dataCriacao quantidadeClientes'),
    ]);

    res.json({
      success: true,
      data: {
        totalRotas,
        rotasFavoritas,
        rotasHoje,
        ultimaRota,
      },
    });
  } catch (error) {
    console.error('Erro ao obter estatísticas de rotas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao obter estatísticas',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}
