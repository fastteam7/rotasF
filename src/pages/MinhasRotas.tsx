import { memo, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Route,
  Plus,
  Star,
  MapPin,
  Copy,
  Trash2,
  Navigation,
  Calendar,
  Users,
} from 'lucide-react';
import { Header } from '@/components/layout';
import {
  Card,
  Button,
  Badge,
  IconButton,
  SkeletonList,
  EmptyState,
  ConfirmModal,
  Chip,
  ChipGroup,
} from '@/components/ui';
import {
  useRotas,
  useExcluirRota,
  useToggleFavorita,
  useDuplicarRota,
  useExecutarRota,
} from '@/hooks';
import { formatarData } from '@/utils';
import type { Rota } from '@/types';

export const MinhasRotas = memo(function MinhasRotas() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [rotaParaExcluir, setRotaParaExcluir] = useState<Rota | null>(null);
  const [filtroFavoritas, setFiltroFavoritas] = useState(
    searchParams.get('favoritas') === 'true'
  );

  const { data: rotas, isLoading } = useRotas(filtroFavoritas ? true : undefined);
  const { mutate: excluirRota, isPending: isExcluindo } = useExcluirRota();
  const { mutate: toggleFavorita } = useToggleFavorita();
  const { mutate: duplicarRota } = useDuplicarRota();
  const { mutate: executarRota } = useExecutarRota();

  const handleExcluir = useCallback(() => {
    if (!rotaParaExcluir?._id) return;
    excluirRota(rotaParaExcluir._id, {
      onSuccess: () => setRotaParaExcluir(null),
    });
  }, [rotaParaExcluir, excluirRota]);

  const handleAbrirMaps = useCallback((rota: Rota) => {
    if (rota._id) {
      executarRota(rota._id);
    }
    window.open(rota.googleMapsUrl, '_blank');
  }, [executarRota]);

  const handleDuplicar = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    duplicarRota(id);
  }, [duplicarRota]);

  const handleFavoritar = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorita(id);
  }, [toggleFavorita]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header
        title="Minhas Rotas"
        subtitle={`${rotas?.length ?? 0} rotas salvas`}
        actions={
          <Button
            size="sm"
            onClick={() => navigate('/rotas/nova')}
            leftIcon={<Plus className="w-4 h-4" />}
            className="hidden lg:flex"
          >
            Nova Rota
          </Button>
        }
      />

      <div className="p-4 lg:p-6 space-y-4 max-w-7xl mx-auto">
        {/* Filters */}
        <ChipGroup>
          <Chip
            selected={!filtroFavoritas}
            onClick={() => setFiltroFavoritas(false)}
          >
            Todas
          </Chip>
          <Chip
            selected={filtroFavoritas}
            onClick={() => setFiltroFavoritas(true)}
            leftIcon={<Star className="w-3.5 h-3.5" />}
          >
            Favoritas
          </Chip>
        </ChipGroup>

        {/* Rotas List */}
        {isLoading ? (
          <SkeletonList count={5} />
        ) : rotas && rotas.length > 0 ? (
          <div className="space-y-3">
            {rotas.map((rota) => (
              <Card
                key={rota._id}
                hover
                onClick={() => navigate(`/rotas/${rota._id}`)}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                    <Route className="w-6 h-6 text-primary-600" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-primary truncate">
                        {rota.nome}
                      </h3>
                      {rota.favorita && (
                        <Star className="w-4 h-4 text-warning fill-warning shrink-0" />
                      )}
                    </div>

                    <div className="flex items-center gap-3 mt-1 text-sm text-secondary">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {rota.quantidadeClientes} clientes
                      </span>
                      {rota.cidadeSelecionada && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {rota.cidadeSelecionada}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      {rota.categoriaSelecionada && (
                        <Badge variant="info" size="sm">
                          {rota.categoriaSelecionada}
                        </Badge>
                      )}
                      <span className="text-xs text-tertiary flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatarData(rota.dataCriacao)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <Button
                      size="sm"
                      onClick={() => handleAbrirMaps(rota)}
                      leftIcon={<Navigation className="w-4 h-4" />}
                    >
                      Abrir
                    </Button>
                    <div className="flex gap-1 justify-end">
                      <IconButton
                        icon={<Star className={`w-4 h-4 ${rota.favorita ? 'fill-warning text-warning' : ''}`} />}
                        variant="ghost"
                        size="sm"
                        label="Favoritar"
                        onClick={(e) => rota._id && handleFavoritar(rota._id, e)}
                      />
                      <IconButton
                        icon={<Copy className="w-4 h-4" />}
                        variant="ghost"
                        size="sm"
                        label="Duplicar"
                        onClick={(e) => rota._id && handleDuplicar(rota._id, e)}
                      />
                      <IconButton
                        icon={<Trash2 className="w-4 h-4" />}
                        variant="ghost"
                        size="sm"
                        label="Excluir"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRotaParaExcluir(rota);
                        }}
                        className="text-danger"
                      />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Route className="w-16 h-16" />}
            title={filtroFavoritas ? 'Nenhuma rota favorita' : 'Nenhuma rota criada'}
            description={
              filtroFavoritas
                ? 'Favorite suas rotas mais usadas para acesso rapido'
                : 'Crie sua primeira rota em menos de 30 segundos'
            }
            action={
              !filtroFavoritas && (
                <Button onClick={() => navigate('/rotas/nova')}>
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Rota
                </Button>
              )
            }
          />
        )}

        {/* Mobile FAB */}
        <button
          onClick={() => navigate('/rotas/nova')}
          className="fixed right-4 bottom-24 lg:hidden w-14 h-14 rounded-full bg-primary-600 text-white shadow-lg shadow-primary-600/30 flex items-center justify-center touch-feedback"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!rotaParaExcluir}
        onClose={() => setRotaParaExcluir(null)}
        onConfirm={handleExcluir}
        title="Excluir Rota"
        message={`Tem certeza que deseja excluir "${rotaParaExcluir?.nome}"?`}
        confirmText="Excluir"
        isLoading={isExcluindo}
      />
    </div>
  );
});
