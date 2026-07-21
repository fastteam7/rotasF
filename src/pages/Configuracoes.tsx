import { Header } from '@/components/layout';
import { Card, CardHeader } from '@/components/ui';
import { useTheme } from '@/hooks';
import { Sun, Moon, Monitor, Info } from 'lucide-react';
import { cn } from '@/utils';

export function Configuracoes() {
  const { theme, setTheme } = useTheme();

  const temas = [
    { value: 'light', label: 'Claro', icon: Sun },
    { value: 'dark', label: 'Escuro', icon: Moon },
    { value: 'system', label: 'Sistema', icon: Monitor },
  ] as const;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header
        title="Configurações"
        subtitle="Personalize sua experiência"
      />

      <div className="p-4 lg:p-6 max-w-3xl mx-auto space-y-6">
        {/* Tema */}
        <Card>
          <CardHeader
            title="Aparencia"
            subtitle="Escolha o tema de sua preferencia"
          />
          <div className="grid grid-cols-3 gap-3">
            {temas.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.value}
                  onClick={() => setTheme(t.value)}
                  className={cn(
                    'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                    theme === t.value
                      ? 'border-primary bg-primary/10'
                      : 'border-theme hover:border-primary/50'
                  )}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-sm font-medium">{t.label}</span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Sobre */}
        <Card>
          <CardHeader title="Sobre" subtitle="Informacoes do aplicativo" />
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-black/5 dark:bg-white/5">
              <Info className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium text-theme">Rotas Floripa</p>
                <p className="text-sm text-muted">Versao 1.0.0</p>
              </div>
            </div>
            <p className="text-sm text-muted">
              Sistema de gerenciamento de rotas para vendedores externos.
              Otimize suas visitas, economize tempo e combustivel com rotas
              inteligentes baseadas na sua localizacao.
            </p>
          </div>
        </Card>

        {/* Funcionalidades */}
        <Card>
          <CardHeader
            title="Funcionalidades"
            subtitle="O que voce pode fazer com o Rotas Floripa"
          />
          <ul className="space-y-3 text-sm text-muted">
            <li className="flex items-start gap-2">
              <span className="text-success mt-0.5">✓</span>
              Cadastrar e gerenciar empresas/clientes
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success mt-0.5">✓</span>
              Gerar rotas inteligentes baseadas na sua localizacao
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success mt-0.5">✓</span>
              Calcular distancias usando a formula de Haversine
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success mt-0.5">✓</span>
              Abrir rotas diretamente no Google Maps
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success mt-0.5">✓</span>
              Filtrar por categoria, cidade e bairro
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success mt-0.5">✓</span>
              Rotas pre-configuradas para acesso rapido
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success mt-0.5">✓</span>
              Interface responsiva para desktop e mobile
            </li>
          </ul>
        </Card>

        {/* Tecnologias */}
        <Card>
          <CardHeader
            title="Tecnologias"
            subtitle="Stack utilizada no desenvolvimento"
          />
          <div className="flex flex-wrap gap-2">
            {[
              'React',
              'TypeScript',
              'Node.js',
              'MongoDB',
              'TailwindCSS',
              'Vite',
              'React Query',
              'React Router',
            ].map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium"
              >
                {tech}
              </span>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
