import { memo, useState, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  MapPin,
  Phone,
  Building2,
  Filter,
  MessageCircle,
} from 'lucide-react';
import { Header } from '@/components/layout';
import {
  Button,
  Card,
  SearchInput,
  Badge,
  SkeletonList,
  EmptyState,
  ConfirmModal,
  IconButton,
  Drawer,
  Chip,
  ChipGroup,
} from '@/components/ui';
import { useEmpresas, useExcluirEmpresa, useFiltrosDisponiveis } from '@/hooks';
import { debounce } from '@/utils';
import type { Empresa } from '@/types';

export const Empresas = memo(function Empresas() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(searchParams.get('texto') || '');
  const [categoriaFiltro, setCategoriaFiltro] = useState(searchParams.get('categoria') || '');
  const [cidadeFiltro, setCidadeFiltro] = useState(searchParams.get('cidade') || '');
  const [bairroFiltro, setBairroFiltro] = useState(searchParams.get('bairro') || '');
  const [showFilters, setShowFilters] = useState(false);
  const [empresaParaExcluir, setEmpresaParaExcluir] = useState<Empresa | null>(null);

  const { categorias, cidades, bairros } = useFiltrosDisponiveis();

  const { data: empresas, isLoading } = useEmpresas({
    categoria: categoriaFiltro || undefined,
    cidade: cidadeFiltro || undefined,
    bairro: bairroFiltro || undefined,
    texto: searchTerm || undefined,
  });

  const { mutate: excluirEmpresa, isPending: isExcluindo } = useExcluirEmpresa();

  const debouncedSearch = useMemo(
    () => debounce((term: string) => setSearchTerm(term), 300),
    []
  );

  const handleSearch = useCallback((value: string) => {
    debouncedSearch(value);
  }, [debouncedSearch]);

  const abrirGoogleMaps = useCallback((empresa: Empresa) => {
    const endereco = empresa.endereco || `${empresa.bairro}, ${empresa.cidade}`;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`;
    window.open(url, '_blank');
  }, []);

  const abrirWhatsApp = useCallback((telefone: string) => {
    const numero = telefone.replace(/\D/g, '');
    window.open(`https://wa.me/${numero}`, '_blank');
  }, []);

  const handleExcluir = useCallback(() => {
    if (!empresaParaExcluir?._id) return;
    excluirEmpresa(empresaParaExcluir._id, {
      onSuccess: () => setEmpresaParaExcluir(null),
    });
  }, [empresaParaExcluir, excluirEmpresa]);

  const limparFiltros = useCallback(() => {
    setCategoriaFiltro('');
    setCidadeFiltro('');
    setBairroFiltro('');
    setSearchParams({});
  }, [setSearchParams]);

  const temFiltrosAtivos = categoriaFiltro || cidadeFiltro || bairroFiltro;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header
        title="Empresas"
        subtitle={`${empresas?.length ?? 0} cadastradas`}
        actions={
          <Button
            size="sm"
            onClick={() => navigate('/empresas/nova')}
            leftIcon={<Plus className="w-4 h-4" />}
            className="hidden lg:flex"
          >
            Nova
          </Button>
        }
      />

      <div className="p-4 lg:p-6 space-y-4 max-w-7xl mx-auto">
        {/* Search and Filters */}
        <div className="flex gap-3">
          <SearchInput
            onChange={handleSearch}
            placeholder="Buscar empresa..."
            className="flex-1"
          />
          <IconButton
            icon={<Filter className="w-5 h-5" />}
            label="Filtros"
            variant={temFiltrosAtivos ? 'primary' : 'default'}
            onClick={() => setShowFilters(true)}
          />
        </div>

        {/* Active Filters */}
        {temFiltrosAtivos && (
          <ChipGroup>
            {categoriaFiltro && (
              <Chip selected onRemove={() => setCategoriaFiltro('')}>
                {categoriaFiltro}
              </Chip>
            )}
            {cidadeFiltro && (
              <Chip selected onRemove={() => setCidadeFiltro('')}>
                {cidadeFiltro}
              </Chip>
            )}
            {bairroFiltro && (
              <Chip selected onRemove={() => setBairroFiltro('')}>
                {bairroFiltro}
              </Chip>
            )}
            <Chip onClick={limparFiltros}>Limpar filtros</Chip>
          </ChipGroup>
        )}

        {/* Empresa List */}
        {isLoading ? (
          <SkeletonList count={5} />
        ) : empresas && empresas.length > 0 ? (
          <div className="space-y-3">
            {empresas.map((empresa) => (
              <Card
                key={empresa._id}
                hover
                className="overflow-hidden"
                onClick={() => navigate(`/empresas/${empresa._id}`)}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="w-14 h-14 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0 overflow-hidden">
                    {empresa.imageUrl ? (
                      <img
                        src={empresa.imageUrl}
                        alt={empresa.empresa}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <Building2 className="w-6 h-6 text-gray-400" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-primary truncate">
                      {empresa.empresa}
                    </h3>
                    <p className="text-sm text-secondary truncate">
                      {empresa.bairro}, {empresa.cidade}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="info" size="sm">
                        {empresa.categoria}
                      </Badge>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    {empresa.telefone1 && (
                      <>
                        <IconButton
                          icon={<Phone className="w-4 h-4" />}
                          variant="ghost"
                          size="sm"
                          label="Ligar"
                          onClick={() => window.open(`tel:${empresa.telefone1}`, '_self')}
                        />
                        <IconButton
                          icon={<MessageCircle className="w-4 h-4" />}
                          variant="ghost"
                          size="sm"
                          label="WhatsApp"
                          onClick={() => abrirWhatsApp(empresa.telefone1!)}
                          className="text-success"
                        />
                      </>
                    )}
                    <IconButton
                      icon={<MapPin className="w-4 h-4" />}
                      variant="ghost"
                      size="sm"
                      label="Mapa"
                      onClick={() => abrirGoogleMaps(empresa)}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Building2 className="w-16 h-16" />}
            title="Nenhuma empresa encontrada"
            description={
              temFiltrosAtivos
                ? 'Tente ajustar os filtros de busca'
                : 'Comece cadastrando sua primeira empresa'
            }
            action={
              temFiltrosAtivos ? (
                <Button variant="secondary" onClick={limparFiltros}>
                  Limpar filtros
                </Button>
              ) : (
                <Button onClick={() => navigate('/empresas/nova')}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Empresa
                </Button>
              )
            }
          />
        )}

        {/* Mobile FAB */}
        <button
          onClick={() => navigate('/empresas/nova')}
          className="fixed right-4 bottom-24 lg:hidden w-14 h-14 rounded-full bg-primary-600 text-white shadow-lg shadow-primary-600/30 flex items-center justify-center touch-feedback"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {/* Filters Drawer */}
      <Drawer
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        title="Filtros"
        side="bottom"
      >
        <div className="space-y-6">
          {/* Categoria */}
          <div>
            <h4 className="text-sm font-medium text-primary mb-3">Categoria</h4>
            <ChipGroup>
              {categorias.slice(0, 10).map((cat) => (
                <Chip
                  key={cat}
                  selected={categoriaFiltro === cat}
                  onClick={() => setCategoriaFiltro(categoriaFiltro === cat ? '' : cat)}
                >
                  {cat}
                </Chip>
              ))}
            </ChipGroup>
          </div>

          {/* Cidade */}
          <div>
            <h4 className="text-sm font-medium text-primary mb-3">Cidade</h4>
            <ChipGroup>
              {cidades.map((cidade) => (
                <Chip
                  key={cidade}
                  selected={cidadeFiltro === cidade}
                  onClick={() => setCidadeFiltro(cidadeFiltro === cidade ? '' : cidade)}
                >
                  {cidade}
                </Chip>
              ))}
            </ChipGroup>
          </div>

          {/* Bairro */}
          <div>
            <h4 className="text-sm font-medium text-primary mb-3">Bairro</h4>
            <ChipGroup>
              {bairros.slice(0, 15).map((bairro) => (
                <Chip
                  key={bairro}
                  selected={bairroFiltro === bairro}
                  onClick={() => setBairroFiltro(bairroFiltro === bairro ? '' : bairro)}
                >
                  {bairro}
                </Chip>
              ))}
            </ChipGroup>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button variant="secondary" fullWidth onClick={limparFiltros}>
              Limpar
            </Button>
            <Button fullWidth onClick={() => setShowFilters(false)}>
              Aplicar
            </Button>
          </div>
        </div>
      </Drawer>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!empresaParaExcluir}
        onClose={() => setEmpresaParaExcluir(null)}
        onConfirm={handleExcluir}
        title="Excluir Empresa"
        message={`Tem certeza que deseja excluir "${empresaParaExcluir?.empresa}"?`}
        confirmText="Excluir"
        isLoading={isExcluindo}
      />
    </div>
  );
});
