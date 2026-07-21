import type { Coordenadas } from '@/types';
import type { Empresa, EmpresaComDistancia } from '@/types/empresa';
import type { RotaItem } from '@/types/rota';

/**
 * Raio da Terra em quilômetros
 */
const RAIO_TERRA_KM = 6371;

/**
 * Converte graus para radianos
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calcula a distância entre duas coordenadas usando a fórmula de Haversine
 *
 * A fórmula de Haversine é usada para calcular a distância do grande círculo
 * entre dois pontos na superfície de uma esfera, dado suas latitudes e longitudes.
 *
 * Fórmula:
 * a = sin²(Δlat/2) + cos(lat1) * cos(lat2) * sin²(Δlng/2)
 * c = 2 * atan2(√a, √(1−a))
 * d = R * c
 *
 * @param origem - Coordenadas de origem
 * @param destino - Coordenadas de destino
 * @returns Distância em quilômetros
 */
export function calcularDistanciaHaversine(
  origem: Coordenadas,
  destino: Coordenadas
): number {
  const dLat = toRadians(destino.lat - origem.lat);
  const dLng = toRadians(destino.lng - origem.lng);

  const lat1Rad = toRadians(origem.lat);
  const lat2Rad = toRadians(destino.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const distancia = RAIO_TERRA_KM * c;

  return Math.round(distancia * 100) / 100;
}

/**
 * Calcula a distância de todas as empresas em relação a um ponto de origem
 * e retorna ordenado por proximidade
 */
export function calcularDistanciasEOrdenar(
  empresas: Empresa[],
  origem: Coordenadas
): EmpresaComDistancia[] {
  const empresasComDistancia: EmpresaComDistancia[] = empresas.map((empresa) => ({
    ...empresa,
    distancia: calcularDistanciaHaversine(origem, { lat: empresa.lat, lng: empresa.lng }),
  }));

  return empresasComDistancia.sort((a, b) => a.distancia - b.distancia);
}

/**
 * Converte empresas ordenadas em itens de rota
 */
export function criarItensRota(
  empresas: EmpresaComDistancia[]
): RotaItem[] {
  return empresas.map((empresa, index) => ({
    empresaId: empresa._id || '',
    empresa: empresa.empresa,
    endereco: empresa.endereco || `${empresa.bairro}, ${empresa.cidade}`,
    lat: empresa.lat,
    lng: empresa.lng,
    ordem: index + 1,
    distancia: empresa.distancia,
  }));
}

/**
 * IMPORTANTE: Gera URL do Google Maps usando ENDEREÇOS completos
 *
 * Usar endereços ao invés de coordenadas melhora significativamente
 * a precisão da navegação no Google Maps.
 *
 * LAT/LNG = apenas para cálculo interno de proximidade
 * ENDEREÇO = para geração do link do Google Maps
 */
export function gerarUrlGoogleMaps(
  origem: Coordenadas,
  itensRota: RotaItem[]
): string {
  const baseUrl = 'https://www.google.com/maps/dir/';

  // Origem como coordenadas (posição atual do usuário)
  let url = `${baseUrl}${origem.lat},${origem.lng}`;

  // Adiciona cada destino usando ENDEREÇO
  for (const item of itensRota) {
    // Codifica o endereço para URL
    const enderecoEncoded = encodeURIComponent(item.endereco);
    url += `/${enderecoEncoded}`;
  }

  return url;
}

/**
 * Gera URL do Google Maps usando coordenadas (fallback)
 * Usar apenas se endereço não estiver disponível
 */
export function gerarUrlGoogleMapsCoordenadas(
  origem: Coordenadas,
  itensRota: RotaItem[]
): string {
  const baseUrl = 'https://www.google.com/maps/dir/';

  let url = `${baseUrl}${origem.lat},${origem.lng}`;

  for (const item of itensRota) {
    url += `/${item.lat},${item.lng}`;
  }

  return url;
}

/**
 * Formata a distância para exibição
 */
export function formatarDistancia(distanciaKm: number): string {
  if (distanciaKm < 1) {
    return `${Math.round(distanciaKm * 1000)} m`;
  }
  return `${distanciaKm.toFixed(1)} km`;
}

/**
 * Calcula distância total da rota
 */
export function calcularDistanciaTotal(itensRota: RotaItem[]): number {
  return itensRota.reduce((total, item) => total + item.distancia, 0);
}

/**
 * Estima tempo de viagem (média de 30 km/h em área urbana)
 */
export function estimarTempoViagem(distanciaKm: number): string {
  const velocidadeMedia = 30; // km/h
  const tempoHoras = distanciaKm / velocidadeMedia;
  const tempoMinutos = Math.round(tempoHoras * 60);

  if (tempoMinutos < 60) {
    return `${tempoMinutos} min`;
  }

  const horas = Math.floor(tempoMinutos / 60);
  const minutos = tempoMinutos % 60;
  return minutos > 0 ? `${horas}h ${minutos}min` : `${horas}h`;
}

/**
 * BUSCA BINÁRIA para encontrar empresas dentro de um raio específico
 * Complexidade: O(log n) vs O(n) da busca linear
 */
export function buscaBinariaRaio(
  empresasOrdenadas: EmpresaComDistancia[],
  raioMaximoKm: number
): number {
  if (empresasOrdenadas.length === 0) return -1;

  let inicio = 0;
  let fim = empresasOrdenadas.length - 1;
  let resultado = -1;

  while (inicio <= fim) {
    const meio = Math.floor((inicio + fim) / 2);

    if (empresasOrdenadas[meio].distancia <= raioMaximoKm) {
      resultado = meio;
      inicio = meio + 1;
    } else {
      fim = meio - 1;
    }
  }

  return resultado;
}
