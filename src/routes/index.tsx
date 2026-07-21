import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Layout } from '@/components/layout';
import {
  Dashboard,
  Empresas,
  EmpresaForm,
  EmpresaDetalhes,
  MinhasRotas,
  NovaRota,
  RotaDetalhes,
  Configuracoes,
} from '@/pages';

/**
 * Configuração das rotas da aplicação
 */
const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Layout>
        <Dashboard />
      </Layout>
    ),
  },
  {
    path: '/empresas',
    element: (
      <Layout>
        <Empresas />
      </Layout>
    ),
  },
  {
    path: '/empresas/nova',
    element: (
      <Layout>
        <EmpresaForm />
      </Layout>
    ),
  },
  {
    path: '/empresas/:id',
    element: (
      <Layout>
        <EmpresaDetalhes />
      </Layout>
    ),
  },
  {
    path: '/empresas/:id/editar',
    element: (
      <Layout>
        <EmpresaForm />
      </Layout>
    ),
  },
  {
    path: '/rotas',
    element: (
      <Layout>
        <MinhasRotas />
      </Layout>
    ),
  },
  {
    path: '/rotas/nova',
    element: (
      <Layout>
        <NovaRota />
      </Layout>
    ),
  },
  {
    path: '/rotas/:id',
    element: (
      <Layout>
        <RotaDetalhes />
      </Layout>
    ),
  },
  {
    path: '/configuracoes',
    element: (
      <Layout>
        <Configuracoes />
      </Layout>
    ),
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}
