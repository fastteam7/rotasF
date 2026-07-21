import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Route,
  MapPin,
  Clock,
  Star,
  Plus,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Card, StatCard, Button, SkeletonCard, Badge } from '@/components/ui';
import { useEstatisticas, useRotaStats, useRotas } from '@/hooks';
import { formatarData } from '@/utils';

export const Dashboard = memo(function Dashboard() {
  const navigate = useNavigate();
  const { data: stats, isLoading: loadingStats } = useEstatisticas();
  const { data: rotaStats } = useRotaStats();
  const { data: rotas } = useRotas();

  const rotasRecentes = rotas?.slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header title="Dashboard" subtitle="Bem-vindo de volta" />

      <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
        {/* Quick Action - Nova Rota */}
        <Card
          variant="elevated"
          padding="lg"
          hover
          onClick={() => navigate('/rotas/nova')}
          className="bg-gradient-to-br from-primary-600 to-primary-700 text-white border-0"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h2 className="text-xl font-bold mb-1">Criar Nova Rota</h2>
              <p className="text-primary-100 text-sm">
                Gere automaticamente a melhor rota em segundos
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
              <Plus className="w-7 h-7" />
            </div>
          </div>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {loadingStats ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : (
            <>
              <StatCard
                title="Empresas"
                value={stats?.totalEmpresas ?? 0}
                icon={<Building2 className="w-5 h-5" />}
                color="primary"
                onClick={() => navigate('/empresas')}
              />
              <StatCard
                title="Rotas Salvas"
                value={rotaStats?.totalRotas ?? 0}
                icon={<Route className="w-5 h-5" />}
                color="info"
                onClick={() => navigate('/rotas')}
              />
              <StatCard
                title="Cidades"
                value={stats?.totalCidades ?? 0}
                icon={<MapPin className="w-5 h-5" />}
                color="success"
              />
              <StatCard
                title="Pendentes"
                value={stats?.pendentes ?? 0}
                icon={<Clock className="w-5 h-5" />}
                color="warning"
              />
            </>
          )}
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Rotas Recentes */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-primary">Rotas Recentes</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/rotas')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Ver todas
              </Button>
            </div>

            {rotasRecentes.length > 0 ? (
              <div className="space-y-3">
                {rotasRecentes.map((rota) => (
                  <div
                    key={rota._id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-secondary hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                    onClick={() => navigate(`/rotas/${rota._id}`)}
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                      <Route className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-primary truncate">{rota.nome}</p>
                      <p className="text-sm text-secondary">
                        {rota.quantidadeClientes} clientes
                      </p>
                    </div>
                    {rota.favorita && (
                      <Star className="w-4 h-4 text-warning fill-warning" />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Route className="w-12 h-12 text-tertiary mx-auto mb-3 opacity-50" />
                <p className="text-secondary text-sm">Nenhuma rota criada ainda</p>
                <Button
                  variant="primary"
                  size="sm"
                  className="mt-3"
                  onClick={() => navigate('/rotas/nova')}
                >
                  Criar primeira rota
                </Button>
              </div>
            )}
          </Card>

          {/* Acesso Rápido */}
          <Card>
            <h3 className="font-semibold text-primary mb-4">Acesso Rapido</h3>

            <div className="grid grid-cols-2 gap-3">
              {stats?.cidades.slice(0, 4).map((cidade) => (
                <button
                  key={cidade}
                  onClick={() => navigate(`/empresas?cidade=${cidade}`)}
                  className="flex items-center gap-3 p-3 rounded-xl bg-secondary hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-left"
                >
                  <MapPin className="w-4 h-4 text-primary-600" />
                  <span className="text-sm font-medium text-primary truncate">
                    {cidade}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-default">
              <h4 className="text-sm font-medium text-secondary mb-3">Categorias</h4>
              <div className="flex flex-wrap gap-2">
                {stats?.categorias.slice(0, 5).map((cat) => (
                  <Badge
                    key={cat}
                    variant="default"
                    className="cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700"
                    onClick={() => navigate(`/empresas?categoria=${cat}`)}
                  >
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Última Rota */}
        {rotaStats?.ultimaRota && (
          <Card variant="outlined">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-success-light flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-success" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-secondary">Última rota criada</p>
                <p className="font-semibold text-primary">{rotaStats.ultimaRota.nome}</p>
                <p className="text-xs text-tertiary">
                  {rotaStats.ultimaRota.quantidadeClientes} clientes •{' '}
                  {formatarData(rotaStats.ultimaRota.dataCriacao)}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/rotas')}
              >
                Ver
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
});
