import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Header } from '@/components/layout';
import { Button, Input, Card, CardHeader, SkeletonForm } from '@/components/ui';
import { useEmpresa, useCriarEmpresa, useAtualizarEmpresa } from '@/hooks';
import type { CreateEmpresaDTO } from '@/types';

// Sem react-hook-form, vamos usar um form simples
interface FormData extends CreateEmpresaDTO {}

export function EmpresaForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;

  const { data: empresa, isLoading: isLoadingEmpresa } = useEmpresa(id);
  const { mutate: criar, isPending: isCriando } = useCriarEmpresa();
  const { mutate: atualizar, isPending: isAtualizando } = useAtualizarEmpresa();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>();

  // Carrega dados para edicao
  useEffect(() => {
    if (empresa) {
      reset({
        empresa: empresa.empresa,
        categoria: empresa.categoria,
        cidade: empresa.cidade,
        bairro: empresa.bairro,
        telefone1: empresa.telefone1 || '',
        telefone2: empresa.telefone2 || '',
        endereco: empresa.endereco || '',
        lat: empresa.lat,
        lng: empresa.lng,
        cep: empresa.cep || '',
        site: empresa.site || '',
        imageUrl: empresa.imageUrl || '',
        segunda: empresa.segunda || false,
        terca: empresa.terca || false,
        quarta: empresa.quarta || false,
        quinta: empresa.quinta || false,
        sexta: empresa.sexta || false,
        sabado: empresa.sabado || false,
        domingo: empresa.domingo || false,
      });
    }
  }, [empresa, reset]);

  const onSubmit = (data: FormData) => {
    const payload = {
      ...data,
      lat: Number(data.lat),
      lng: Number(data.lng),
    };

    if (isEditing && id) {
      atualizar(
        { id, dados: payload },
        {
          onSuccess: () => navigate('/empresas'),
        }
      );
    } else {
      criar(payload, {
        onSuccess: () => navigate('/empresas'),
      });
    }
  };

  const isSubmitting = isCriando || isAtualizando;

  if (isEditing && isLoadingEmpresa) {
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

  return (
    <div className="min-h-screen">
      <Header
        title={isEditing ? 'Editar Empresa' : 'Nova Empresa'}
        subtitle={isEditing ? empresa?.empresa : 'Preencha os dados da empresa'}
      />

      <div className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl mx-auto space-y-6">
          {/* Botao Voltar */}
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate('/empresas')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>

          {/* Dados Principais */}
          <Card>
            <CardHeader
              title="Dados Principais"
              subtitle="Informacoes basicas da empresa"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nome da Empresa *"
                {...register('empresa', { required: 'Nome obrigatorio' })}
                error={errors.empresa?.message}
              />
              <Input
                label="Categoria *"
                {...register('categoria', { required: 'Categoria obrigatoria' })}
                error={errors.categoria?.message}
              />
              <Input
                label="Cidade *"
                {...register('cidade', { required: 'Cidade obrigatoria' })}
                error={errors.cidade?.message}
              />
              <Input
                label="Bairro *"
                {...register('bairro', { required: 'Bairro obrigatorio' })}
                error={errors.bairro?.message}
              />
            </div>
          </Card>

          {/* Contato */}
          <Card>
            <CardHeader title="Contato" subtitle="Telefones e endereco" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Telefone 1" {...register('telefone1')} />
              <Input label="Telefone 2" {...register('telefone2')} />
              <Input
                label="Endereco"
                {...register('endereco')}
                className="md:col-span-2"
              />
              <Input label="CEP" {...register('cep')} />
              <Input label="Site" {...register('site')} />
            </div>
          </Card>

          {/* Localizacao */}
          <Card>
            <CardHeader
              title="Localizacao"
              subtitle="Coordenadas geograficas para calculo de rotas"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Latitude *"
                type="number"
                step="any"
                {...register('lat', {
                  required: 'Latitude obrigatoria',
                  valueAsNumber: true,
                })}
                error={errors.lat?.message}
              />
              <Input
                label="Longitude *"
                type="number"
                step="any"
                {...register('lng', {
                  required: 'Longitude obrigatoria',
                  valueAsNumber: true,
                })}
                error={errors.lng?.message}
              />
            </div>
          </Card>

          {/* Dias de Visita */}
          <Card>
            <CardHeader
              title="Dias de Visita"
              subtitle="Marque os dias em que a empresa pode ser visitada"
            />
            <div className="flex flex-wrap gap-4">
              {[
                { name: 'segunda', label: 'Seg' },
                { name: 'terca', label: 'Ter' },
                { name: 'quarta', label: 'Qua' },
                { name: 'quinta', label: 'Qui' },
                { name: 'sexta', label: 'Sex' },
                { name: 'sabado', label: 'Sab' },
                { name: 'domingo', label: 'Dom' },
              ].map((dia) => (
                <label
                  key={dia.name}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    {...register(dia.name as keyof FormData)}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-theme">{dia.label}</span>
                </label>
              ))}
            </div>
          </Card>

          {/* Imagem */}
          <Card>
            <CardHeader title="Imagem" subtitle="URL da imagem da empresa (opcional)" />
            <Input
              label="URL da Imagem"
              {...register('imageUrl')}
              placeholder="https://exemplo.com/imagem.jpg"
            />
          </Card>

          {/* Botoes */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/empresas')}
            >
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {isEditing ? 'Salvar Alteracoes' : 'Criar Empresa'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
