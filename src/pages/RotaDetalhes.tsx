import { memo, useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Route,
  MapPin,
  Calendar,
  Users,
  Star,
  Navigation,
  Copy,
  Trash2,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { Header } from '@/components/layout';
import {
  Card,
  Button,
  Badge,
  IconButton,
  SkeletonCard,
  ConfirmModal,
} from '@/components/ui';
import {
  useRota,
  useExcluirRota,
  useToggleFavorita,
  useDuplicarRota,
  useExecutarRota,
} from '@/hooks';
import { formatarData, formatarDistancia, calcularDistanciaTotal, estimarTempoViagem } from '@/utils';

export const RotaDetalhes = memo(function RotaDetalhes() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { data: rota, isLoading } = useRota(id);
  const { mutate: excluirRota, isPending: isExcluindo } = useExcluirRota();
  const { mutate: toggleFavorita } = useToggleFavorita();
  const { mutate: duplicarRota } = useDuplicarRota();
  const { mutate: executarRota } = useExecutarRota();

  const handleAbrirMaps = useCallback(() => {
    if (!rota) return;
    if (rota._id) {
      executarRota(rota._id);
    }
    window.open(rota.googleMapsUrl, '_blank');
  }, [rota, executarRota]);

  const handleFavoritar = useCallback(() => {
    if (rota?._id) {
      toggleFavorita(rota._id);
    }
  }, [rota, toggleFavorita]);

  const handleDuplicar = useCallback(() => {
    if (rota?._id) {
      duplicarRota(rota._id);
      navigate('/rotas');
    }
  }, [rota, duplicarRota, navigate]);

  const handleExcluir = useCallback(() => {
    if (!rota?._id) return;
    excluirRota(rota._id, {
      onSuccess: () => navigate('/rotas'),
    });
  }, [rota, excluirRota, navigate]);

  const distanciaTotal = rota?.rotaOrdenada ? calcularDistanciaTotal(rota.rotaOrdenada) : 0;
  const tempoEstimado = estimarTempoViagem(distanciaTotal);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header title="Carregando..." showBack />
        <div className="p-4 lg:p-6 space-y-4 max-w-4xl mx-auto">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (!rota) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header title="Rota não encontrada" showBack />
        <div className="p-4 lg:p-6 max-w-4xl mx-auto">
          <Card>
            <div className="text-center py-8">
              <Route className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Rota não encontrada
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Esta rota pode ter sido excluída
              </p>
              <Button onClick={() => navigate('/rotas')}>
                Ver todas as rotas
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header
        title={rota.nome}
        subtitle={`${rota.quantidadeClientes} clientes`}
        showBack
        actions={
          <div className="flex gap-2">
            <IconButton
              icon={<Star className={`w-5 h-5 ${rota.favorita ? 'fill-warning text-warning' : ''}`} />}
              label={rota.favorita ? 'Remover dos favoritos' : 'Favoritar'}
              variant={rota.favorita ? 'primary' : 'default'}
              onClick={handleFavoritar}
            />
            <IconButton
              icon={<Copy className="w-5 h-5" />}
              label="Duplicar"
              onClick={handleDuplicar}
            />
            <IconButton
              icon={<Trash2 className="w-5 h-5" />}
              label="Excluir"
              onClick={() => setShowDeleteModal(true)}
              className="text-danger"
            />
          </div>
        }
      />

      <div className="p-4 lg:p-6 space-y-4 max-w-4xl mx-auto pb-32">
        {/* Main Action */}
        <Card
          variant="elevated"
          padding="lg"
          hover
          onClick={handleAbrirMaps}
          className="bg-gradient-to-br from-primary-600 to-primary-700 text-white border-0"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h2 className="text-xl font-bold mb-1">Iniciar Navegação</h2>
              <p className="text-primary-100 text-sm">
                Abrir rota otimizada no Google Maps
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
              <Navigation className="w-7 h-7" />
            </div>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card padding="sm">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-secondary" />
              <span className="text-xs text-secondary">Clientes</span>
            </div>
            <p className="text-xl font-bold text-primary">{rota.quantidadeClientes}</p>
          </Card>
          <Card padding="sm">
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-secondary" />
              <span className="text-xs text-secondary">Distância</span>
            </div>
            <p className="text-xl font-bold text-primary">{formatarDistancia(distanciaTotal)}</p>
          </Card>
          <Card padding="sm">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-secondary" />
              <span className="text-xs text-secondary">Tempo</span>
            </div>
            <p className="text-xl font-bold text-primary">{tempoEstimado}</p>
          </Card>
        </div>

        {/* Info */}
        <Card>
          <h3 className="font-semibold text-primary mb-4">Informações</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-secondary" />
              <div>
                <p className="text-xs text-secondary">Criada em</p>
                <p className="text-sm font-medium text-primary">
                  {formatarData(rota.dataCriacao)}
                </p>
              </div>
            </div>
            {rota.ultimaExecucao && (
              <div className="flex items-center gap-3">
                <Navigation className="w-5 h-5 text-secondary" />
                <div>
                  <p className="text-xs text-secondary">Última execução</p>
                  <p className="text-sm font-medium text-primary">
                    {formatarData(rota.ultimaExecucao)}
                  </p>
                </div>
              </div>
            )}
            {rota.cidadeSelecionada && (
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-secondary" />
                <div>
                  <p className="text-xs text-secondary">Cidade</p>
                  <p className="text-sm font-medium text-primary">
                    {rota.cidadeSelecionada}
                    {rota.bairroSelecionado && ` - ${rota.bairroSelecionado}`}
                  </p>
                </div>
              </div>
            )}
            {rota.categoriaSelecionada && (
              <div className="flex items-center gap-3">
                <Badge variant="info">{rota.categoriaSelecionada}</Badge>
              </div>
            )}
          </div>
        </Card>

        {/* Route List */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-primary">Ordem de Visita</h3>
            <Badge variant="default">{rota.rotaOrdenada.length} paradas</Badge>
          </div>
          <div className="space-y-2">
            {rota.rotaOrdenada.map((item, index) => (
              <div
                key={item.empresaId}
                className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50"
              >
                <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-bold shrink-0">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-primary truncate">{item.empresa}</p>
                  <p className="text-xs text-secondary truncate">{item.endereco}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="info" size="sm">
                    {formatarDistancia(item.distancia)}
                  </Badge>
                  <IconButton
                    icon={<ArrowRight className="w-4 h-4" />}
                    variant="ghost"
                    size="sm"
                    label="Ver no mapa"
                    onClick={() => {
                      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.endereco)}`;
                      window.open(url, '_blank');
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Action */}
      <div className="fixed bottom-0 left-0 right-0 lg:left-64 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 p-4 pb-safe lg:hidden">
        <div className="max-w-4xl mx-auto">
          <Button onClick={handleAbrirMaps} size="lg" className="w-full">
            <Navigation className="w-5 h-5 mr-2" />
            Abrir no Google Maps
          </Button>
        </div>
      </div>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleExcluir}
        title="Excluir Rota"
        message={`Tem certeza que deseja excluir "${rota.nome}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        isLoading={isExcluindo}
      />
    </div>
  );
});
