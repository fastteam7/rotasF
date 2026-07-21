import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  MapPin,
  Phone,
  Globe,
  Calendar,
  Building2,
  CheckCircle,
} from 'lucide-react';
import { Header } from '@/components/layout';
import { Button, Card, CardHeader, Badge, SkeletonForm } from '@/components/ui';
import { useEmpresa, useMarcarVisita } from '@/hooks';
import { formatarData } from '@/utils';

export function EmpresaDetalhes() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: empresa, isLoading } = useEmpresa(id);
  const { mutate: marcarVisita, isPending: isMarcando } = useMarcarVisita();

  const abrirGoogleMaps = () => {
    if (!empresa) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${empresa.lat},${empresa.lng}`;
    window.open(url, '_blank');
  };

  const handleMarcarVisita = () => {
    if (!id) return;
    marcarVisita(id);
  };

  if (isLoading || !empresa) {
    return (
      <div className="min-h-screen">
        <Header title="Carregando..." />
        <div className="p-6">
          <Card>
            <SkeletonForm />
          </Card>
        </div>
      </div>
    );
  }

  const diasVisita = [
    { key: 'segunda', label: 'Seg' },
    { key: 'terca', label: 'Ter' },
    { key: 'quarta', label: 'Qua' },
    { key: 'quinta', label: 'Qui' },
    { key: 'sexta', label: 'Sex' },
    { key: 'sabado', label: 'Sab' },
    { key: 'domingo', label: 'Dom' },
  ];

  return (
    <div className="min-h-screen">
      <Header title={empresa.empresa} subtitle={empresa.categoria} />

      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Botao Voltar */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/empresas')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleMarcarVisita}
              isLoading={isMarcando}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Marcar Visita
            </Button>
            <Button onClick={() => navigate(`/empresas/${id}/editar`)}>
              <Edit className="w-4 h-4 mr-2" />
              Editar
            </Button>
          </div>
        </div>

        {/* Header Card */}
        <Card>
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              {empresa.imageUrl ? (
                <img
                  src={empresa.imageUrl}
                  alt={empresa.empresa}
                  className="w-20 h-20 rounded-xl object-cover"
                />
              ) : (
                <Building2 className="w-10 h-10 text-primary" />
              )}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-theme">{empresa.empresa}</h2>
              <Badge variant="info" className="mt-2">
                {empresa.categoria}
              </Badge>
              <div className="flex items-center gap-4 mt-4 text-muted">
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {empresa.bairro}, {empresa.cidade}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Ultima visita: {formatarData(empresa.ultimaVisita)}
                </span>
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Contato */}
          <Card>
            <CardHeader title="Contato" />
            <div className="space-y-4">
              {empresa.telefone1 && (
                <a
                  href={`tel:${empresa.telefone1}`}
                  className="flex items-center gap-3 p-3 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                >
                  <Phone className="w-5 h-5 text-primary" />
                  <span className="text-theme">{empresa.telefone1}</span>
                </a>
              )}
              {empresa.telefone2 && (
                <a
                  href={`tel:${empresa.telefone2}`}
                  className="flex items-center gap-3 p-3 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                >
                  <Phone className="w-5 h-5 text-primary" />
                  <span className="text-theme">{empresa.telefone2}</span>
                </a>
              )}
              {empresa.site && (
                <a
                  href={empresa.site}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                >
                  <Globe className="w-5 h-5 text-primary" />
                  <span className="text-theme truncate">{empresa.site}</span>
                </a>
              )}
              {!empresa.telefone1 && !empresa.telefone2 && !empresa.site && (
                <p className="text-muted text-sm">Nenhum contato cadastrado</p>
              )}
            </div>
          </Card>

          {/* Localizacao */}
          <Card>
            <CardHeader title="Localizacao" />
            <div className="space-y-4">
              {empresa.endereco && (
                <p className="text-theme">{empresa.endereco}</p>
              )}
              <div className="flex gap-4 text-sm text-muted">
                <span>Lat: {empresa.lat}</span>
                <span>Lng: {empresa.lng}</span>
              </div>
              <Button onClick={abrirGoogleMaps} className="w-full">
                <MapPin className="w-4 h-4 mr-2" />
                Abrir no Google Maps
              </Button>
            </div>
          </Card>
        </div>

        {/* Dias de Visita */}
        <Card>
          <CardHeader title="Dias de Visita" />
          <div className="flex flex-wrap gap-2">
            {diasVisita.map((dia) => (
              <Badge
                key={dia.key}
                variant={
                  empresa[dia.key as keyof typeof empresa] ? 'success' : 'default'
                }
              >
                {dia.label}
              </Badge>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
