import { useState, useCallback } from 'react';
import type { Coordenadas } from '@/types';

interface GeolocationState {
  coordenadas: Coordenadas | null;
  erro: string | null;
  carregando: boolean;
}

/**
 * Hook para obter a localização do usuário
 */
export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    coordenadas: null,
    erro: null,
    carregando: false,
  });

  const obterLocalizacao = useCallback((): Promise<Coordenadas> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const erro = 'Geolocalização não é suportada pelo navegador';
        setState((prev) => ({ ...prev, erro, carregando: false }));
        reject(new Error(erro));
        return;
      }

      setState((prev) => ({ ...prev, carregando: true, erro: null }));

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coordenadas: Coordenadas = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setState({
            coordenadas,
            erro: null,
            carregando: false,
          });
          resolve(coordenadas);
        },
        (error) => {
          let mensagemErro: string;

          switch (error.code) {
            case error.PERMISSION_DENIED:
              mensagemErro = 'Permissão de localização negada';
              break;
            case error.POSITION_UNAVAILABLE:
              mensagemErro = 'Localização indisponível';
              break;
            case error.TIMEOUT:
              mensagemErro = 'Tempo esgotado ao obter localização';
              break;
            default:
              mensagemErro = 'Erro ao obter localização';
          }

          setState({
            coordenadas: null,
            erro: mensagemErro,
            carregando: false,
          });
          reject(new Error(mensagemErro));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000, // Cache de 1 minuto
        }
      );
    });
  }, []);

  return {
    ...state,
    obterLocalizacao,
  };
}
