import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { empresaService, type EstatisticasDashboard } from '@/services/api';
import type {
  CreateEmpresaDTO,
  UpdateEmpresaDTO,
  EmpresaFilters,
} from '@/types/empresa';

/**
 * Hook para listar empresas com filtros
 */
export function useEmpresas(filtros?: EmpresaFilters) {
  return useQuery({
    queryKey: ['empresas', filtros],
    queryFn: () => empresaService.listar(filtros),
    staleTime: 1000 * 60, // 1 minuto
  });
}

/**
 * Hook para buscar uma empresa por ID
 */
export function useEmpresa(id: string | undefined) {
  return useQuery({
    queryKey: ['empresa', id],
    queryFn: () => empresaService.buscarPorId(id!),
    enabled: !!id,
  });
}

/**
 * Hook para obter estatísticas do dashboard
 */
export function useEstatisticas() {
  return useQuery<EstatisticasDashboard>({
    queryKey: ['estatisticas'],
    queryFn: () => empresaService.obterEstatisticas(),
    staleTime: 1000 * 30, // 30 segundos
  });
}

/**
 * Hook para criar empresa
 */
export function useCriarEmpresa() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dados: CreateEmpresaDTO) => empresaService.criar(dados),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['empresas'] });
      queryClient.invalidateQueries({ queryKey: ['estatisticas'] });
    },
  });
}

/**
 * Hook para atualizar empresa
 */
export function useAtualizarEmpresa() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dados }: { id: string; dados: UpdateEmpresaDTO }) =>
      empresaService.atualizar(id, dados),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['empresas'] });
      queryClient.invalidateQueries({ queryKey: ['empresa', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['estatisticas'] });
    },
  });
}

/**
 * Hook para excluir empresa
 */
export function useExcluirEmpresa() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => empresaService.excluir(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['empresas'] });
      queryClient.invalidateQueries({ queryKey: ['estatisticas'] });
    },
  });
}

/**
 * Hook para marcar visita
 */
export function useMarcarVisita() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => empresaService.marcarVisita(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['empresas'] });
      queryClient.invalidateQueries({ queryKey: ['empresa', id] });
      queryClient.invalidateQueries({ queryKey: ['estatisticas'] });
    },
  });
}

/**
 * Hook para filtros disponíveis (categorias, cidades, bairros)
 */
export function useFiltrosDisponiveis() {
  const { data: estatisticas } = useEstatisticas();

  return {
    categorias: estatisticas?.categorias ?? [],
    cidades: estatisticas?.cidades ?? [],
    bairros: estatisticas?.bairros ?? [],
  };
}
