import type { Request, Response } from 'express';
import { Empresa } from '../models/Empresa.js';

/**
 * Lista todas as empresas com suporte a filtros
 * GET /api/empresas
 * Query params: categoria, bairro, cidade, texto
 */
export async function listarEmpresas(req: Request, res: Response): Promise<void> {
  try {
    const { categoria, bairro, cidade, texto } = req.query;

    // Constrói o filtro dinamicamente
    const filtro: Record<string, unknown> = {};

    if (categoria) {
      filtro.categoria = { $regex: categoria, $options: 'i' };
    }

    if (bairro) {
      filtro.bairro = { $regex: bairro, $options: 'i' };
    }

    if (cidade) {
      filtro.cidade = { $regex: cidade, $options: 'i' };
    }

    if (texto) {
      // Busca em múltiplos campos
      filtro.$or = [
        { empresa: { $regex: texto, $options: 'i' } },
        { categoria: { $regex: texto, $options: 'i' } },
        { bairro: { $regex: texto, $options: 'i' } },
        { cidade: { $regex: texto, $options: 'i' } },
        { endereco: { $regex: texto, $options: 'i' } },
      ];
    }

    const empresas = await Empresa.find(filtro).sort({ empresa: 1 });

    res.json({
      success: true,
      data: empresas,
      total: empresas.length,
    });
  } catch (error) {
    console.error('Erro ao listar empresas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao listar empresas',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Busca uma empresa por ID
 * GET /api/empresas/:id
 */
export async function buscarEmpresaPorId(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const empresa = await Empresa.findById(id);

    if (!empresa) {
      res.status(404).json({
        success: false,
        message: 'Empresa não encontrada',
      });
      return;
    }

    res.json({
      success: true,
      data: empresa,
    });
  } catch (error) {
    console.error('Erro ao buscar empresa:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar empresa',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Cria uma nova empresa
 * POST /api/empresas
 */
export async function criarEmpresa(req: Request, res: Response): Promise<void> {
  try {
    const novaEmpresa = new Empresa(req.body);
    await novaEmpresa.save();

    res.status(201).json({
      success: true,
      data: novaEmpresa,
      message: 'Empresa criada com sucesso',
    });
  } catch (error) {
    console.error('Erro ao criar empresa:', error);
    res.status(400).json({
      success: false,
      message: 'Erro ao criar empresa',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Atualiza uma empresa
 * PUT /api/empresas/:id
 */
export async function atualizarEmpresa(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const empresaAtualizada = await Empresa.findByIdAndUpdate(
      id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!empresaAtualizada) {
      res.status(404).json({
        success: false,
        message: 'Empresa não encontrada',
      });
      return;
    }

    res.json({
      success: true,
      data: empresaAtualizada,
      message: 'Empresa atualizada com sucesso',
    });
  } catch (error) {
    console.error('Erro ao atualizar empresa:', error);
    res.status(400).json({
      success: false,
      message: 'Erro ao atualizar empresa',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Exclui uma empresa
 * DELETE /api/empresas/:id
 */
export async function excluirEmpresa(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const empresaExcluida = await Empresa.findByIdAndDelete(id);

    if (!empresaExcluida) {
      res.status(404).json({
        success: false,
        message: 'Empresa não encontrada',
      });
      return;
    }

    res.json({
      success: true,
      data: empresaExcluida,
      message: 'Empresa excluída com sucesso',
    });
  } catch (error) {
    console.error('Erro ao excluir empresa:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao excluir empresa',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Retorna estatísticas do dashboard
 * GET /api/empresas/stats
 */
export async function obterEstatisticas(_req: Request, res: Response): Promise<void> {
  try {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const [
      totalEmpresas,
      categoriasResult,
      cidadesResult,
      bairrosResult,
      visitadosHoje,
    ] = await Promise.all([
      Empresa.countDocuments(),
      Empresa.distinct('categoria'),
      Empresa.distinct('cidade'),
      Empresa.distinct('bairro'),
      Empresa.countDocuments({ ultimaVisita: { $gte: hoje } }),
    ]);

    res.json({
      success: true,
      data: {
        totalEmpresas,
        totalCategorias: categoriasResult.length,
        totalCidades: cidadesResult.length,
        totalBairros: bairrosResult.length,
        visitadosHoje,
        pendentes: totalEmpresas - visitadosHoje,
        categorias: categoriasResult,
        cidades: cidadesResult,
        bairros: bairrosResult,
      },
    });
  } catch (error) {
    console.error('Erro ao obter estatísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao obter estatísticas',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}

/**
 * Marca uma empresa como visitada hoje
 * PATCH /api/empresas/:id/visita
 */
export async function marcarVisita(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const empresa = await Empresa.findByIdAndUpdate(
      id,
      { ultimaVisita: new Date() },
      { new: true }
    );

    if (!empresa) {
      res.status(404).json({
        success: false,
        message: 'Empresa não encontrada',
      });
      return;
    }

    res.json({
      success: true,
      data: empresa,
      message: 'Visita registrada com sucesso',
    });
  } catch (error) {
    console.error('Erro ao marcar visita:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao marcar visita',
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    });
  }
}
