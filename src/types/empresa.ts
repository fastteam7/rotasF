/**
 * Interface principal da Empresa
 * Representa um cliente/empresa que o vendedor visita
 */
export interface Empresa {
  _id?: string;
  empresa: string;
  ultimaVisita?: Date | string;
  categoria: string;
  urlMaps?: string;
  totalAvaliacoes?: number;
  telefone1?: string;
  telefone2?: string;
  endereco?: string;
  lat: number;
  lng: number;
  bairro: string;
  cidade: string;
  cep?: string;
  plusCode?: string;
  link1?: string;
  site?: string;
  imageUrl?: string;

  // Dias da semana para agendamento
  segunda?: boolean;
  terca?: boolean;
  quarta?: boolean;
  quinta?: boolean;
  sexta?: boolean;
  sabado?: boolean;
  domingo?: boolean;

  createdAt?: Date | string;
  updatedAt?: Date | string;
}

/**
 * Interface para criação de empresa (sem _id)
 */
export type CreateEmpresaDTO = Omit<Empresa, '_id' | 'createdAt' | 'updatedAt'>;

/**
 * Interface para atualização parcial de empresa
 */
export type UpdateEmpresaDTO = Partial<CreateEmpresaDTO>;

/**
 * Interface para filtros de busca
 */
export interface EmpresaFilters {
  categoria?: string;
  bairro?: string;
  cidade?: string;
  texto?: string;
}

/**
 * Interface para empresa com distância calculada
 */
export interface EmpresaComDistancia extends Empresa {
  distancia: number; // distância em km
}
