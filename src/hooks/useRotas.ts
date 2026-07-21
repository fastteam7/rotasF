import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { rotaService } from '@/services/api';
import type { CreateRotaDTO, Rota, RotaStats } from '@/types/rota';

/**
 * Hook para listar rotas
 */
export function useRotas(favoritas?: boolean) {
  return useQuery({
    queryKey: ['rotas', { favoritas }],
    queryFn: () => rotaService.listar(favoritas),
    staleTime: 1000 * 30,
  });
}

/**
 * Hook para buscar uma rota por ID
 */
export function useRota(id: string | undefined) {
  return useQuery({
    queryKey: ['rota', id],
    queryFn: () => rotaService.buscarPorId(id!),
    enabled: !!id,
  });
}

/**
 * Hook para estatísticas de rotas
 */
export function useRotaStats() {
  return useQuery<RotaStats>({
    queryKey: ['rotas', 'stats'],
    queryFn: () => rotaService.obterEstatisticas(),
    staleTime: 1000 * 30,
  });
}

/**
 * Hook para criar rota
 */
export function useCriarRota() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dados: CreateRotaDTO) => rotaService.criar(dados),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rotas'] });
    },
  });
}

/**
 * Hook para atualizar rota
 */
export function useAtualizarRota() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dados }: { id: string; dados: Partial<Rota> }) =>
      rotaService.atualizar(id, dados),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['rotas'] });
      queryClient.invalidateQueries({ queryKey: ['rota', variables.id] });
    },
  });
}

/**
 * Hook para excluir rota
 */
export function useExcluirRota() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => rotaService.excluir(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rotas'] });
    },
  });
}

/**
 * Hook para favoritar rota
 */
export function useToggleFavorita() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => rotaService.toggleFavorita(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['rotas'] });
      queryClient.invalidateQueries({ queryKey: ['rota', id] });
    },
  });
}

/**
 * Hook para executar rota
 */
export function useExecutarRota() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => rotaService.executar(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['rotas'] });
      queryClient.invalidateQueries({ queryKey: ['rota', id] });
    },
  });
}

/**
 * Hook para duplicar rota
 */
export function useDuplicarRota() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => rotaService.duplicar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rotas'] });
    },
  });
}
