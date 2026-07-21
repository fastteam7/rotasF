import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowLeft,
  Navigation,
  MapPin,
  Building2,
  Loader2,
  Check,
  Users,
  Target,
  Save,
  ExternalLink,
  ChevronRight,
  X,
  Minus,
  Plus,
  Filter,
  GripVertical,
  Tag,
  MapPinned,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  Button,
  Input,
  Badge,
} from '@/components/ui';
import {
  useEmpresas,
  useGeolocation,
  useFiltrosDisponiveis,
  useCriarRota,
} from '@/hooks';
import {
  calcularDistanciasEOrdenar,
  criarItensRota,
  gerarUrlGoogleMaps,
  formatarDistancia,
  calcularDistanciaTotal,
  estimarTempoViagem,
  calcularDistanciaHaversine,
} from '@/utils';
import { cn } from '@/utils';
import type { RotaItem, CreateRotaDTO, Empresa } from '@/types';

type Step = 'filtros' | 'clientes' | 'localizacao' | 'resultado' | 'salvar';

// Sortable Item Component
interface SortableItemProps {
  item: RotaItem;
  index: number;
  isSelected: boolean;
  onToggle: () => void;
  onRemove: () => void;
}

const SortableItem = memo(function SortableItem({
  item,
  index,
  isSelected,
  onToggle,
  onRemove,
}: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.empresaId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-2 p-3 bg-white dark:bg-gray-800 rounded-xl border transition-all',
        isDragging
          ? 'border-primary-500 shadow-lg z-10 opacity-90'
          : 'border-gray-200 dark:border-gray-700',
        !isSelected && 'opacity-50'
      )}
    >
      {/* Checkbox */}
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          'w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors',
          isSelected
            ? 'bg-primary-600 border-primary-600 text-white'
            : 'border-gray-300 dark:border-gray-600'
        )}
      >
        {isSelected && <Check className="w-4 h-4" />}
      </button>

      {/* Drag Handle */}
      <button
        type="button"
        className="p-1 touch-none cursor-grab active:cursor-grabbing shrink-0"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-5 h-5 text-gray-400" />
      </button>

      {/* Number */}
      <div
        className={cn(
          'w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0',
          isSelected
            ? 'bg-primary-600 text-white'
            : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
        )}
      >
        {index + 1}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 dark:text-white truncate text-sm">
          {item.empresa}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
          {item.endereco}
        </p>
      </div>

      {/* Distance */}
      <Badge variant="info" size="sm">
        {formatarDistancia(item.distancia)}
      </Badge>

      {/* Remove */}
      <button
        type="button"
        onClick={onRemove}
        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
});

export const NovaRota = memo(function NovaRota() {
  const navigate = useNavigate();
  const { cidades } = useFiltrosDisponiveis();
  const {
    coordenadas,
    obterLocalizacao,
    carregando: carregandoLocalizacao,
    erro: erroLocalizacao,
  } = useGeolocation();
  const { mutateAsync: criarRota, isPending: salvandoRota } = useCriarRota();

  // State - Filtros (agora com múltiplas seleções)
  const [step, setStep] = useState<Step>('filtros');
  const [cidadesSelecionadas, setCidadesSelecionadas] = useState<string[]>([]);
  const [bairrosSelecionados, setBairrosSelecionados] = useState<string[]>([]);
  const [categoriasSelecionadas, setCategoriasSelecionadas] = useState<string[]>([]);

  // State - Clientes
  const [maxClientes, setMaxClientes] = useState(10);

  // State - Resultado
  const [itensRota, setItensRota] = useState<RotaItem[]>([]);
  const [itensSelecionados, setItensSelecionados] = useState<Set<string>>(new Set());
  const [nomeRota, setNomeRota] = useState('');
  const [rotaSalva, setRotaSalva] = useState<{ id: string; googleMapsUrl: string } | null>(null);
  const [calculando, setCalculando] = useState(false);

  // State - Modal adicionar cliente
  const [mostrarModalAdicionar, setMostrarModalAdicionar] = useState(false);
  const [buscaCliente, setBuscaCliente] = useState('');

  // Query todas as empresas (sem filtro de cidade no backend para permitir múltiplas)
  const { data: todasEmpresas, isLoading: carregandoEmpresas } = useEmpresas({});

  // Filtrar empresas localmente
  const empresasFiltradas = useMemo(() => {
    if (!todasEmpresas) return [];

    return todasEmpresas.filter((emp) => {
      // Filtro de cidades (se houver selecionadas)
      if (cidadesSelecionadas.length > 0) {
        if (!cidadesSelecionadas.includes(emp.cidade)) return false;
      }
      // Filtro de bairros (se houver selecionados)
      if (bairrosSelecionados.length > 0) {
        if (!bairrosSelecionados.includes(emp.bairro)) return false;
      }
      // Filtro de categorias (se houver selecionadas)
      if (categoriasSelecionadas.length > 0) {
        if (!categoriasSelecionadas.includes(emp.categoria)) return false;
      }
      return true;
    });
  }, [todasEmpresas, cidadesSelecionadas, bairrosSelecionados, categoriasSelecionadas]);

  // Bairros disponíveis (baseado nas cidades selecionadas)
  const bairrosDisponiveis = useMemo(() => {
    if (!todasEmpresas) return [];
    const filtered = cidadesSelecionadas.length > 0
      ? todasEmpresas.filter((e) => cidadesSelecionadas.includes(e.cidade))
      : todasEmpresas;
    const unique = new Set(filtered.map((e) => e.bairro).filter(Boolean));
    return Array.from(unique).sort();
  }, [todasEmpresas, cidadesSelecionadas]);

  // Categorias disponíveis (baseado nas cidades e bairros selecionados)
  const categoriasDisponiveis = useMemo(() => {
    if (!todasEmpresas) return [];
    let filtered = todasEmpresas;
    if (cidadesSelecionadas.length > 0) {
      filtered = filtered.filter((e) => cidadesSelecionadas.includes(e.cidade));
    }
    if (bairrosSelecionados.length > 0) {
      filtered = filtered.filter((e) => bairrosSelecionados.includes(e.bairro));
    }
    const unique = new Set(filtered.map((e) => e.categoria).filter(Boolean));
    return Array.from(unique).sort();
  }, [todasEmpresas, cidadesSelecionadas, bairrosSelecionados]);

  // Cidades disponíveis do banco
  const cidadesDisponiveis = useMemo(() => {
    if (!todasEmpresas) return cidades;
    const unique = new Set(todasEmpresas.map((e) => e.cidade).filter(Boolean));
    return Array.from(unique).sort();
  }, [todasEmpresas, cidades]);

  // Clientes disponíveis para adicionar (não estão na rota atual)
  const clientesDisponiveis = useMemo(() => {
    if (!todasEmpresas || !coordenadas) return [];

    const idsNaRota = new Set(itensRota.map((i) => i.empresaId));

    return todasEmpresas
      .filter((emp) => !idsNaRota.has(emp._id || ''))
      .filter((emp) => {
        if (!buscaCliente) return true;
        const termo = buscaCliente.toLowerCase();
        return (
          emp.empresa.toLowerCase().includes(termo) ||
          emp.cidade.toLowerCase().includes(termo) ||
          emp.bairro.toLowerCase().includes(termo) ||
          emp.categoria.toLowerCase().includes(termo)
        );
      })
      .map((emp) => ({
        ...emp,
        distancia: calcularDistanciaHaversine(
          coordenadas,
          { lat: emp.lat, lng: emp.lng }
        ),
      }))
      .sort((a, b) => a.distancia - b.distancia)
      .slice(0, 50); // Limitar a 50 para performance
  }, [todasEmpresas, itensRota, buscaCliente, coordenadas]);

  // DnD Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Stats - apenas itens selecionados
  const itensAtivos = useMemo(
    () => itensRota.filter((item) => itensSelecionados.has(item.empresaId)),
    [itensRota, itensSelecionados]
  );
  const distanciaTotal = useMemo(() => calcularDistanciaTotal(itensAtivos), [itensAtivos]);
  const tempoEstimado = useMemo(() => estimarTempoViagem(distanciaTotal), [distanciaTotal]);

  // Obter localização automaticamente
  useEffect(() => {
    if (step === 'localizacao' && !coordenadas && !carregandoLocalizacao) {
      obterLocalizacao();
    }
  }, [step, coordenadas, carregandoLocalizacao, obterLocalizacao]);

  // Calcular rota quando tiver localização
  useEffect(() => {
    if (step === 'localizacao' && coordenadas && empresasFiltradas.length > 0 && !calculando && itensRota.length === 0) {
      calcularRota();
    }
  }, [step, coordenadas, empresasFiltradas, calculando, itensRota.length]);

  const calcularRota = useCallback(async () => {
    if (!coordenadas || !empresasFiltradas.length) return;

    setCalculando(true);
    await new Promise((resolve) => setTimeout(resolve, 800));

    const ordenadas = calcularDistanciasEOrdenar(empresasFiltradas, coordenadas);
    const limitadas = ordenadas.slice(0, maxClientes);
    const items = criarItensRota(limitadas);
    setItensRota(items);

    // Todos selecionados por padrão
    setItensSelecionados(new Set(items.map((i) => i.empresaId)));

    if (!nomeRota) {
      const partes: string[] = [];
      if (cidadesSelecionadas.length === 1) {
        partes.push(cidadesSelecionadas[0]);
      } else if (cidadesSelecionadas.length > 1) {
        partes.push(`${cidadesSelecionadas.length} cidades`);
      }
      if (bairrosSelecionados.length === 1) {
        partes.push(bairrosSelecionados[0]);
      }
      partes.push(new Date().toLocaleDateString('pt-BR'));
      setNomeRota(`Rota ${partes.join(' - ')}`);
    }

    setCalculando(false);
    setStep('resultado');
  }, [coordenadas, empresasFiltradas, maxClientes, cidadesSelecionadas, bairrosSelecionados, nomeRota]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setItensRota((items) => {
        const oldIndex = items.findIndex((i) => i.empresaId === active.id);
        const newIndex = items.findIndex((i) => i.empresaId === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }, []);

  const toggleItem = useCallback((empresaId: string) => {
    setItensSelecionados((prev) => {
      const next = new Set(prev);
      if (next.has(empresaId)) {
        next.delete(empresaId);
      } else {
        next.add(empresaId);
      }
      return next;
    });
  }, []);

  const removeItem = useCallback((empresaId: string) => {
    setItensRota((prev) => prev.filter((i) => i.empresaId !== empresaId));
    setItensSelecionados((prev) => {
      const next = new Set(prev);
      next.delete(empresaId);
      return next;
    });
  }, []);

  const adicionarCliente = useCallback((empresa: Empresa & { distancia: number }) => {
    if (!coordenadas) return;

    const novoItem: RotaItem = {
      empresaId: empresa._id || '',
      empresa: empresa.empresa,
      endereco: `${empresa.endereco || ''}, ${empresa.bairro} - ${empresa.cidade}`,
      distancia: empresa.distancia,
      lat: empresa.lat,
      lng: empresa.lng,
      ordem: itensRota.length + 1,
    };

    setItensRota((prev) => [...prev, novoItem]);
    setItensSelecionados((prev) => new Set([...prev, novoItem.empresaId]));
    setMostrarModalAdicionar(false);
    setBuscaCliente('');
  }, [coordenadas, itensRota.length]);

  const toggleCidade = useCallback((cidade: string) => {
    setCidadesSelecionadas((prev) => {
      const next = prev.includes(cidade) ? prev.filter((c) => c !== cidade) : [...prev, cidade];
      // Limpar bairros que não pertencem mais às cidades selecionadas
      if (!next.includes(cidade)) {
        setBairrosSelecionados([]);
        setCategoriasSelecionadas([]);
      }
      return next;
    });
  }, []);

  const toggleBairro = useCallback((bairro: string) => {
    setBairrosSelecionados((prev) =>
      prev.includes(bairro) ? prev.filter((b) => b !== bairro) : [...prev, bairro]
    );
  }, []);

  const toggleCategoria = useCallback((categoria: string) => {
    setCategoriasSelecionadas((prev) =>
      prev.includes(categoria) ? prev.filter((c) => c !== categoria) : [...prev, categoria]
    );
  }, []);

  const salvarRota = useCallback(async () => {
    if (!coordenadas || itensAtivos.length === 0) return;

    const googleMapsUrl = gerarUrlGoogleMaps(coordenadas, itensAtivos);

    const rotaData: CreateRotaDTO = {
      nome: nomeRota.trim() || `Rota ${cidadesSelecionadas.join(', ')}`,
      dataCriacao: new Date(),
      empresaIds: itensAtivos.map((i) => i.empresaId),
      enderecos: itensAtivos.map((i) => i.endereco),
      cidadeSelecionada: cidadesSelecionadas.join(', ') || undefined,
      quantidadeClientes: itensAtivos.length,
      origemLat: coordenadas.lat,
      origemLng: coordenadas.lng,
      rotaOrdenada: itensAtivos,
      googleMapsUrl,
      favorita: false,
    };

    try {
      const result = await criarRota(rotaData);
      setRotaSalva({ id: result._id || '', googleMapsUrl });
      setStep('salvar');
    } catch (error) {
      console.error('Erro ao salvar rota:', error);
    }
  }, [coordenadas, itensAtivos, nomeRota, cidadesSelecionadas, criarRota]);

  const abrirGoogleMaps = useCallback(() => {
    if (rotaSalva?.googleMapsUrl) {
      window.open(rotaSalva.googleMapsUrl, '_blank');
    } else if (coordenadas && itensAtivos.length > 0) {
      const url = gerarUrlGoogleMaps(coordenadas, itensAtivos);
      window.open(url, '_blank');
    }
  }, [rotaSalva, coordenadas, itensAtivos]);

  const resetar = useCallback(() => {
    setStep('filtros');
    setCidadesSelecionadas([]);
    setBairrosSelecionados([]);
    setCategoriasSelecionadas([]);
    setMaxClientes(10);
    setItensRota([]);
    setItensSelecionados(new Set());
    setNomeRota('');
    setRotaSalva(null);
  }, []);

  const voltar = useCallback(() => {
    if (step === 'clientes') setStep('filtros');
    else if (step === 'localizacao') setStep('clientes');
    else if (step === 'resultado') setStep('clientes');
  }, [step]);

  const getStepTitle = () => {
    switch (step) {
      case 'filtros':
        return 'Filtros';
      case 'clientes':
        return 'Quantidade';
      case 'localizacao':
        return 'Localizando...';
      case 'resultado':
        return 'Editar Rota';
      case 'salvar':
        return 'Rota Salva';
      default:
        return 'Nova Rota';
    }
  };

  const podeAvancar = empresasFiltradas.length > 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 h-14 flex items-center gap-3 shrink-0">
        <button
          onClick={() => (step === 'filtros' ? navigate('/rotas') : voltar())}
          className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          {step === 'filtros' ? (
            <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          ) : (
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <h1 className="font-semibold text-gray-900 dark:text-white truncate">
            {getStepTitle()}
          </h1>
          {cidadesSelecionadas.length > 0 && step !== 'filtros' && (
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {cidadesSelecionadas.length === 1 ? cidadesSelecionadas[0] : `${cidadesSelecionadas.length} cidades`}
              {bairrosSelecionados.length > 0 && ` • ${bairrosSelecionados.length} bairro(s)`}
            </p>
          )}
        </div>

        {/* Progress */}
        <div className="flex gap-1.5">
          {['filtros', 'clientes', 'localizacao', 'resultado'].map((s, i) => (
            <div
              key={s}
              className={cn(
                'w-2 h-2 rounded-full transition-colors',
                step === s
                  ? 'bg-primary-600'
                  : ['filtros', 'clientes', 'localizacao', 'resultado'].indexOf(step) > i
                  ? 'bg-primary-400'
                  : 'bg-gray-300 dark:bg-gray-600'
              )}
            />
          ))}
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Step 1: Filtros */}
        {step === 'filtros' && (
          <div className="p-4 pb-32">
            <div className="max-w-lg mx-auto space-y-6">
              {/* Cidades */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-5 h-5 text-primary-600" />
                  <h2 className="font-semibold text-gray-900 dark:text-white">
                    Cidades
                  </h2>
                  {cidadesSelecionadas.length > 0 && (
                    <Badge variant="primary" size="sm">{cidadesSelecionadas.length}</Badge>
                  )}
                </div>
                {carregandoEmpresas ? (
                  <div className="flex items-center gap-2 text-gray-500">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Carregando...</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {cidadesDisponiveis.map((cidade) => (
                      <button
                        key={cidade}
                        onClick={() => toggleCidade(cidade)}
                        className={cn(
                          'px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                          cidadesSelecionadas.includes(cidade)
                            ? 'bg-primary-600 text-white shadow-md'
                            : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-500'
                        )}
                      >
                        {cidade}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Bairros */}
              {bairrosDisponiveis.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <MapPinned className="w-5 h-5 text-primary-600" />
                    <h2 className="font-semibold text-gray-900 dark:text-white">
                      Bairros
                    </h2>
                    {bairrosSelecionados.length > 0 && (
                      <Badge variant="primary" size="sm">{bairrosSelecionados.length}</Badge>
                    )}
                    <span className="text-xs text-gray-500">(opcional)</span>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                    {bairrosDisponiveis.map((bairro) => (
                      <button
                        key={bairro}
                        onClick={() => toggleBairro(bairro)}
                        className={cn(
                          'px-3 py-2 rounded-lg text-sm font-medium transition-all',
                          bairrosSelecionados.includes(bairro)
                            ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 border-2 border-primary-500'
                            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-primary-400'
                        )}
                      >
                        {bairro}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Categorias */}
              {categoriasDisponiveis.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Tag className="w-5 h-5 text-primary-600" />
                    <h2 className="font-semibold text-gray-900 dark:text-white">
                      Categorias
                    </h2>
                    {categoriasSelecionadas.length > 0 && (
                      <Badge variant="primary" size="sm">{categoriasSelecionadas.length}</Badge>
                    )}
                    <span className="text-xs text-gray-500">(opcional)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categoriasDisponiveis.map((categoria) => (
                      <button
                        key={categoria}
                        onClick={() => toggleCategoria(categoria)}
                        className={cn(
                          'px-3 py-2 rounded-lg text-sm font-medium transition-all',
                          categoriasSelecionadas.includes(categoria)
                            ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 border-2 border-primary-500'
                            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-primary-400'
                        )}
                      >
                        {categoria}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Resumo */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {carregandoEmpresas ? '...' : empresasFiltradas.length} clientes
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {cidadesSelecionadas.length === 0 ? 'Selecione filtros' : 'disponíveis'}
                      </p>
                    </div>
                  </div>
                  <Filter className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Clientes */}
        {step === 'clientes' && (
          <div className="p-4">
            <div className="max-w-lg mx-auto">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-primary-600" />
                </div>
                <p className="text-gray-500 dark:text-gray-400">
                  {empresasFiltradas.length} clientes disponíveis
                </p>
              </div>

              {/* Contador */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 mb-6">
                <div className="flex items-center justify-center gap-8">
                  <button
                    onClick={() => setMaxClientes(Math.max(1, maxClientes - 1))}
                    disabled={maxClientes <= 1}
                    className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
                  >
                    <Minus className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                  </button>

                  <div className="text-center min-w-[80px]">
                    <span className="text-5xl font-bold text-gray-900 dark:text-white">
                      {maxClientes}
                    </span>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      clientes
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      setMaxClientes(Math.min(empresasFiltradas.length || 50, maxClientes + 1))
                    }
                    disabled={maxClientes >= (empresasFiltradas.length || 50)}
                    className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
                  >
                    <Plus className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                  </button>
                </div>
              </div>

              {/* Atalhos */}
              <div className="flex flex-wrap gap-2 justify-center">
                {[5, 10, 15, 20].map((num) => (
                  <button
                    key={num}
                    onClick={() => setMaxClientes(Math.min(num, empresasFiltradas.length))}
                    className={cn(
                      'px-5 py-2.5 rounded-full text-sm font-medium transition-all',
                      maxClientes === num
                        ? 'bg-primary-600 text-white'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-500'
                    )}
                  >
                    {num}
                  </button>
                ))}
                {empresasFiltradas.length > 0 && (
                  <button
                    onClick={() => setMaxClientes(empresasFiltradas.length)}
                    className={cn(
                      'px-5 py-2.5 rounded-full text-sm font-medium transition-all',
                      maxClientes === empresasFiltradas.length
                        ? 'bg-primary-600 text-white'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-500'
                    )}
                  >
                    Todos ({empresasFiltradas.length})
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Localização */}
        {step === 'localizacao' && (
          <div className="p-4 flex items-center justify-center min-h-[60vh]">
            <div className="max-w-lg mx-auto text-center">
              <div
                className={cn(
                  'w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6',
                  coordenadas
                    ? 'bg-green-100 dark:bg-green-900/30'
                    : carregandoLocalizacao || calculando
                    ? 'bg-primary-100 dark:bg-primary-900/30'
                    : 'bg-red-100 dark:bg-red-900/30'
                )}
              >
                {carregandoLocalizacao || calculando ? (
                  <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                ) : coordenadas ? (
                  <Check className="w-12 h-12 text-green-600" />
                ) : (
                  <MapPin className="w-12 h-12 text-red-600" />
                )}
              </div>

              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {carregandoLocalizacao
                  ? 'Obtendo localização...'
                  : calculando
                  ? 'Calculando melhor rota...'
                  : coordenadas
                  ? 'Localização obtida!'
                  : 'Localização necessária'}
              </h2>

              <p className="text-gray-500 dark:text-gray-400 mb-6">
                {carregandoLocalizacao
                  ? 'Aguarde enquanto obtemos sua posição'
                  : calculando
                  ? `Ordenando ${maxClientes} clientes por proximidade`
                  : coordenadas
                  ? 'Calculando a melhor rota...'
                  : erroLocalizacao || 'Precisamos da sua localização'}
              </p>

              {!coordenadas && !carregandoLocalizacao && (
                <Button onClick={obterLocalizacao} size="lg">
                  <MapPin className="w-5 h-5 mr-2" />
                  Permitir Localização
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Step 4: Resultado */}
        {step === 'resultado' && (
          <div className="pb-32">
            {/* Stats */}
            <div className="bg-gradient-to-br from-primary-600 to-primary-700 text-white p-6">
              <div className="max-w-lg mx-auto">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-3xl font-bold">{itensAtivos.length}</div>
                    <div className="text-sm text-primary-100">selecionados</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold">{formatarDistancia(distanciaTotal)}</div>
                    <div className="text-sm text-primary-100">distância</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold">{tempoEstimado}</div>
                    <div className="text-sm text-primary-100">tempo</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Nome */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="max-w-lg mx-auto">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nome da rota
                </label>
                <Input
                  value={nomeRota}
                  onChange={(e) => setNomeRota(e.target.value)}
                  placeholder="Ex: Rota Centro"
                />
              </div>
            </div>

            {/* Ações */}
            <div className="p-4 pb-2">
              <div className="max-w-lg mx-auto flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <GripVertical className="w-4 h-4" />
                  Arraste para reordenar
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMostrarModalAdicionar(true)}
                >
                  <UserPlus className="w-4 h-4 mr-1" />
                  Adicionar
                </Button>
              </div>
            </div>

            {/* Lista com DnD */}
            <div className="px-4 pb-4">
              <div className="max-w-lg mx-auto">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={itensRota.map((i) => i.empresaId)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-2">
                      {itensRota.map((item, index) => (
                        <SortableItem
                          key={item.empresaId}
                          item={item}
                          index={index}
                          isSelected={itensSelecionados.has(item.empresaId)}
                          onToggle={() => toggleItem(item.empresaId)}
                          onRemove={() => removeItem(item.empresaId)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>

                {itensRota.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Nenhum cliente na rota</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={() => setMostrarModalAdicionar(true)}
                    >
                      <UserPlus className="w-4 h-4 mr-1" />
                      Adicionar Cliente
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Salvar */}
        {step === 'salvar' && (
          <div className="p-4 flex items-center justify-center min-h-[60vh]">
            <div className="max-w-lg mx-auto text-center">
              <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-12 h-12 text-green-600" />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Rota Salva!
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8">"{nomeRota}" está pronta</p>

              <div className="space-y-3">
                <Button onClick={abrirGoogleMaps} size="lg" className="w-full">
                  <ExternalLink className="w-5 h-5 mr-2" />
                  Abrir no Google Maps
                </Button>
                <Button variant="secondary" onClick={() => navigate('/rotas')} className="w-full">
                  Ver Minhas Rotas
                </Button>
                <Button variant="ghost" onClick={resetar} className="w-full">
                  Criar Nova Rota
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      {step !== 'salvar' && step !== 'localizacao' && (
        <div className="sticky bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-4 shrink-0">
          <div className="max-w-lg mx-auto">
            {step === 'filtros' && (
              <Button
                onClick={() => setStep('clientes')}
                disabled={!podeAvancar}
                className="w-full"
                size="lg"
              >
                <ChevronRight className="w-5 h-5 mr-2" />
                Continuar ({empresasFiltradas.length} clientes)
              </Button>
            )}

            {step === 'clientes' && (
              <Button
                onClick={() => setStep('localizacao')}
                disabled={empresasFiltradas.length === 0}
                className="w-full"
                size="lg"
              >
                <Target className="w-5 h-5 mr-2" />
                Calcular Rota
              </Button>
            )}

            {step === 'resultado' && (
              <div className="flex gap-3">
                <Button variant="secondary" onClick={abrirGoogleMaps} className="flex-1" size="lg">
                  <Navigation className="w-5 h-5 mr-2" />
                  Maps
                </Button>
                <Button
                  onClick={salvarRota}
                  isLoading={salvandoRota}
                  disabled={itensAtivos.length === 0}
                  className="flex-1"
                  size="lg"
                >
                  <Save className="w-5 h-5 mr-2" />
                  Salvar ({itensAtivos.length})
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Adicionar Cliente */}
      {mostrarModalAdicionar && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => {
              setMostrarModalAdicionar(false);
              setBuscaCliente('');
            }}
          />
          <div className="relative w-full max-w-lg max-h-[80vh] bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-2xl shadow-xl flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                Adicionar Cliente
              </h3>
              <button
                onClick={() => {
                  setMostrarModalAdicionar(false);
                  setBuscaCliente('');
                }}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Search */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  value={buscaCliente}
                  onChange={(e) => setBuscaCliente(e.target.value)}
                  placeholder="Buscar por nome, cidade, bairro..."
                  className="pl-10"
                />
              </div>
            </div>

            {/* Lista */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-2">
                {clientesDisponiveis.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">
                    {buscaCliente ? 'Nenhum cliente encontrado' : 'Todos os clientes já estão na rota'}
                  </p>
                ) : (
                  clientesDisponiveis.map((cliente) => (
                    <button
                      key={cliente._id}
                      onClick={() => adicionarCliente(cliente)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all text-left"
                    >
                      <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5 text-gray-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white truncate">
                          {cliente.empresa}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {cliente.bairro} - {cliente.cidade}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <Badge variant="info" size="sm">
                          {formatarDistancia(cliente.distancia)}
                        </Badge>
                        <p className="text-xs text-gray-400 mt-0.5">{cliente.categoria}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
