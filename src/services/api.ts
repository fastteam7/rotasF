import axios from 'axios';
import type { Empresa, CreateEmpresaDTO, UpdateEmpresaDTO, EmpresaFilters } from '@/types/empresa';
import type { Rota, CreateRotaDTO, RotaStats } from '@/types/rota';

/**
 * Instância do Axios configurada
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3002/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Interface para resposta da API
 */
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  total?: number;
}

/**
 * Interface para estatísticas de empresas
 */
export interface EstatisticasDashboard {
  totalEmpresas: number;
  totalCategorias: number;
  totalCidades: number;
  totalBairros: number;
  visitadosHoje: number;
  pendentes: number;
  categorias: string[];
  cidades: string[];
  bairros: string[];
}

// ============================================
// EMPRESAS
// ============================================

export const empresaService = {
  async listar(filtros?: EmpresaFilters): Promise<Empresa[]> {
    const params = new URLSearchParams();
    if (filtros?.categoria) params.append('categoria', filtros.categoria);
    if (filtros?.bairro) params.append('bairro', filtros.bairro);
    if (filtros?.cidade) params.append('cidade', filtros.cidade);
    if (filtros?.texto) params.append('texto', filtros.texto);

    const response = await api.get<ApiResponse<Empresa[]>>(`/empresas?${params}`);
    return response.data.data;
  },

  async buscarPorId(id: string): Promise<Empresa> {
    const response = await api.get<ApiResponse<Empresa>>(`/empresas/${id}`);
    return response.data.data;
  },

  async criar(dados: CreateEmpresaDTO): Promise<Empresa> {
    const response = await api.post<ApiResponse<Empresa>>('/empresas', dados);
    return response.data.data;
  },

  async atualizar(id: string, dados: UpdateEmpresaDTO): Promise<Empresa> {
    const response = await api.put<ApiResponse<Empresa>>(`/empresas/${id}`, dados);
    return response.data.data;
  },

  async excluir(id: string): Promise<void> {
    await api.delete(`/empresas/${id}`);
  },

  async obterEstatisticas(): Promise<EstatisticasDashboard> {
    const response = await api.get<ApiResponse<EstatisticasDashboard>>('/empresas/stats');
    return response.data.data;
  },

  async marcarVisita(id: string): Promise<Empresa> {
    const response = await api.patch<ApiResponse<Empresa>>(`/empresas/${id}/visita`);
    return response.data.data;
  },
};

// ============================================
// ROTAS
// ============================================

export const rotaService = {
  async listar(favoritas?: boolean): Promise<Rota[]> {
    const params = favoritas ? '?favoritas=true' : '';
    const response = await api.get<ApiResponse<Rota[]>>(`/rotas${params}`);
    return response.data.data;
  },

  async buscarPorId(id: string): Promise<Rota> {
    const response = await api.get<ApiResponse<Rota>>(`/rotas/${id}`);
    return response.data.data;
  },

  async criar(dados: CreateRotaDTO): Promise<Rota> {
    const response = await api.post<ApiResponse<Rota>>('/rotas', dados);
    return response.data.data;
  },

  async atualizar(id: string, dados: Partial<Rota>): Promise<Rota> {
    const response = await api.put<ApiResponse<Rota>>(`/rotas/${id}`, dados);
    return response.data.data;
  },

  async excluir(id: string): Promise<void> {
    await api.delete(`/rotas/${id}`);
  },

  async toggleFavorita(id: string): Promise<Rota> {
    const response = await api.patch<ApiResponse<Rota>>(`/rotas/${id}/favorita`);
    return response.data.data;
  },

  async executar(id: string): Promise<Rota> {
    const response = await api.patch<ApiResponse<Rota>>(`/rotas/${id}/executar`);
    return response.data.data;
  },

  async duplicar(id: string): Promise<Rota> {
    const response = await api.post<ApiResponse<Rota>>(`/rotas/${id}/duplicar`);
    return response.data.data;
  },

  async obterEstatisticas(): Promise<RotaStats> {
    const response = await api.get<ApiResponse<RotaStats>>('/rotas/stats');
    return response.data.data;
  },
};

export default api;
